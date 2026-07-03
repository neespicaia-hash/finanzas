/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Calendar, Plus, LayoutDashboard, LogOut, Loader2, Sparkles } from 'lucide-react';
import { 
  collection, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  orderBy, 
  serverTimestamp, 
  setDoc, 
  getDoc 
} from 'firebase/firestore';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { db, auth } from './lib/firebase';
import { SummaryCards } from './components/SummaryCards';
import { ExpensesChart } from './components/ExpensesChart';
import { RecentMovements } from './components/RecentMovements';
import { MovementsView } from './components/MovementsView';
import { ExpenseDetailView } from './components/ExpenseDetailView';
import { NewExpenseForm } from './components/NewExpenseForm';
import { NewIncomeForm } from './components/NewIncomeForm';
import { AuthView } from './components/AuthView';
import { Onboarding } from './components/Onboarding';
import { AssistantDrawer } from './components/AssistantDrawer';
import { MOCK_DAILY_EXPENSES } from './data';
import { AppView, Expense, BudgetSummary } from './types';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [view, setView] = useState<AppView>('dashboard');
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);
  const [isExpenseFormOpen, setIsExpenseFormOpen] = useState(false);
  const [isIncomeFormOpen, setIsIncomeFormOpen] = useState(false);
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [monthlyBudget, setMonthlyBudget] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
      if (!currentUser) {
        setExpenses([]);
        setMonthlyBudget(null);
        setIsLoading(false);
      }
    });

    return () => unsubscribeAuth();
  }, []);

  useEffect(() => {
    if (!user) return;

    setIsLoading(true);
    const userPath = `users/${user.uid}`;
    
    // Fetch movements in real-time
    const q = query(collection(db, `${userPath}/movements`), orderBy('createdAt', 'desc'));
    const unsubscribeMovements = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Expense));
      setExpenses(docs);
      setIsLoading(false);
    }, (error) => {
      console.error("Error fetching movements:", error);
      setIsLoading(false);
    });

    // Fetch budget setting in real-time
    const budgetDocRef = doc(db, `${userPath}/settings`, 'budget');
    const unsubscribeBudget = onSnapshot(budgetDocRef, (docSnap) => {
      if (docSnap.exists()) {
        setMonthlyBudget(docSnap.data().monthlyBudget);
      } else {
        setMonthlyBudget(0); // 0 means we need to show onboarding
      }
    }, (error) => {
      console.error("Error fetching budget:", error);
    });

    return () => {
      unsubscribeMovements();
      unsubscribeBudget();
    };
  }, [user]);

  const hasData = expenses.length > 0;

  const summary = useMemo<BudgetSummary>(() => {
    const totalSpent = expenses
      .filter(e => e.type === 'expense')
      .reduce((sum, e) => sum + e.amount, 0);
    
    const totalIncome = expenses
      .filter(e => e.type === 'income')
      .reduce((sum, e) => sum + e.amount, 0);

    const budget = monthlyBudget || 0;
    const adjustedBudget = budget + totalIncome;
    
    return {
      monthlyBudget: budget,
      totalSpent,
      availableBalance: adjustedBudget - totalSpent,
      percentSpent: adjustedBudget > 0 ? Math.round((totalSpent / adjustedBudget) * 100 * 10) / 10 : 0
    };
  }, [expenses, monthlyBudget]);

  const handleSaveExpense = async (newExpenseData: Omit<Expense, 'id'>) => {
    if (!user) return;
    const userPath = `users/${user.uid}`;

    // Close form and switch view immediately for instant feel
    setIsExpenseFormOpen(false);
    setView('dashboard');
    const isEditing = !!editingExpense;
    const currentEditingId = editingExpense?.id;
    if (isEditing) setEditingExpense(null);

    try {
      if (isEditing && currentEditingId) {
        await updateDoc(doc(db, `${userPath}/movements`, currentEditingId), {
          ...newExpenseData
        });
      } else {
        await addDoc(collection(db, `${userPath}/movements`), {
          ...newExpenseData,
          createdAt: serverTimestamp()
        });
      }
    } catch (error) {
      console.error("Error saving expense:", error);
      alert("Hubo un error al guardar el gasto. Por favor intenta de nuevo.");
    }
  };

  const handleSaveIncome = async (newIncomeData: Omit<Expense, 'id'>) => {
    if (!user) return;
    const userPath = `users/${user.uid}`;

    // Close form and switch view immediately for instant feel
    setIsIncomeFormOpen(false);
    setView('dashboard');
    const isEditing = !!editingExpense;
    const currentEditingId = editingExpense?.id;
    if (isEditing) setEditingExpense(null);

    try {
      if (isEditing && currentEditingId) {
        await updateDoc(doc(db, `${userPath}/movements`, currentEditingId), {
          ...newIncomeData
        });
      } else {
        await addDoc(collection(db, `${userPath}/movements`), {
          ...newIncomeData,
          createdAt: serverTimestamp()
        });
      }
    } catch (error) {
      console.error("Error saving income:", error);
      alert("Hubo un error al guardar el ingreso. Por favor intenta de nuevo.");
    }
  };

  const handleUpdateBudget = async (newBudget: number) => {
    if (!user) return;
    const userPath = `users/${user.uid}`;

    try {
      setMonthlyBudget(newBudget);
      await setDoc(doc(db, `${userPath}/settings`, 'budget'), { monthlyBudget: newBudget });
    } catch (error) {
      console.error("Error updating budget:", error);
      alert("Hubo un error al actualizar el presupuesto.");
    }
  };

  const handleDeleteExpense = async (id: string) => {
    if (!user) return;
    const userPath = `users/${user.uid}`;
    await deleteDoc(doc(db, `${userPath}/movements`, id));
    setView('movements');
    setSelectedExpense(null);
  };

  const handleEditExpense = (expense: Expense) => {
    setEditingExpense(expense);
    if (expense.type === 'expense') {
      setIsExpenseFormOpen(true);
    } else {
      setIsIncomeFormOpen(true);
    }
  };

  const navigateToDetail = (expense: Expense) => {
    setSelectedExpense(expense);
    setView('detail');
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-10 h-10 text-[#5B3DF5] animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <AuthView />;
  }

  if (monthlyBudget === 0 && !isLoading) {
    return <Onboarding onComplete={handleUpdateBudget} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 pb-24 sm:pb-12">
      {/* Navigation / Header */}
      <header className="max-w-7xl mx-auto px-8 pt-8 pb-4">
        <div className="flex items-center justify-between">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <h1 className="text-3xl font-bold font-display tracking-tight text-[#1e293b]">Mi Presupuesto</h1>
            <p className="text-slate-500 mt-1">Hola, {user.displayName || user.email}</p>
          </motion.div>
          
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-4">
              <div className="bg-white border border-slate-200 rounded-xl px-4 py-2 flex items-center gap-3 shadow-sm">
                <Calendar className="w-5 h-5 text-slate-400" />
                <span className="text-sm font-medium text-slate-700">1 – 31 Enero, 2025</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center text-slate-700 font-bold text-sm shadow-sm overflow-hidden">
                {user.photoURL ? (
                  <img src={user.photoURL} alt="Avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  user.email?.charAt(0).toUpperCase() || 'U'
                )}
              </div>
              <button 
                onClick={() => signOut(auth)}
                className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-400 hover:text-rose-500"
                title="Cerrar sesión"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="relative">
        <main className="max-w-7xl mx-auto px-8 pt-6">
          {/* Dashboard Summary */}
          <SummaryCards 
            summary={summary} 
            onUpdateBudget={handleUpdateBudget}
          />

          {/* Quick Actions Container */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8 mb-8 px-4">
            <div className="w-full sm:w-auto flex flex-col sm:flex-row gap-4 bg-white/40 p-2 rounded-[28px] border border-white shadow-sm backdrop-blur-sm">
              <button 
                onClick={() => setIsIncomeFormOpen(true)}
                className="flex-1 sm:w-52 h-14 bg-emerald-500 text-white rounded-2xl font-bold font-display flex items-center justify-center gap-2 hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-200"
              >
                <Plus className="w-5 h-5" />
                Registrar ingreso
              </button>
              <button 
                onClick={() => setIsExpenseFormOpen(true)}
                className="flex-1 sm:w-52 h-14 bg-[#5B3DF5] text-white rounded-2xl font-bold font-display flex items-center justify-center gap-2 hover:bg-purple-700 transition-all shadow-lg shadow-purple-200"
              >
                <Plus className="w-5 h-5" />
                Registrar gasto
              </button>
            </div>
          </div>

          {hasData ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2">
                <ExpensesChart data={MOCK_DAILY_EXPENSES} />
              </div>
              <div className="lg:col-span-1">
                <RecentMovements 
                  expenses={expenses.slice(0, 5)} 
                  onSeeAll={() => setView('movements')}
                  onSelectExpense={navigateToDetail}
                />
              </div>
            </div>
          ) : !isLoading ? (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-[32px] p-12 text-center border border-slate-100 shadow-sm"
            >
              <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto mb-6">
                <Plus className="w-10 h-10 text-slate-300" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 font-display mb-2">Aún no hay gastos este mes</h3>
              <p className="text-slate-400 max-w-sm mx-auto mb-8">Registra el primero y empieza a ver en qué se va la plata</p>
              <button 
                onClick={() => setIsExpenseFormOpen(true)}
                className="bg-[#5B3DF5] text-white px-8 py-4 rounded-2xl font-bold font-display hover:opacity-90 transition-all shadow-xl shadow-purple-900/10"
              >
                Registrar tu primer gasto
              </button>
            </motion.div>
          ) : (
            <div className="py-20 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#5B3DF5] mx-auto mb-4"></div>
              <p className="text-slate-400 font-medium">Cargando tus finanzas...</p>
            </div>
          )}
        </main>

        {/* Overlays */}
        <AnimatePresence>
          {view === 'movements' && (
            <motion.div key="movements">
              <MovementsView 
                expenses={expenses} 
                onClose={() => setView('dashboard')}
                onSelectExpense={navigateToDetail}
                onNewExpense={() => {
                  setView('dashboard');
                  setIsExpenseFormOpen(true);
                }}
              />
            </motion.div>
          )}

          {view === 'detail' && selectedExpense && (
            <div key="detail" className="fixed inset-0 z-[60] flex items-center justify-center p-4">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setView('movements')}
                className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="relative w-full max-w-xl z-10"
              >
                <ExpenseDetailView 
                  expense={selectedExpense} 
                  onBack={() => setView('movements')}
                  onDelete={() => handleDeleteExpense(selectedExpense.id)}
                  onEdit={() => handleEditExpense(selectedExpense)}
                />
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Floating Action Button (Mobile Fallback) */}
      <div className="fixed bottom-6 right-6 z-40 flex flex-col gap-3">
        <button 
          onClick={() => setIsAssistantOpen(true)}
          className="w-14 h-14 bg-[#5B3DF5] rounded-full shadow-2xl flex items-center justify-center text-white hover:scale-110 active:scale-95 transition-all group overflow-hidden relative"
          title="Asistente Inteligente"
        >
          <div className="absolute inset-0 bg-gradient-to-tr from-purple-600 to-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity" />
          <Sparkles className="w-6 h-6 relative z-10" />
        </button>
        
        <div className="sm:hidden flex flex-col gap-3">
          <button 
            onClick={() => setIsIncomeFormOpen(true)}
            className="w-12 h-12 bg-emerald-500 rounded-2xl shadow-xl shadow-emerald-200 flex items-center justify-center text-white active:scale-95 transition-transform"
          >
            <Plus className="w-6 h-6" />
          </button>
          <button 
            onClick={() => setIsExpenseFormOpen(true)}
            className="w-14 h-14 bg-slate-800 rounded-2xl shadow-xl flex items-center justify-center text-white active:scale-95 transition-transform"
          >
            <Plus className="w-8 h-8" />
          </button>
        </div>
      </div>

      {/* Forms Overlays */}
      <AnimatePresence>
        {isExpenseFormOpen && (
          <NewExpenseForm 
            initialData={editingExpense || undefined}
            onSave={handleSaveExpense}
            onCancel={() => {
              setIsExpenseFormOpen(false);
              setEditingExpense(null);
            }}
          />
        )}
        {isIncomeFormOpen && (
          <NewIncomeForm 
            initialData={editingExpense || undefined}
            onSave={handleSaveIncome}
            onCancel={() => {
              setIsIncomeFormOpen(false);
              setEditingExpense(null);
            }}
          />
        )}
      </AnimatePresence>

      <AssistantDrawer 
        isOpen={isAssistantOpen}
        onClose={() => setIsAssistantOpen(false)}
        onRegisterExpense={handleSaveExpense}
        budgetSummary={summary}
        userName={user.displayName || user.email?.split('@')[0] || 'Usuario'}
      />
    </div>
  );
}
