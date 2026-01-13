import React, { useState } from 'react';
import { BossBattle, RPGStats } from '../types';
import { Swords, Plus, Trash2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { calculateBossWinChance } from '../services/gameLogic';

interface Props {
  battles: BossBattle[];
  stats: RPGStats;
  onAddBattle: (battle: BossBattle) => void;
  onCompleteBattle: (id: string, won: boolean) => void;
  onDeleteBattle: (id: string) => void;
}

const BossBattleSection: React.FC<Props> = ({ battles, stats, onAddBattle, onCompleteBattle, onDeleteBattle }) => {
  const [showForm, setShowForm] = useState(false);
  const [newBattle, setNewBattle] = useState<Partial<BossBattle>>({
    name: '',
    date: new Date().toISOString().split('T')[0],
    difficulty: 'medium',
    requiredStat: 'intelligence'
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newBattle.name) {
      onAddBattle({
        ...newBattle,
        id: Date.now().toString(),
        completed: false
      } as BossBattle);
      setShowForm(false);
      setNewBattle({ name: '', date: new Date().toISOString().split('T')[0], difficulty: 'medium', requiredStat: 'intelligence' });
    }
  };

  const pendingBattles = battles.filter(b => !b.completed).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  // Optical Input
  const inputClass = "w-full p-2 rounded-lg border border-white/10 bg-black/40 text-white focus:border-red-500/50 outline-none text-sm";

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center bg-black/40 backdrop-blur-md p-5 rounded-2xl border border-red-500/10 shadow-lg">
        <h2 className="text-sm font-bold text-white flex items-center gap-3 uppercase tracking-widest">
            <Swords size={18} className="text-red-500" /> 
            Active Threats <span className="text-slate-600 text-xs normal-case">(Exams/Deadlines)</span>
        </h2>
        <button 
            onClick={() => setShowForm(!showForm)} 
            className="flex items-center gap-1 text-[9px] uppercase font-bold bg-white/5 border border-white/10 text-white px-3 py-2 rounded-lg hover:bg-white/10 transition-colors"
        >
            <Plus size={12} /> Add Threat
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-black/60 p-6 rounded-2xl border border-white/10 animate-in slide-in-from-top-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                    <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-2">Threat Name</label>
                    <input type="text" value={newBattle.name} onChange={e => setNewBattle({...newBattle, name: e.target.value})} className={inputClass} placeholder="e.g. Math Final" required />
                </div>
                <div>
                    <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-2">Encounter Date</label>
                    <input type="date" value={newBattle.date} onChange={e => setNewBattle({...newBattle, date: e.target.value})} className={inputClass} required />
                </div>
                <div>
                    <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-2">Threat Level</label>
                    <select value={newBattle.difficulty} onChange={e => setNewBattle({...newBattle, difficulty: e.target.value as any})} className={inputClass}>
                        <option value="easy">Easy (Stat: 10+)</option>
                        <option value="medium">Medium (Stat: 25+)</option>
                        <option value="hard">Hard (Stat: 40+)</option>
                        <option value="legendary">Legendary (Stat: 60+)</option>
                    </select>
                </div>
                <div>
                    <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-2">Weakness</label>
                    <select value={newBattle.requiredStat} onChange={e => setNewBattle({...newBattle, requiredStat: e.target.value as any})} className={inputClass}>
                        <option value="intelligence">Intelligence (Study)</option>
                        <option value="constitution">Constitution (Health)</option>
                        <option value="strength">Strength (Sport)</option>
                        <option value="wisdom">Wisdom (Focus)</option>
                        <option value="charisma">Charisma (Social)</option>
                    </select>
                </div>
            </div>
            <button type="submit" className="w-full bg-red-900/20 border border-red-500/30 text-red-200 py-3 rounded-lg font-bold uppercase tracking-widest hover:bg-red-900/40 transition-colors">Confirm New Threat</button>
        </form>
      )}

      <div className="grid grid-cols-1 gap-3">
        {pendingBattles.length === 0 ? (
            <div className="text-center py-6 text-slate-600 border border-dashed border-white/5 rounded-xl font-mono text-xs uppercase tracking-widest">Sector Clear</div>
        ) : (
            pendingBattles.map(battle => {
                const winChance = calculateBossWinChance(stats, battle);
                const winColor = winChance > 80 ? 'text-green-400' : winChance > 50 ? 'text-yellow-400' : 'text-red-500';
                
                return (
                    <div key={battle.id} className="bg-black/40 border border-white/5 rounded-xl p-5 shadow-lg flex flex-col md:flex-row justify-between items-center gap-6 group hover:border-white/10 transition-colors">
                        <div className="flex-1">
                            <h3 className="font-bold text-white tracking-tight">{battle.name}</h3>
                            <div className="text-xs text-slate-500 flex items-center gap-3 mt-1">
                                <span className="font-mono">{new Date(battle.date).toLocaleDateString()}</span>
                                <span className={`uppercase px-2 py-0.5 rounded-[4px] text-[9px] font-bold tracking-widest ${battle.difficulty === 'hard' || battle.difficulty === 'legendary' ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-white/5 text-slate-400 border border-white/10'}`}>{battle.difficulty}</span>
                            </div>
                        </div>

                        <div className="flex flex-col items-center min-w-[80px]">
                             <div className="text-[9px] uppercase font-bold text-slate-600 tracking-widest">Win Prob.</div>
                             <div className={`text-xl font-light ${winColor}`}>{winChance.toFixed(0)}%</div>
                        </div>

                        <div className="flex gap-2">
                             <button onClick={() => onCompleteBattle(battle.id, true)} title="Victory" className="p-2 bg-green-500/5 text-green-400 rounded-lg border border-green-500/20 hover:bg-green-500/10 transition-all"><CheckCircle2 size={18}/></button>
                             <button onClick={() => onCompleteBattle(battle.id, false)} title="Defeat" className="p-2 bg-red-500/5 text-red-400 rounded-lg border border-red-500/20 hover:bg-red-500/10 transition-all"><AlertCircle size={18}/></button>
                             <button onClick={() => onDeleteBattle(battle.id)} className="p-2 text-slate-600 hover:text-slate-400"><Trash2 size={16}/></button>
                        </div>
                    </div>
                );
            })
        )}
      </div>
    </div>
  );
};

export default BossBattleSection;