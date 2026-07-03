/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { TrendingDown, Wallet, PieChart, ArrowUp, Edit2, Check, X } from 'lucide-react';
import { BudgetSummary } from '../types';
import { formatCurrency } from '../utils';

interface SummaryCardsProps {
  summary: BudgetSummary;
  onUpdateBudget: (newBudget: number) => void;
}

export function SummaryCards({ summary, onUpdateBudget }: SummaryCardsProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(summary.monthlyBudget.toString());

  // Update editValue when monthlyBudget changes from outside
  useEffect(() => {
    if (!isEditing) {
      setEditValue(summary.monthlyBudget.toString());
    }
  }, [summary.monthlyBudget, isEditing]);

  const handleSave = () => {
    const val = parseFloat(editValue);
    if (!isNaN(val) && val > 0) {
      onUpdateBudget(val);
      setIsEditing(false);
    }
  };

  const isPositive = summary.availableBalance >= 0;

  const cards = [
    {
      id: 'budget',
      title: 'Presupuesto Mensual',
      amount: summary.monthlyBudget,
      icon: Wallet,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
      progress: 83,
      progressColor: 'bg-blue-600',
      subtext: 'del presupuesto',
      trend: 'up',
      editable: true
    },
    {
      id: 'spent',
      title: 'Total Gastado',
      amount: summary.totalSpent,
      icon: TrendingDown,
      color: 'text-[#5B3DF5]',
      bg: 'bg-purple-50',
      progress: summary.percentSpent,
      progressColor: 'bg-[#5B3DF5]',
      subtext: 'del presupuesto',
      trend: 'up'
    },
    {
      id: 'balance',
      title: 'Saldo Disponible',
      amount: summary.availableBalance,
      icon: PieChart,
      color: isPositive ? 'text-emerald-600' : 'text-rose-600',
      bg: isPositive ? 'bg-emerald-50' : 'bg-rose-50',
      progress: isPositive ? 47.3 : 100,
      progressColor: isPositive ? 'bg-emerald-500' : 'bg-rose-500',
      subtext: isPositive ? 'Balance positivo' : 'Balance negativo',
      trend: 'none'
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {cards.map((card, index) => (
        <motion.div
          key={card.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col group"
        >
          <div className="flex items-center gap-4 mb-4">
            <div className={`p-4 rounded-xl ${card.bg}`}>
              <card.icon className={`w-7 h-7 ${card.color}`} />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <p className="text-slate-400 text-sm font-medium">{card.title}</p>
                {card.editable && !isEditing && (
                  <button 
                    onClick={() => setIsEditing(true)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-slate-50 rounded-md"
                  >
                    <Edit2 className="w-3.5 h-3.5 text-slate-400" />
                  </button>
                )}
              </div>
              
              {isEditing && card.editable ? (
                <div className="flex items-center gap-2 mt-1">
                  <input
                    autoFocus
                    type="number"
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    className="w-full text-lg font-bold text-slate-900 border-b border-[#5B3DF5] focus:ring-0 p-0 bg-transparent"
                  />
                  <button onClick={handleSave} className="text-emerald-500 hover:text-emerald-600">
                    <Check className="w-4 h-4" />
                  </button>
                  <button onClick={() => setIsEditing(false)} className="text-slate-400 hover:text-slate-500">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <h3 className={`text-2xl font-bold font-display ${card.id === 'balance' && !isPositive ? 'text-rose-600' : 'text-slate-900'}`}>
                  {formatCurrency(card.amount)}
                </h3>
              )}
            </div>
          </div>
          
          <div className="mt-auto">
            <div className={`flex items-center gap-1 text-xs font-semibold mb-2 ${
              card.id === 'spent' ? 'text-[#5B3DF5]' : 
              card.id === 'budget' ? 'text-blue-600' : 
              isPositive ? 'text-emerald-500' : 'text-rose-500 font-bold'
            }`}>
              {card.trend === 'up' && <ArrowUp className="w-3 h-3" />}
              <span>{card.id === 'balance' ? card.subtext : `${card.progress}% ${card.subtext}`}</span>
            </div>
            <div className="h-1.5 w-full bg-slate-50 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${card.progress}%` }}
                transition={{ duration: 1, ease: 'easeOut', delay: 0.5 + index * 0.1 }}
                className={`h-full rounded-full ${card.progressColor}`}
              />
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
