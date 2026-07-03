/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect, ChangeEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Bot, 
  X, 
  Send, 
  Loader2, 
  AlertCircle, 
  CheckCircle2,
  Sparkles,
  User,
  Image as ImageIcon,
  Mic,
  Square,
  Paperclip,
  Trash2
} from 'lucide-react';
import { ChatMessage, Expense, BudgetSummary } from '../types';

interface AssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onRegisterExpense: (expense: Omit<Expense, 'id'>) => Promise<void>;
  budgetSummary: BudgetSummary;
  userName?: string;
}

export function AssistantDrawer({ isOpen, onClose, onRegisterExpense, budgetSummary, userName }: AssistantDrawerProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingFile, setPendingFile] = useState<{ mimeType: string, data: string, previewUrl: string } | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading, pendingFile]);

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64String = (reader.result as string).split(',')[1];
        resolve(base64String);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const base64 = await fileToBase64(file);
      setPendingFile({
        mimeType: file.type,
        data: base64,
        previewUrl: URL.createObjectURL(file)
      });
    } catch (err) {
      console.error("Error processing file:", err);
      setError("Error al procesar el archivo.");
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = () => {
          const base64 = (reader.result as string).split(',')[1];
          setPendingFile({
            mimeType: 'audio/webm',
            data: base64,
            previewUrl: URL.createObjectURL(audioBlob)
          });
        };
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Error starting recording:", err);
      setError("No se pudo acceder al micrófono.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleSend = async () => {
    if ((!input.trim() && !pendingFile) || isLoading) return;

    const parts: any[] = [];
    if (input.trim()) parts.push({ text: input });
    if (pendingFile) parts.push({ inlineData: { mimeType: pendingFile.mimeType, data: pendingFile.data } });

    const userMessage: ChatMessage = {
      role: 'user',
      parts: parts
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setPendingFile(null);
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/assistant/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          messages: newMessages,
          budgetContext: budgetSummary,
          userName: userName
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.code === 429) {
          setError('He alcanzado mi límite de mensajes por ahora. Intenta de nuevo más tarde.');
        } else if (data.code === 503) {
          setError('El asistente está muy solicitado en este momento. Por favor, intenta de nuevo en un minuto.');
        } else {
          setError(data.error || 'Ocurrió un error inesperado.');
        }
        return;
      }

      const modelMessage: ChatMessage = {
        role: 'model',
        parts: [{ text: data.text || (data.functionCalls ? 'Procesando registro...' : 'No pude generar una respuesta.') }]
      };

      setMessages(prev => [...prev, modelMessage]);

      if (data.functionCalls) {
        for (const call of data.functionCalls) {
          if (call.name === 'registerExpense') {
            onRegisterExpense({
              amount: call.args.amount,
              description: call.args.description,
              category: call.args.category,
              date: call.args.date,
              type: 'expense'
            });
            
            setMessages(prev => [...prev, {
              role: 'model',
              parts: [{ text: `✅ ¡Listo, ${userName || 'Usuario'}! He guardado tu gasto: ${call.args.description} por $${call.args.amount.toLocaleString()}.` }]
            }]);
          }
        }
      }
    } catch (err) {
      console.error(err);
      setError('Error de conexión con el servidor.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50"
          />
          <motion.div 
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl z-50 flex flex-col"
          >
            {/* Header */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#5B3DF5] rounded-xl flex items-center justify-center shadow-lg shadow-purple-200">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-bold font-display text-slate-900">Asistente Inteligente</h3>
                  <div className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">En línea</span>
                  </div>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="p-2 hover:bg-slate-200 rounded-lg transition-colors text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Chat Area */}
            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50"
            >
              {messages.length === 0 && (
                <div className="text-center py-10 px-6">
                  <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm">
                    <Bot className="w-8 h-8 text-[#5B3DF5]" />
                  </div>
                  <h4 className="font-bold text-slate-900 mb-2">¡Hola! Soy tu asistente financiero.</h4>
                  <p className="text-sm text-slate-500 leading-relaxed">
                    Puedes decirme cosas como:<br />
                    <span className="italic">"Gasté 25000 en pizza hoy"</span> o <br />
                    <span className="italic">"¿Cuánto me queda de presupuesto?"</span>
                  </p>
                </div>
              )}

              {messages.map((msg, idx) => (
                <motion.div 
                  key={idx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 shadow-sm ${msg.role === 'user' ? 'bg-slate-200 text-slate-600' : 'bg-[#5B3DF5] text-white'}`}>
                      {msg.role === 'user' ? <User className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
                    </div>
                    <div className={`p-4 rounded-2xl text-sm leading-relaxed shadow-sm ${
                      msg.role === 'user' 
                        ? 'bg-white text-slate-900 rounded-tr-none border border-slate-100' 
                        : 'bg-white text-slate-900 rounded-tl-none border border-slate-100'
                    }`}>
                      {msg.parts.map((part, pIdx) => (
                        <div key={pIdx}>
                          {'text' in part && part.text}
                          {'inlineData' in part && (
                            <div className="mt-2 rounded-lg overflow-hidden border border-slate-100">
                              {part.inlineData.mimeType.startsWith('image/') ? (
                                <img 
                                  src={`data:${part.inlineData.mimeType};base64,${part.inlineData.data}`} 
                                  alt="Preview" 
                                  className="max-w-full h-auto"
                                />
                              ) : part.inlineData.mimeType.startsWith('audio/') ? (
                                <audio controls className="w-full h-8 scale-90 origin-left">
                                  <source src={`data:${part.inlineData.mimeType};base64,${part.inlineData.data}`} />
                                </audio>
                              ) : (
                                <div className="p-2 bg-slate-50 flex items-center gap-2">
                                  <Paperclip className="w-4 h-4 text-slate-400" />
                                  <span className="text-xs text-slate-500">Archivo adjunto</span>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              ))}

              {isLoading && (
                <div className="flex justify-start">
                  <div className="flex gap-3 max-w-[85%]">
                    <div className="w-8 h-8 rounded-lg bg-[#5B3DF5] text-white flex items-center justify-center shrink-0">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div className="bg-white border border-slate-100 p-4 rounded-2xl rounded-tl-none flex gap-1.5 shadow-sm">
                      <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1 }} className="w-1.5 h-1.5 bg-slate-300 rounded-full" />
                      <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-1.5 h-1.5 bg-slate-300 rounded-full" />
                      <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-1.5 h-1.5 bg-slate-300 rounded-full" />
                    </div>
                  </div>
                </div>
              )}

              {error && (
                <div className="bg-rose-50 border border-rose-100 p-4 rounded-2xl flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                  <p className="text-xs font-medium text-rose-600">{error}</p>
                </div>
              )}
            </div>

            {/* Input Area */}
            <div className="p-6 border-t border-slate-100 bg-white">
              <AnimatePresence>
                {pendingFile && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="mb-4 p-3 bg-slate-50 rounded-2xl flex items-center gap-3 relative border border-slate-100"
                  >
                    <div className="w-12 h-12 rounded-lg overflow-hidden bg-white flex items-center justify-center shrink-0 border border-slate-100">
                      {pendingFile.mimeType.startsWith('image/') ? (
                        <img src={pendingFile.previewUrl} alt="Pending" className="w-full h-full object-cover" />
                      ) : (
                        <Mic className="w-6 h-6 text-[#5B3DF5]" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">
                        {pendingFile.mimeType.startsWith('image/') ? 'Imagen para analizar' : 'Nota de voz grabada'}
                      </p>
                      <p className="text-[10px] text-slate-400">Presiona enviar para procesar</p>
                    </div>
                    <button 
                      onClick={() => setPendingFile(null)}
                      className="p-1.5 bg-white text-rose-500 rounded-lg hover:bg-rose-50 transition-colors shadow-sm"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex items-center gap-2">
                <div className="flex-1 relative">
                  <input 
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                    placeholder={isRecording ? "Grabando..." : "Escribe algo..."}
                    className="w-full bg-slate-50 border-2 border-transparent rounded-2xl p-4 pr-14 focus:bg-white focus:border-[#5B3DF5] transition-all outline-none text-sm"
                  />
                  <button 
                    onClick={handleSend}
                    disabled={(!input.trim() && !pendingFile) || isLoading}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-[#5B3DF5] text-white rounded-xl flex items-center justify-center hover:opacity-90 transition-all disabled:opacity-50 disabled:bg-slate-300"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex gap-2">
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileChange} 
                    accept="image/*" 
                    className="hidden" 
                  />
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isLoading || isRecording}
                    className="w-12 h-12 bg-slate-50 text-slate-400 rounded-2xl flex items-center justify-center hover:bg-slate-100 hover:text-slate-600 transition-all border-2 border-transparent disabled:opacity-50"
                  >
                    <ImageIcon className="w-5 h-5" />
                  </button>

                  <button 
                    onMouseDown={startRecording}
                    onMouseUp={stopRecording}
                    onTouchStart={startRecording}
                    onTouchEnd={stopRecording}
                    disabled={isLoading}
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all border-2 ${
                      isRecording 
                        ? 'bg-rose-500 text-white animate-pulse border-rose-600 shadow-lg shadow-rose-200' 
                        : 'bg-slate-50 text-slate-400 hover:bg-slate-100 hover:text-slate-600 border-transparent'
                    } disabled:opacity-50`}
                  >
                    {isRecording ? <Square className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
