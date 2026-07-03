/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type AppView = 'dashboard' | 'movements' | 'detail' | 'new-expense' | 'new-income';

export interface Expense {
  id: string;
  amount: number;
  category: string;
  date: string;
  description: string;
  type: 'income' | 'expense';
  paymentMethod?: string;
  observations?: string;
}

export interface DailyExpense {
  day: number;
  amount: number;
}

export interface BudgetSummary {
  monthlyBudget: number;
  totalSpent: number;
  availableBalance: number;
  percentSpent: number;
}

export interface ChatMessage {
  role: 'user' | 'model';
  parts: (
    | { text: string }
    | { inlineData: { mimeType: string; data: string } }
  )[];
}
