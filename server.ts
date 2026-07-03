/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type, FunctionDeclaration } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

app.get("/api/health", (req, res) => {
  res.json({ 
    status: "ok", 
    timestamp: new Date().toISOString(),
    hasApiKey: !!process.env.GEMINI_API_KEY
  });
});

// prioritized models (excluding prohibited ones)
const MODELS_FALLBACK = [
  'gemini-3.5-flash',
  'gemini-flash-latest',
  'gemini-3.1-flash-lite'
];

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

const registerExpenseTool: FunctionDeclaration = {
  name: "registerExpense",
  description: "Registra un nuevo gasto en el presupuesto.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      amount: {
        type: Type.NUMBER,
        description: "Monto del gasto.",
      },
      date: {
        type: Type.STRING,
        description: "Fecha del gasto en formato YYYY-MM-DD.",
      },
      description: {
        type: Type.STRING,
        description: "Breve descripción del gasto.",
      },
      category: {
        type: Type.STRING,
        description: "Categoría del gasto (ej: Comida, Transporte, Vivienda, Entretenimiento, Salud, Otros).",
      },
    },
    required: ["amount", "date", "description", "category"],
  },
};

app.post("/api/assistant/chat", async (req, res) => {
  const { messages, budgetContext, userName } = req.body;

  if (!process.env.GEMINI_API_KEY) {
    return res.status(500).json({ error: "GEMINI_API_KEY not configured" });
  }

  let lastError = null;

  for (const modelName of MODELS_FALLBACK) {
    try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: messages,
        config: {
          systemInstruction: `Eres un asistente experto en finanzas personales, amable y breve. 
          Tu objetivo es ayudar al usuario a registrar sus gastos y responder dudas sobre su presupuesto.
          
          Contexto Dinámico:
          - Usuario: ${userName || 'Usuario'}.
          - Presupuesto actual: ${JSON.stringify(budgetContext)}.
          - Saldo disponible: $${budgetContext.availableBalance.toLocaleString()}.
          - Fecha de hoy: ${new Date().toISOString().split('T')[0]}.

          Reglas de Registro:
          1. Usa la herramienta 'registerExpense' para guardar datos confirmados.
          2. Al finalizar un registro, dirígete al usuario por su nombre (ej: '¡Listo, ${userName || 'Usuario'}! He guardado tu gasto').
          3. Para consultas de compras, compara el gasto solicitado con el saldo disponible ($${budgetContext.availableBalance.toLocaleString()}).
          
          Imagen/Audio:
          - Imagen: Extrae monto, fecha y descripción de tickets, recibos o capturas. Si un dato no se ve o está dudoso, pregunta antes de guardar. NO inventes datos.
          - Audio: Transcribe la nota de voz y extrae monto, fecha y descripción. Si falta información, solicita aclaración. NO inventes datos.
          - Validación: Si el archivo (imagen o audio) no tiene que ver con gastos o finanzas de 'Mi Presupuesto', indica educadamente que no puedes procesarlo.

          Instrucciones generales:
          - Siempre confirma los datos extraídos antes de procesar el registro si faltan detalles.
          - Si el usuario dice algo como 'Gasté 500 en comida hoy', usa la función registerExpense.`,
          tools: [{ functionDeclarations: [registerExpenseTool] }],
        },
      });

      // Robust extraction as requested
      const candidate = response.candidates?.[0];
      if (!candidate) throw new Error("No candidates in response");

      const parts = candidate.content?.parts || [];
      const textPart = parts.find(p => p.text)?.text;
      const functionCalls = response.functionCalls;

      return res.json({
        text: textPart || "",
        functionCalls: functionCalls || null,
        modelUsed: modelName
      });

    } catch (error: any) {
      lastError = error;
      const status = error?.status || error?.response?.status;
      
      // If it's a quota or demand error, try next model
      if (status === 429 || status === 503 || status === 404) {
        console.warn(`Model ${modelName} failed with status ${status}, trying next...`);
        continue;
      }
      
      // For other errors, break and return
      break;
    }
  }

  // If we reach here, all models failed or a non-retryable error occurred
  const status = lastError?.status || 500;
  const message = lastError?.message || "Internal Server Error";
  
  res.status(status).json({ 
    error: message,
    code: status
  });
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

// Global error handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error("Express error:", err);
  res.status(500).json({ 
    error: "Internal Server Error", 
    details: err.message,
    code: err.code || 500 
  });
});

startServer().catch(err => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
