/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from 'recharts';
import { ChevronDown } from 'lucide-react';
import { DailyExpense } from '../types';
import { formatCurrency } from '../utils';

interface ExpensesChartProps {
  data: DailyExpense[];
}

export function ExpensesChart({ data }: ExpensesChartProps) {
  const stats = [
    { label: 'Promedio Diario', value: '$ 61.520 COP', dotColor: 'bg-blue-500' },
    { label: 'Días por debajo del promedio', value: '18 días', dotColor: 'bg-emerald-500' },
    { label: 'Día más alto', value: '$ 253.400 COP', dotColor: 'bg-amber-500' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100"
    >
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-xl font-bold text-slate-900 font-display">Gastos Diarios</h2>
        <div className="bg-white border border-slate-200 rounded-xl px-3 py-1.5 flex items-center gap-2 text-sm font-medium text-slate-600 shadow-sm cursor-pointer hover:bg-slate-50 transition-colors">
          Diario
          <ChevronDown className="w-4 h-4 text-slate-400" />
        </div>
      </div>

      <div className="h-[320px] w-full mb-8">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="0" vertical={false} stroke="#f8fafc" />
            <XAxis 
              dataKey="day" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 500 }}
              interval={6}
              tickFormatter={(val) => `${val} Ene`}
              hide={false}
            />
            <YAxis 
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 500 }}
              tickFormatter={(val) => `$${val/1000}K`}
            />
            <Tooltip 
              cursor={{ stroke: '#5B3DF5', strokeWidth: 1, strokeDasharray: '4 4' }}
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="bg-slate-900 px-4 py-3 rounded-xl shadow-2xl border border-slate-800 min-w-[140px]">
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                        {payload[0].payload.day} Ene, 2025
                      </p>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-[#5B3DF5]" />
                        <p className="text-sm font-bold text-white">{formatCurrency(payload[0].value as number)}</p>
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Area
              type="monotone"
              dataKey="amount"
              stroke="#5B3DF5"
              strokeWidth={3}
              fillOpacity={1}
              fill="url(#colorAmount)"
              animationDuration={1500}
              activeDot={{ r: 6, strokeWidth: 0, fill: '#5B3DF5' }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {stats.map((stat, idx) => (
          <div key={idx} className="bg-slate-50/50 rounded-2xl p-4 border border-slate-100/50">
            <div className="flex items-center gap-2 mb-1">
              <div className={`w-2 h-2 rounded-full ${stat.dotColor}`} />
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">{stat.label}</span>
            </div>
            <p className="text-lg font-bold text-slate-900 font-display">{stat.value}</p>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
