/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Check, 
  Utensils, 
  Bus, 
  ShoppingBag, 
  Ticket, 
  Zap,
  ArrowRight,
  ChevronLeft
} from 'lucide-react';
import { Expense } from '../types';

interface NewExpenseFormProps {
  onSave: (expense: Omit<Expense, 'id'>) => Promise<void>;
  onCancel: () => void;
  initialData?: Expense;
}

const CATEGORIES = [
  { id: 'Alimentación', icon: Utensils, color: 'bg-orange-50 text-orange-600' },
  { id: 'Transporte', icon: Bus, color: 'bg-blue-50 text-blue-600' },
  { id: 'Servicios públicos', icon: Zap, color: 'bg-amber-50 text-amber-600' },
  { id: 'Ropa y compras personales', icon: ShoppingBag, color: 'bg-purple-50 text-purple-600' },
  { id: 'Entretenimiento y ocio', icon: Ticket, color: 'bg-pink-50 text-pink-600' },
];

export function NewExpenseForm({ onSave, onCancel, initialData }: NewExpenseFormProps) {
  const [step, setStep] = useState(1);
  const [amount, setAmount] = useState(initialData?.amount.toString() || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [category, setCategory] = useState(initialData?.category || CATEGORIES[0].id);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async () => {
    const val = parseFloat(amount);
    if (!val || val <= 0 || !description) return;
    
    setIsSaving(true);
    setError(null);

    try {
      onSave({
        amount: val,
        description,
        category,
        date: initialData?.date || new Date().toISOString().split('T')[0],
        type: 'expense'
      });
    } catch (err) {
      console.error(err);
      setError('Error al guardar el gasto.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-slate-900 border border-slate-800 w-full max-w-lg rounded-[32px] overflow-hidden shadow-2xl my-auto"
      >
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold font-display text-white">{initialData ? 'Editar Gasto' : 'Registrar Gasto'}</h2>
            <p className="text-slate-400 text-xs">{initialData ? 'Actualiza los detalles' : 'Mantén tus finanzas bajo control'}</p>
          </div>
          <button onClick={onCancel} className="p-2 hover:bg-slate-800 rounded-full transition-colors text-slate-400">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-8">
          <AnimatePresence mode="wait">
            {step === 1 ? (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-4 block">Monto del gasto (COP)</label>
                  <div className="relative group">
                    <span className="absolute left-6 top-1/2 -translate-y-1/2 text-4xl font-bold text-slate-600 transition-colors group-focus-within:text-[#5B3DF5]">$</span>
                    <input
                      autoFocus
                      type="number"
                      placeholder="0"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="w-full bg-slate-800/50 border-2 border-slate-800 text-5xl font-bold font-display text-white rounded-3xl p-8 pl-16 focus:border-[#5B3DF5] focus:ring-0 transition-all placeholder:text-slate-700"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-4 block">Selecciona Categoría</label>
                  <div className="grid grid-cols-5 gap-3">
                    {CATEGORIES.map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => setCategory(cat.id)}
                        className={`flex flex-col items-center gap-2 p-3 rounded-2xl transition-all ${
                          category === cat.id ? 'bg-[#5B3DF5] text-white shadow-xl shadow-purple-900/20' : 'bg-slate-800/50 text-slate-500 hover:bg-slate-800'
                        }`}
                      >
                        <cat.icon className="w-6 h-6" />
                        <span className="text-[9px] font-bold truncate w-full text-center leading-tight">{cat.id.split(' ')[0]}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  disabled={!amount || parseFloat(amount) <= 0}
                  onClick={() => setStep(2)}
                  className="w-full bg-[#5B3DF5] disabled:bg-slate-800 disabled:text-slate-600 text-white py-4 rounded-2xl font-bold font-display flex items-center justify-center gap-2 hover:opacity-90 transition-all shadow-xl shadow-purple-900/20"
                >
                  Continuar
                  <ArrowRight className="w-5 h-5" />
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-4 block">¿En qué gastaste?</label>
                  <input
                    autoFocus
                    type="text"
                    placeholder="Ej. Almuerzo, Uber, Factura..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-slate-800/50 border-2 border-slate-800 text-xl font-bold text-white rounded-2xl p-5 focus:border-[#5B3DF5] focus:ring-0 transition-all placeholder:text-slate-700"
                  />
                </div>

                <div className="bg-slate-800/30 p-6 rounded-3xl border border-slate-800">
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Resumen del gasto</p>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-base font-bold text-white">{description || 'Sin descripción'}</p>
                      <p className="text-xs text-slate-400 font-medium">{category}</p>
                    </div>
                    <p className="text-2xl font-bold text-rose-500 font-display">${parseFloat(amount || '0').toLocaleString('es-CO')}</p>
                  </div>
                </div>

                {error && (
                  <p className="text-rose-500 text-sm font-medium text-center">{error}</p>
                )}

                <div className="flex gap-4">
                  <button
                    onClick={() => setStep(1)}
                    disabled={isSaving}
                    className="flex-1 bg-slate-800 text-slate-400 py-4 rounded-2xl font-bold font-display hover:bg-slate-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <ChevronLeft className="w-5 h-5" />
                    Atrás
                  </button>
                  <button
                    disabled={!description || isSaving}
                    onClick={handleSave}
                    className="flex-[2] bg-[#5B3DF5] disabled:bg-slate-800 disabled:text-slate-600 text-white py-4 rounded-2xl font-bold font-display flex items-center justify-center gap-2 hover:opacity-90 transition-all shadow-xl shadow-purple-900/20 disabled:opacity-50"
                  >
                    {isSaving ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <Check className="w-5 h-5" />
                    )}
                    {isSaving ? 'Guardando...' : initialData ? 'Confirmar Edición' : 'Confirmar Gasto'}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
