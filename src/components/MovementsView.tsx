/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { 
  Utensils, 
  Bus, 
  ShoppingBag, 
  Ticket, 
  ChevronRight,
  X,
  Search,
  Filter
} from 'lucide-react';
import { Expense } from '../types';
import { formatCurrency, formatDate } from '../utils';

interface MovementsViewProps {
  expenses: Expense[];
  onClose: () => void;
  onSelectExpense: (expense: Expense) => void;
  onNewExpense: () => void;
}

const CATEGORY_ICONS: Record<string, any> = {
  'Alimentación': { icon: Utensils, color: 'text-blue-600', bg: 'bg-blue-50' },
  'Transporte': { icon: Bus, color: 'text-blue-600', bg: 'bg-blue-50' },
  'Salario': { icon: ShoppingBag, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  'Trabajo independiente': { icon: ShoppingBag, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  'Servicios públicos': { icon: ShoppingBag, color: 'text-blue-600', bg: 'bg-blue-50' },
  'Ropa y compras personales': { icon: ShoppingBag, color: 'text-blue-600', bg: 'bg-blue-50' },
  'Entretenimiento y ocio': { icon: Ticket, color: 'text-blue-600', bg: 'bg-blue-50' },
};

export function MovementsView({ expenses, onClose, onSelectExpense, onNewExpense }: MovementsViewProps) {
  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]"
      />
      
      {/* Modal Content */}
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="relative w-full max-w-xl bg-slate-50 h-full shadow-2xl flex flex-col"
      >
        <div className="p-8 bg-white border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold font-display text-slate-900">Historial de Movimientos</h1>
          </div>
          <div className="flex items-center gap-2">
            <button className="p-2 hover:bg-slate-100 rounded-xl transition-colors">
              <Search className="w-5 h-5 text-slate-400" />
            </button>
            <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-xl transition-colors">
              <X className="w-6 h-6 text-slate-400" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-8 space-y-4">
          {expenses.length > 0 ? (
            expenses.map((expense, index) => {
              const isIncome = expense.type === 'income';
              const config = CATEGORY_ICONS[expense.category] || (isIncome ? { icon: ShoppingBag, color: 'text-emerald-600', bg: 'bg-emerald-50' } : { icon: ShoppingBag, color: 'text-blue-600', bg: 'bg-blue-50' });
              const Icon = config.icon;

              return (
                <motion.div
                  key={expense.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.03 }}
                  onClick={() => onSelectExpense(expense)}
                  className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between cursor-pointer hover:border-blue-100 hover:bg-blue-50/10 transition-all group"
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl ${config.bg} flex items-center justify-center`}>
                      <Icon className={`w-6 h-6 ${config.color}`} />
                    </div>
                    <div>
                      <h4 className="text-[16px] font-bold text-slate-900">{expense.description}</h4>
                      <p className="text-xs font-medium text-slate-400 mt-0.5">{formatDate(expense.date)} • {isIncome ? 'Ingreso' : 'Gasto'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-sm font-bold font-display ${isIncome ? 'text-emerald-500' : 'text-rose-500'}`}>
                      {isIncome ? '+' : '-'} {expense.amount.toLocaleString('es-CO')}
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-blue-400 transition-colors" />
                  </div>
                </motion.div>
              );
            })
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-8">
              <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-sm mb-6">
                <Search className="w-8 h-8 text-slate-200" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 font-display mb-2">Tus gastos van a vivir aquí</h3>
              <p className="text-slate-400 text-sm mb-8">cada vez que pagues algo, lo registras y aparece en esta lista</p>
              <button 
                onClick={onNewExpense}
                className="bg-slate-900 text-white px-8 py-3 rounded-xl font-bold font-display hover:bg-slate-800 transition-all"
              >
                Registrar gasto
              </button>
            </div>
          )}
        </div>
        
        {expenses.length > 0 && (
          <div className="p-6 bg-white border-t border-slate-100">
            <div className="flex justify-between items-center px-2">
              <span className="text-sm font-semibold text-slate-400 uppercase tracking-widest">Total de Gastos</span>
              <span className="text-xl font-bold text-slate-900 font-display">
                {formatCurrency(expenses.reduce((sum, e) => sum + e.amount, 0))}
              </span>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
