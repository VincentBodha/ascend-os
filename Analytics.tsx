import React from 'react';
import { DailyLog } from '../types';
import { ResponsiveContainer, ComposedChart, Line, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, Area, Scatter } from 'recharts';
import { TrendingDown, AlertTriangle } from 'lucide-react';

interface Props {
  logs: DailyLog[];
  hourlyWage: number;
}

const Analytics: React.FC<Props> = ({ logs, hourlyWage }) => {
  if (logs.length === 0) {
    return <div className="p-12 text-center text-slate-500 bg-black/40 backdrop-blur-md rounded-3xl border border-white/5 font-mono text-sm">Awaiting Dataset Initialization...</div>;
  }

  // Sort logs by date
  const sortedLogs = [...logs].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const formattedData = sortedLogs.map(log => ({
    ...log,
    displayDate: new Date(log.date).toLocaleDateString('en-US', { weekday: 'short' }),
    lostMoney: (log.socialMediaMinutes / 60 * hourlyWage).toFixed(0),
    effectiveStudy: log.studyHours,
    socialMediaHours: parseFloat((log.socialMediaMinutes / 60).toFixed(1)),
  }));

  const totalLostMoney = formattedData.reduce((acc, curr) => acc + parseFloat(curr.lostMoney as string), 0);
  const avgSatisfaction = (formattedData.reduce((acc, curr) => acc + curr.satisfactionScore, 0) / formattedData.length).toFixed(1);

  return (
    <div className="space-y-6">
      {/* Financial Reality Check Banner (Optical Style) */}
      <div className="bg-red-950/10 backdrop-blur-md p-8 rounded-2xl border border-red-500/20 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
            <TrendingDown size={140} className="text-red-500"/>
        </div>
        <div className="relative z-10">
            <h3 className="text-red-400 font-bold text-sm flex items-center gap-2 uppercase tracking-widest">
                <AlertTriangle size={16} className="text-red-500"/> Resource Leak Detected
            </h3>
            <p className="text-red-200/50 text-xs mt-2 max-w-md font-light leading-relaxed">
                Algorithm calculates opportunity cost based on your assigned hourly value.
            </p>
        </div>
        <div className="text-right relative z-10">
            <div className="text-[9px] font-bold text-red-500 uppercase tracking-widest mb-1">Total Value Burned</div>
            <div className="text-4xl font-light text-white tracking-tighter">€ {totalLostMoney},-</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-black/40 backdrop-blur-md p-6 rounded-2xl border border-white/5">
            <p className="text-[9px] text-cyan-400 uppercase font-bold tracking-widest mb-1">Avg. Satisfaction</p>
            <p className="text-3xl font-light text-white">{avgSatisfaction}<span className="text-base text-slate-600">/10</span></p>
        </div>
        <div className="bg-black/40 backdrop-blur-md p-6 rounded-2xl border border-white/5">
            <p className="text-[9px] text-emerald-400 uppercase font-bold tracking-widest mb-1">Data Points</p>
            <p className="text-3xl font-light text-white">{logs.length}</p>
        </div>
      </div>

      {/* Chart 1: Bio-Input vs Mental Output */}
      <div className="bg-black/40 backdrop-blur-xl p-8 rounded-3xl border border-white/5">
        <h3 className="text-sm font-bold text-white mb-1 uppercase tracking-widest">Bio-Input <span className="text-slate-600">vs</span> Output</h3>
        <p className="text-[10px] text-slate-500 mb-8 font-mono">Correlating biological maintenance with system performance.</p>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={formattedData}>
              <CartesianGrid stroke="#ffffff0a" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="displayDate" tick={{fontSize: 10, fill: '#475569'}} axisLine={false} tickLine={false} dy={10} />
              <YAxis yAxisId="left" orientation="left" tick={{fontSize: 10, fill: '#475569'}} axisLine={false} tickLine={false} />
              <YAxis yAxisId="right" orientation="right" tick={{fontSize: 10, fill: '#475569'}} axisLine={false} tickLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#020617', borderRadius: '4px', border: '1px solid #1e293b', color: '#fff', fontSize: '12px' }} 
                itemStyle={{ color: '#fff' }}
              />
              <Legend wrapperStyle={{paddingTop: '20px', fontSize: '10px'}}/>
              <Bar yAxisId="right" dataKey="sleepHours" name="Sleep (hrs)" fill="#334155" radius={[2, 2, 0, 0]} barSize={12} />
              <Line yAxisId="left" type="monotone" dataKey="satisfactionScore" name="Satisfaction" stroke="#818cf8" strokeWidth={2} dot={{r: 3, fill: '#020617', stroke: '#818cf8', strokeWidth: 2}} activeDot={{r: 5, stroke: '#fff', strokeWidth: 2}} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

       {/* Chart 2: Deep Work vs Distraction */}
       <div className="bg-black/40 backdrop-blur-xl p-8 rounded-3xl border border-white/5">
        <h3 className="text-sm font-bold text-white mb-1 uppercase tracking-widest">Focus <span className="text-slate-600">vs</span> Interference</h3>
        <p className="text-[10px] text-slate-500 mb-8 font-mono">Analyzing effective work hours against digital distraction.</p>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={formattedData}>
              <CartesianGrid stroke="#ffffff0a" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="displayDate" tick={{fontSize: 10, fill: '#475569'}} axisLine={false} tickLine={false} dy={10} />
              <YAxis tick={{fontSize: 10, fill: '#475569'}} axisLine={false} tickLine={false} />
              <Tooltip 
                 contentStyle={{ backgroundColor: '#020617', borderRadius: '4px', border: '1px solid #1e293b', color: '#fff', fontSize: '12px' }} 
                 itemStyle={{ color: '#fff' }}
              />
              <Legend wrapperStyle={{paddingTop: '20px', fontSize: '10px'}} />
              <Area type="monotone" dataKey="studyHours" name="Deep Work (hrs)" fill="rgba(34, 197, 94, 0.05)" stroke="#22c55e" strokeWidth={2} />
              <Line type="monotone" dataKey="socialMediaHours" name="Social Media (hrs)" stroke="#ef4444" strokeWidth={2} dot={{r: 3, fill: '#020617', stroke: '#ef4444', strokeWidth: 2}} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Analytics;