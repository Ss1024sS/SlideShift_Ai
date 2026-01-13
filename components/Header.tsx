import React from 'react';
import { Languages, Sparkles } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-indigo-600 rounded-lg">
              <Languages className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 leading-none">SlideShift AI</h1>
              <p className="text-xs text-slate-500 font-medium">Intelligent PPT Translator</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
             <div className="hidden md:flex items-center gap-1 text-sm text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full font-medium">
                <Sparkles className="w-4 h-4" />
                <span>Powered by Gemini 2.0</span>
             </div>
          </div>
        </div>
      </div>
    </header>
  );
};
