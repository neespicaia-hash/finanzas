/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { 
  ArrowLeft,
  Edit2,
  Calendar,
  Tag,
  CreditCard,
  Trash2,
  Share2
} from 'lucide-react';
import { Expense } from '../types';
import { formatCurrency, formatDate } from '../utils';

interface ExpenseDetailViewProps {
  expense: Expense;
  onBack: () => void;
  onDelete: () => void;
  onEdit: () => void;
}

export function ExpenseDetailView({ expense, onBack, onDelete, onEdit }: ExpenseDetailViewProps) {
  const isIncome = expense.type === 'income';
  
  if (!expense) {
    return (
      <div className="max-w-xl mx-auto px-6 py-20 text-center">
        <p className="text-slate-400 font-medium italic">Selecciona un gasto en Movimientos para ver el detalle</p>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <button 
          onClick={onBack}
          className="p-2 hover:bg-slate-100 rounded-xl transition-colors"
        >
          <ArrowLeft className="w-6 h-6 text-slate-600" />
        </button>
        <div className="flex items-center gap-2">
          <button 
            onClick={onEdit}
            className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-400 hover:text-[#5B3DF5]"
          >
            <Edit2 className="w-5 h-5" />
          </button>
          <button className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-400 hover:text-slate-600">
            <Share2 className="w-5 h-5" />
          </button>
          <button 
            onClick={() => {
              if (confirm('¿Estás seguro de que quieres eliminar este movimiento?')) {
                onDelete();
              }
            }}
            className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-400 hover:text-rose-600"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-3xl p-8 border border-slate-100 shadow-xl"
      >
        <div className="text-center mb-8">
          <div className={`inline-flex items-center justify-center p-4 rounded-2xl mb-4 ${isIncome ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
            <CreditCard className="w-8 h-8" />
          </div>
          <h2 className={`text-3xl font-bold font-display mb-1 ${isIncome ? 'text-emerald-600' : 'text-rose-600'}`}>
            {isIncome ? '+' : '-'} {formatCurrency(expense.amount)}
          </h2>
          <p className="text-slate-500 font-medium">{expense.description}</p>
        </div>

        <div className="space-y-6 border-t border-slate-50 pt-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 text-slate-400">
              <Calendar className="w-5 h-5" />
              <span className="text-sm font-medium uppercase tracking-wider">Fecha</span>
            </div>
            <span className="text-sm font-bold text-slate-900">{formatDate(expense.date)}</span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 text-slate-400">
              <Tag className="w-5 h-5" />
              <span className="text-sm font-medium uppercase tracking-wider">Categoría</span>
            </div>
            <span className="px-3 py-1 bg-slate-100 text-slate-700 text-xs font-bold rounded-full">
              {expense.category}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 text-slate-400">
              <CreditCard className="w-5 h-5" />
              <span className="text-sm font-medium uppercase tracking-wider">Método</span>
            </div>
            <span className="text-sm font-bold text-slate-900">Efectivo / Manual</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
