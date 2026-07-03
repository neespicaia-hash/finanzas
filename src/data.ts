/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BudgetSummary, DailyExpense, Expense } from './types';

export const MOCK_SUMMARY: BudgetSummary = {
  monthlyBudget: 3500000,
  totalSpent: 1845600,
  availableBalance: 1654400,
  percentSpent: 52.7,
};

export const MOCK_RECENT_MOVEMENTS: Expense[] = [
  {
    id: '1',
    amount: 86500,
    category: 'Alimentación',
    date: '2025-01-31',
    description: 'Supermercado Carulla',
    type: 'expense'
  },
  {
    id: '2',
    amount: 120000,
    category: 'Transporte',
    date: '2025-01-30',
    description: 'Gasolina Terpel',
    type: 'expense'
  },
  {
    id: '3',
    amount: 68900,
    category: 'Alimentación',
    date: '2025-01-29',
    description: 'Crepes & Waffles',
    type: 'expense'
  },
  {
    id: '4',
    amount: 16800,
    category: 'Transporte',
    date: '2025-01-28',
    description: 'Transmilenio',
    type: 'expense'
  },
  {
    id: '5',
    amount: 32900,
    category: 'Entretenimiento y ocio',
    date: '2025-01-27',
    description: 'Netflix Mensual',
    type: 'expense'
  },
  {
    id: '6',
    amount: 45000,
    category: 'Alimentación',
    date: '2025-01-26',
    description: 'Café Juan Valdez',
    type: 'expense'
  },
  {
    id: 'i1',
    amount: 2500000,
    category: 'Salario',
    date: '2025-01-25',
    description: 'Salario Mensual',
    type: 'income'
  }
];

export const MOCK_DAILY_EXPENSES: DailyExpense[] = [
  { day: 1, amount: 85000 },
  { day: 2, amount: 72000 },
  { day: 3, amount: 65000 },
  { day: 4, amount: 80000 },
  { day: 5, amount: 55000 },
  { day: 6, amount: 68000 },
  { day: 7, amount: 65000 },
  { day: 8, amount: 120000 },
  { day: 9, amount: 110000 },
  { day: 10, amount: 105000 },
  { day: 11, amount: 95000 },
  { day: 12, amount: 85000 },
  { day: 13, amount: 90000 },
  { day: 14, amount: 120000 },
  { day: 15, amount: 150000 },
  { day: 16, amount: 165000 },
  { day: 17, amount: 195000 },
  { day: 18, amount: 214600 },
  { day: 19, amount: 145000 },
  { day: 20, amount: 155000 },
  { day: 21, amount: 135000 },
  { day: 22, amount: 165000 },
  { day: 23, amount: 210000 },
  { day: 24, amount: 230000 },
  { day: 25, amount: 235000 },
  { day: 26, amount: 165000 },
  { day: 27, amount: 185000 },
  { day: 28, amount: 210000 },
  { day: 29, amount: 200000 },
  { day: 30, amount: 195000 },
  { day: 31, amount: 185000 },
];
