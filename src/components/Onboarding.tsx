/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion } from 'motion/react';
import { Wallet, ArrowRight, Check } from 'lucide-react';

interface OnboardingProps {
  onComplete: (budget: number) => void;
}

export function Onboarding({ onComplete }: OnboardingProps) {
  const [budget, setBudget] = useState('');

  const handleSubmit = () => {
    const val = parseFloat(budget);
    if (val > 0) {
      onComplete(val);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-lg bg-white rounded-[40px] p-12 shadow-2xl border border-slate-100 text-center"
      >
        <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-3xl flex items-center justify-center mx-auto mb-8">
          <Wallet className="w-10 h-10" />
        </div>
        
        <h2 className="text-3xl font-bold font-display text-slate-900 mb-4">¡Bienvenido!</h2>
        <p className="text-slate-500 mb-10 leading-relaxed">
          Para empezar a organizar tus finanzas, cuéntanos:<br />
          <span className="font-bold text-slate-900">¿Cuál es tu presupuesto mensual?</span>
        </p>

        <div className="relative mb-10">
          <span className="absolute left-6 top-1/2 -translate-y-1/2 text-4xl font-bold text-slate-300">$</span>
          <input 
            autoFocus
            type="number"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            placeholder="0"
            className="w-full bg-slate-50 border-2 border-transparent text-5xl font-bold font-display text-slate-900 rounded-3xl p-8 pl-16 focus:bg-white focus:border-[#5B3DF5] focus:ring-0 transition-all placeholder:text-slate-100"
          />
        </div>

        <button 
          onClick={handleSubmit}
          disabled={!budget || parseFloat(budget) <= 0}
          className="w-full bg-[#5B3DF5] text-white py-5 rounded-2xl font-bold font-display flex items-center justify-center gap-2 hover:opacity-90 transition-all shadow-xl shadow-purple-100 disabled:opacity-50"
        >
          Empezar a ahorrar
          <ArrowRight className="w-5 h-5" />
        </button>
      </motion.div>
    </div>
  );
}
