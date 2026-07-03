/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion } from 'motion/react';
import { 
  X, 
  Check, 
  DollarSign, 
  Briefcase, 
  Home, 
  Gift, 
  TrendingUp,
  CreditCard,
  Wallet,
  Smartphone,
  Calendar,
  MessageSquare
} from 'lucide-react';
import { Expense } from '../types';

interface NewIncomeFormProps {
  onSave: (income: Omit<Expense, 'id'>) => Promise<void>;
  onCancel: () => void;
  initialData?: Expense;
}

const CATEGORIES = [
  { id: 'Salario', icon: DollarSign },
  { id: 'Trabajo independiente', icon: Briefcase },
  { id: 'Negocio', icon: Home },
  { id: 'Inversiones', icon: TrendingUp },
  { id: 'Regalo', icon: Gift },
  { id: 'Bonificación', icon: Check },
  { id: 'Reembolso', icon: Wallet },
];

const PAYMENT_METHODS = [
  { id: 'Efectivo', icon: Wallet },
  { id: 'Cuenta bancaria', icon: Home },
  { id: 'Nequi', icon: Smartphone },
  { id: 'Daviplata', icon: Smartphone },
  { id: 'Tarjeta', icon: CreditCard },
];

export function NewIncomeForm({ onSave, onCancel, initialData }: NewIncomeFormProps) {
  const [amount, setAmount] = useState(initialData?.amount.toString() || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [category, setCategory] = useState(initialData?.category || 'Salario');
  const [date, setDate] = useState(initialData?.date || new Date().toISOString().split('T')[0]);
  const [paymentMethod, setPaymentMethod] = useState(initialData?.paymentMethod || 'Cuenta bancaria');
  const [observations, setObservations] = useState(initialData?.observations || '');
  const [showSuccess, setShowSuccess] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async () => {
    const val = parseFloat(amount);
    if (!val || val <= 0 || !description) {
      setError('Por favor completa todos los campos correctamente.');
      return;
    }
    
    setError(null);
    setIsSaving(true);
    
    try {
      onSave({
        amount: val,
        description,
        category,
        date,
        type: 'income',
        paymentMethod,
        observations
      });
      setShowSuccess(true);
    } catch (err) {
      console.error(err);
      setError('Error al guardar el ingreso.');
    } finally {
      setIsSaving(false);
    }
  };

  if (showSuccess) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-md">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white p-12 rounded-3xl text-center shadow-2xl"
        >
          <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <Check className="w-10 h-10" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 font-display">Ingreso registrado correctamente</h2>
          <p className="text-slate-500 mt-2">Tu presupuesto ha sido actualizado.</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-slate-900 border border-slate-800 w-full max-w-2xl rounded-[32px] overflow-hidden shadow-2xl my-auto"
      >
        <div className="p-8 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold font-display text-white">{initialData ? 'Editar Ingreso' : 'Registrar Nuevo Ingreso'}</h2>
            <p className="text-slate-400 text-sm">{initialData ? 'Actualiza los detalles' : 'Agrega fondos a tu presupuesto mensual'}</p>
          </div>
          <button onClick={onCancel} className="p-2 hover:bg-slate-800 rounded-full transition-colors text-slate-400">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-8 space-y-8">
          {/* Valor */}
          <div>
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-3 block">Valor del ingreso (COP)</label>
            <div className="relative group">
              <span className="absolute left-6 top-1/2 -translate-y-1/2 text-4xl font-bold text-slate-600 group-focus-within:text-[#5B3DF5] transition-colors">$</span>
              <input
                autoFocus
                type="number"
                placeholder="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-slate-800/50 border-2 border-slate-800 text-4xl font-bold font-display text-white rounded-3xl p-6 pl-14 focus:border-[#5B3DF5] focus:ring-0 transition-all placeholder:text-slate-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Descripción */}
            <div className="space-y-3">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] block">Descripción</label>
              <input
                type="text"
                placeholder="Ej. Salario Enero"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-slate-800/50 border border-slate-800 text-white rounded-2xl p-4 focus:border-[#5B3DF5] focus:ring-0 transition-all placeholder:text-slate-700"
              />
            </div>

            {/* Fecha */}
            <div className="space-y-3">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] block">Fecha</label>
              <div className="relative">
                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-slate-800/50 border border-slate-800 text-white rounded-2xl p-4 pl-12 focus:border-[#5B3DF5] focus:ring-0 transition-all"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Categoría */}
            <div className="space-y-3">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] block">Categoría</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-slate-800/50 border border-slate-800 text-white rounded-2xl p-4 focus:border-[#5B3DF5] focus:ring-0 transition-all appearance-none"
              >
                {CATEGORIES.map(cat => (
                  <option key={cat.id} value={cat.id} className="bg-slate-900">{cat.id}</option>
                ))}
              </select>
            </div>

            {/* Medio de Pago */}
            <div className="space-y-3">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] block">Medio de Pago</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full bg-slate-800/50 border border-slate-800 text-white rounded-2xl p-4 focus:border-[#5B3DF5] focus:ring-0 transition-all appearance-none"
              >
                {PAYMENT_METHODS.map(method => (
                  <option key={method.id} value={method.id} className="bg-slate-900">{method.id}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Observaciones */}
          <div className="space-y-3">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] flex items-center gap-2">
              <MessageSquare className="w-3 h-3" />
              Observaciones (Opcional)
            </label>
            <textarea
              placeholder="Notas adicionales..."
              value={observations}
              onChange={(e) => setObservations(e.target.value)}
              rows={3}
              className="w-full bg-slate-800/50 border border-slate-800 text-white rounded-2xl p-4 focus:border-[#5B3DF5] focus:ring-0 transition-all placeholder:text-slate-700 resize-none"
            />
          </div>

          {error && (
            <p className="text-rose-500 text-sm font-medium text-center">{error}</p>
          )}

          <div className="flex gap-4 pt-4">
            <button
              onClick={onCancel}
              disabled={isSaving}
              className="flex-1 bg-slate-800 text-slate-300 py-4 rounded-2xl font-bold font-display hover:bg-slate-700 transition-colors disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="flex-[2] bg-[#5B3DF5] text-white py-4 rounded-2xl font-bold font-display flex items-center justify-center gap-2 hover:opacity-90 transition-all shadow-xl shadow-purple-900/20 disabled:opacity-50"
            >
              {isSaving ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Check className="w-5 h-5" />
              )}
              {isSaving ? 'Guardando...' : initialData ? 'Actualizar Ingreso' : 'Guardar Ingreso'}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
