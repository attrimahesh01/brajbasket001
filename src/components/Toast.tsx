import React from 'react';
import { useApp } from '../context/AppContext';
import { CheckCircle2 } from 'lucide-react';

export const Toast: React.FC = () => {
  const { toastMessage } = useApp();

  if (!toastMessage) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-xl bg-stone-900/95 px-4 py-3 text-sm font-medium text-white shadow-2xl backdrop-blur-md transition-all animate-in fade-in slide-in-from-bottom-3 border border-stone-800">
      <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
      <span>{toastMessage}</span>
    </div>
  );
};
