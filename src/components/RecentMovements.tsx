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
  ChevronDown,
  DollarSign
} from 'lucide-react';
import { Expense } from '../types';
import { formatCurrency } from '../utils';

interface RecentMovementsProps {
  expenses: Expense[];
  onSeeAll: () => void;
  onSelectExpense: (expense: Expense) => void;
}

const CATEGORY_ICONS: Record<string, any> = {
  'Alimentación': { icon: Utensils, color: 'text-blue-600', bg: 'bg-blue-50' },
  'Transporte': { icon: Bus, color: 'text-blue-600', bg: 'bg-blue-50' },
  'Salario': { icon: DollarSign, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  'Trabajo independiente': { icon: DollarSign, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  'Regalo': { icon: DollarSign, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  'Suscripción': { icon: Ticket, color: 'text-blue-600', bg: 'bg-blue-50' },
  'Entretenimiento y ocio': { icon: Ticket, color: 'text-blue-600', bg: 'bg-blue-50' },
};

export function RecentMovements({ expenses, onSeeAll, onSelectExpense }: RecentMovementsProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100"
    >
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-xl font-bold text-slate-900 font-display">Últimos Gastos</h2>
        <button 
          onClick={onSeeAll}
          className="text-sm font-bold text-[#5B3DF5] hover:text-purple-700 transition-colors"
        >
          Ver todo
        </button>
      </div>

      <div className="space-y-6">
        {expenses.map((expense, index) => {
          const isIncome = expense.type === 'income';
          const config = CATEGORY_ICONS[expense.category] || (isIncome ? { icon: DollarSign, color: 'text-emerald-600', bg: 'bg-emerald-50' } : { icon: ShoppingBag, color: 'text-blue-600', bg: 'bg-blue-50' });
          const Icon = config.icon;

          // Mockup dates for demonstration
          const dateLabel = index === 0 ? `Hoy, 31 Ene 2025` : `${31 - index} Ene 2025`;

          return (
            <motion.div
              key={expense.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 + index * 0.05 }}
              onClick={() => onSelectExpense(expense)}
              className="group flex items-center justify-between cursor-pointer hover:bg-slate-50 p-2 -mx-2 rounded-xl transition-all"
            >
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl ${config.bg} flex items-center justify-center transition-transform group-hover:scale-105`}>
                  <Icon className={`w-6 h-6 ${config.color}`} />
                </div>
                <div>
                  <h4 className="text-[15px] font-bold text-slate-900">{expense.description}</h4>
                  <p className="text-xs font-medium text-slate-400 mt-0.5">{dateLabel} • {isIncome ? 'Ingreso' : 'Gasto'}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-[15px] font-bold font-display tracking-tight ${isIncome ? 'text-emerald-500' : 'text-rose-500'}`}>
                  {isIncome ? '+' : '-'} {expense.amount.toLocaleString('es-CO')} COP
                </span>
                <ChevronDown className={`w-4 h-4 ${isIncome ? 'text-emerald-500' : 'text-rose-500 rotate-180'}`} />
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
