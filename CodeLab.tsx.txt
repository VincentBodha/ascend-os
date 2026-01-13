import React from 'react';
import { Terminal, Calculator, Clock, DollarSign, ArrowRight } from 'lucide-react';

const CodeLab: React.FC = () => {
  const pythonCode = `
# VARIABELEN
uurloon = 12.50          # Constante (Float)
social_media_minuten = 150  # Input van dag (Integer)

# ALGORITME: TIJD NAAR GELD
# Stap 1: Converteer minuten naar uren (Base-60 naar Base-10)
uren_decimaal = social_media_minuten / 60 

# Stap 2: Bereken Opportunity Cost
verloren_inkomsten = uren_decimaal * uurloon

# OUTPUT
print(f"Je hebt {uren_decimaal} uur gescrold.")
print(f"Dit kostte je: €{verloren_inkomsten:.2f}")
  `;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-black/60 backdrop-blur-xl text-slate-100 p-8 rounded-3xl shadow-2xl overflow-hidden relative border border-white/10">
        <div className="absolute top-0 right-0 p-4 opacity-5">
          <Terminal size={120} />
        </div>
        
        <h2 className="text-xl font-bold flex items-center gap-3 mb-2 text-white">
          <Terminal className="text-emerald-400" size={24} />
          Algorithm Decoding
        </h2>
        <p className="text-slate-500 max-w-xl text-xs uppercase tracking-widest">
          Computational Thinking Module
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Concept Section */}
        <div className="bg-black/40 backdrop-blur-md p-8 rounded-2xl border border-white/5">
          <h3 className="font-bold text-white text-sm flex items-center gap-2 mb-6 uppercase tracking-widest">
            <Calculator size={16} className="text-indigo-400" />
            Base-60 vs Base-10
          </h3>
          <div className="space-y-6 text-sm text-slate-400 leading-relaxed font-light">
            <p>
              Humans measure time in <strong>sexagesimal</strong> (base 60). 
              <br/>
              <span className="font-mono bg-white/5 px-2 py-0.5 rounded text-indigo-300 mt-1 inline-block">1 hour = 60 minutes</span>.
            </p>
            <p>
              Economy and computers calculate in <strong>decimal</strong> (base 10).
              <br/>
              <span className="font-mono bg-white/5 px-2 py-0.5 rounded text-indigo-300 mt-1 inline-block">€12.50</span> is not 12 hours and 50 mins.
            </p>
            <div className="flex items-center gap-4 bg-indigo-500/5 p-6 rounded-xl border border-indigo-500/10 mt-4">
               <div className="text-center">
                 <Clock className="mx-auto mb-2 text-slate-500" size={18}/>
                 <div className="font-bold text-white">2u 30m</div>
                 <div className="text-[9px] text-slate-600 uppercase tracking-widest mt-1">Time</div>
               </div>
               <ArrowRight className="text-indigo-500/50" />
               <div className="text-center">
                 <Calculator className="mx-auto mb-2 text-slate-500" size={18}/>
                 <div className="font-bold text-white">2.5</div>
                 <div className="text-[9px] text-slate-600 uppercase tracking-widest mt-1">Float</div>
               </div>
               <ArrowRight className="text-indigo-500/50" />
               <div className="text-center">
                 <DollarSign className="mx-auto mb-2 text-slate-500" size={18}/>
                 <div className="font-bold text-white">€ 31.25</div>
                 <div className="text-[9px] text-slate-600 uppercase tracking-widest mt-1">Value</div>
               </div>
            </div>
          </div>
        </div>

        {/* Code Section */}
        <div className="bg-black/80 rounded-2xl shadow-xl overflow-hidden border border-white/10 flex flex-col">
          <div className="bg-white/5 px-4 py-3 flex items-center gap-2 border-b border-white/5">
            <div className="w-2 h-2 rounded-full bg-red-500/50"></div>
            <div className="w-2 h-2 rounded-full bg-yellow-500/50"></div>
            <div className="w-2 h-2 rounded-full bg-green-500/50"></div>
            <span className="ml-2 text-[10px] text-slate-500 font-mono">opportunity_cost.py</span>
          </div>
          <div className="p-6 overflow-x-auto flex-1">
            <pre className="font-mono text-xs text-indigo-300/90 leading-relaxed">
              {pythonCode}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CodeLab;