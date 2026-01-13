import React from 'react';
import { DailyLog } from '../types';
import { Calendar, CheckCircle2, TrendingUp, AlertTriangle, Moon, Smartphone } from 'lucide-react';

interface Props {
  logs: DailyLog[];
  hourlyWage: number;
  onClose: () => void;
}

const WeeklyReflection: React.FC<Props> = ({ logs, hourlyWage, onClose }) => {
  const sortedLogs = [...logs].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 7);
  
  const totalSleep = sortedLogs.reduce((acc, log) => acc + log.sleepHours, 0);
  const totalSocialMedia = sortedLogs.reduce((acc, log) => acc + log.socialMediaMinutes, 0);
  const totalStudy = sortedLogs.reduce((acc, log) => acc + log.studyHours, 0);
  const avgMood = sortedLogs.length > 0 ? (sortedLogs.reduce((acc, log) => acc + log.satisfactionScore, 0) / sortedLogs.length).toFixed(1) : 0;
  
  const lostMoney = (totalSocialMedia / 60 * hourlyWage).toFixed(2);
  const sleepDeficit = (7 * 8) - totalSleep;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-xl animate-in fade-in duration-300">
      <div className="bg-slate-950 border border-white/10 rounded-3xl shadow-[0_0_100px_rgba(79,70,229,0.1)] max-w-2xl w-full overflow-hidden relative">
        <div className="bg-white/5 p-6 text-white border-b border-white/5">
          <div className="flex justify-between items-center mb-1">
             <h2 className="text-xl font-bold flex items-center gap-3 uppercase tracking-widest">
               <Calendar className="text-indigo-400" size={20}/> Protocol Report
             </h2>
             <button onClick={onClose} className="bg-transparent hover:bg-white/10 p-2 rounded-full transition-colors text-slate-400 hover:text-white">✕</button>
          </div>
          <p className="text-slate-500 text-xs font-mono">Week Cycle Analysis</p>
        </div>
        
        <div className="p-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
             <div className="bg-indigo-950/20 p-5 rounded-2xl border border-indigo-500/20 text-center">
                <div className="text-[9px] font-bold text-indigo-400 uppercase tracking-widest mb-2">Avg Satisfaction</div>
                <div className="text-3xl font-light text-white">{avgMood}/10</div>
             </div>
             <div className="bg-emerald-950/20 p-5 rounded-2xl border border-emerald-500/20 text-center">
                <div className="text-[9px] font-bold text-emerald-400 uppercase tracking-widest mb-2">Deep Work</div>
                <div className="text-3xl font-light text-white">{totalStudy}h</div>
             </div>
             <div className="bg-red-950/20 p-5 rounded-2xl border border-red-500/20 text-center">
                <div className="text-[9px] font-bold text-red-400 uppercase tracking-widest mb-2">Value Burned</div>
                <div className="text-3xl font-light text-white">€{lostMoney}</div>
             </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-bold text-slate-300 text-xs uppercase tracking-widest flex items-center gap-2 border-b border-white/5 pb-3">
                <TrendingUp size={14} className="text-white" /> Performance Metrics
            </h3>
            
            {/* Sleep Analysis */}
            <div className="flex items-start gap-4 p-5 rounded-xl border border-white/5 bg-black/40">
                <div className="bg-blue-500/10 p-2 rounded-lg text-blue-400 border border-blue-500/20"><Moon size={18}/></div>
                <div>
                    <h4 className="font-bold text-slate-200 text-sm">Sleep Hygiene</h4>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed font-light">
                        Logged <strong>{totalSleep} hours</strong>. 
                        {sleepDeficit > 5 ? <span className="text-red-400"> Deficit detected. Regeneration required.</span> : <span className="text-emerald-400"> Optimal levels maintained.</span>}
                    </p>
                </div>
            </div>

            {/* Distraction Analysis */}
            <div className="flex items-start gap-4 p-5 rounded-xl border border-white/5 bg-black/40">
                <div className="bg-orange-500/10 p-2 rounded-lg text-orange-400 border border-orange-500/20"><Smartphone size={18}/></div>
                <div>
                    <h4 className="font-bold text-slate-200 text-sm">Digital Interference</h4>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed font-light">
                        Total drain: <strong>{(totalSocialMedia/60).toFixed(1)} hours</strong>.
                        <span className="block mt-1 italic text-slate-500">"Time is the only non-renewable resource."</span>
                    </p>
                </div>
            </div>
          </div>

          <div className="bg-white/5 border border-white/5 text-white p-6 rounded-2xl text-center">
             <h3 className="font-bold text-sm mb-1 uppercase tracking-widest">Cycle Complete</h3>
             <p className="text-slate-500 text-xs mb-6 font-light">Re-initialize tracking for next sequence.</p>
             <button onClick={onClose} className="bg-white text-black px-10 py-3 rounded-xl font-bold uppercase tracking-widest hover:bg-slate-200 transition-colors">
                 Begin New Week
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WeeklyReflection;