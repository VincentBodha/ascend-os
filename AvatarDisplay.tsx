
import React, { useState } from 'react';
import { RPGStats } from '../types';
import { Shield, Zap, BookOpen, Brain, Smile, Flame, Trophy, Crown, Leaf, ChevronRight, Lock, Share2 } from 'lucide-react';
import { getAvatarClass, AVATAR_DEFINITIONS } from '../services/gameLogic';

interface Props {
  stats: RPGStats;
  avatarUrl?: string; // Optional user profile image
}

const AvatarDisplay: React.FC<Props> = ({ stats, avatarUrl }) => {
  const [showGallery, setShowGallery] = useState(false);
  const avatarClass = getAvatarClass(stats);
  const progressPercent = (stats.currentXP / stats.nextLevelXP) * 100;

  const handleShareStats = async () => {
      const text = `🚀 ASCEND OS STATUS REPORT\n\n👤 Agent: ${avatarClass}\n🏆 Level: ${stats.level}\n⚡ XP: ${stats.currentXP}/${stats.nextLevelXP}\n🔥 Streak: ${stats.streakDays} Days\n\nJoin the ascent: [Your App Link Here]`;
      
      if (navigator.share) {
          try {
              await navigator.share({
                  title: 'ASCEND OS Status',
                  text: text,
              });
          } catch (err) {
              console.log('Share closed');
          }
      } else {
          navigator.clipboard.writeText(text);
          alert("Stats copied to clipboard! Paste in WhatsApp/Discord.");
      }
  };

  const StatRow = ({ icon: Icon, label, value, color }: any) => (
    <div className="flex items-center gap-4 mb-3 group">
      <div className={`p-2 rounded-lg bg-white/5 border border-white/5 text-slate-300 group-hover:text-white transition-colors`}>
        <Icon size={14} />
      </div>
      <div className="flex-1">
        <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-2">
          <span className="group-hover:text-white transition-colors">{label}</span>
          <span className="text-white">{value}</span>
        </div>
        <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
          <div 
            className={`h-full ${color}`} 
            style={{ width: `${Math.min(value, 100)}%` }} 
          />
        </div>
      </div>
    </div>
  );

  // Prestige Item Render
  const renderPrestige = () => {
      switch(stats.prestigeItem) {
          case 'crown': 
            return <div title="XP King" className="absolute -top-6 -right-4 text-5xl animate-bounce drop-shadow-[0_0_15px_rgba(250,204,21,0.5)]">👑</div>;
          case 'halo':
            return <div title="Saintly Leadership" className="absolute -top-8 left-1/2 -translate-x-1/2 text-6xl opacity-90 drop-shadow-[0_0_20px_rgba(253,224,71,0.5)] text-yellow-300">😇</div>;
          case 'shield':
            return <div title="Unbreakable Streak" className="absolute -bottom-4 -right-4 text-4xl drop-shadow-lg">🛡️</div>;
          default: return null;
      }
  };

  // Holographic Frame Styles
  const frameStyle = stats.activeFrame === 'frame-gold' ? 'ring-2 ring-yellow-400/50 shadow-[0_0_30px_rgba(250,204,21,0.2)] bg-yellow-900/20' :
                     stats.activeFrame === 'frame-neon' ? 'ring-2 ring-cyan-400/50 shadow-[0_0_30px_rgba(34,211,238,0.2)] bg-cyan-900/20' :
                     stats.activeFrame === 'frame-nature' ? 'ring-2 ring-green-500/50 shadow-[0_0_30px_rgba(34,197,94,0.2)] bg-green-900/20' :
                     'ring-1 ring-white/10 bg-black/50';

  const currentAvatarIcon = AVATAR_DEFINITIONS.find(a => a.name === avatarClass)?.icon || "🥚";

  if (showGallery) {
      return (
          <div className="bg-black/90 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/10 p-8 animate-in zoom-in-95 h-full z-50 fixed inset-0 md:relative md:inset-auto overflow-y-auto">
              <div className="flex justify-between items-center mb-8 sticky top-0 bg-black/90 p-4 border-b border-white/10 z-10">
                  <h2 className="text-lg font-bold text-white flex items-center gap-2 uppercase tracking-widest"><Zap size={18} className="text-yellow-400"/> Evolution Tree</h2>
                  <button onClick={() => setShowGallery(false)} className="text-slate-500 hover:text-white text-xs font-bold uppercase tracking-widest transition-colors">Return</button>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-2">
                  {AVATAR_DEFINITIONS.map(def => {
                      const isUnlocked = avatarClass === def.name || (def.name === 'The Novice'); 
                      const isCurrent = avatarClass === def.name;
                      
                      return (
                          <div key={def.name} className={`p-6 rounded-2xl border flex flex-col items-center text-center gap-3 transition-all ${isCurrent ? 'bg-white/5 border-white/20' : 'bg-black/40 border-white/5 opacity-50 grayscale'}`}>
                               <div className={`text-4xl mb-2 ${isCurrent ? 'scale-110 drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]' : ''}`}>{def.icon}</div>
                               <div className={`text-xs font-bold ${def.color} uppercase tracking-wider`}>{def.name}</div>
                               <div className="text-[10px] text-slate-500 h-6 flex items-center justify-center font-mono">{def.condition}</div>
                               {!isCurrent && def.name !== "The Novice" && <Lock size={12} className="text-slate-700"/>}
                          </div>
                      )
                  })}
              </div>
          </div>
      )
  }

  return (
    <div className="holo-card rounded-3xl overflow-hidden relative transition-all">
      {/* Glow Background */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 blur-[100px] rounded-full pointer-events-none"></div>
      
      <div className="relative z-10 p-6 md:p-8">
        <div className="flex flex-col md:flex-row md:justify-between items-center md:items-start mb-8 gap-8">
            <div className="flex items-center gap-6">
                <div className="relative group cursor-pointer" onClick={() => setShowGallery(true)}>
                    <div className={`w-24 h-24 rounded-2xl flex items-center justify-center relative z-10 transition-all duration-500 ${frameStyle} backdrop-blur-md overflow-hidden`}>
                        {avatarUrl ? (
                            <img src={avatarUrl} alt="Pilot" className="w-full h-full object-cover opacity-90 group-hover:scale-110 transition-transform" />
                        ) : (
                            <div className="text-6xl drop-shadow-2xl transform group-hover:scale-110 transition-transform duration-300">
                                {currentAvatarIcon}
                            </div>
                        )}
                        {/* Overlay Icon if using Photo */}
                        {avatarUrl && (
                             <div className="absolute bottom-1 right-1 text-2xl drop-shadow-md">
                                 {currentAvatarIcon}
                             </div>
                        )}
                    </div>
                    {renderPrestige()}
                </div>
                
                <div className="text-left">
                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Current Archetype</div>
                    <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight leading-none mb-2">
                        {avatarClass}
                    </h2>
                    <div className="flex items-center gap-2">
                        <div className="flex items-center gap-2 text-slate-400 text-xs font-bold font-mono bg-white/5 inline-flex px-3 py-1 rounded-full border border-white/5">
                            <Trophy size={12} className="text-yellow-500" /> LEVEL {stats.level}
                        </div>
                        <button onClick={handleShareStats} className="bg-white/5 hover:bg-white/10 text-white p-1.5 rounded-full transition-colors border border-white/5" title="Share Stats">
                            <Share2 size={12} />
                        </button>
                    </div>
                </div>
            </div>
        </div>

        {/* Minimalist XP Bar */}
        <div className="mb-8 bg-black/20 p-4 rounded-xl border border-white/5">
            <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-2">
                <span>Progress</span>
                <span className="text-white">{stats.currentXP} / {stats.nextLevelXP} XP</span>
            </div>
            <div className="bg-white/5 rounded-full h-1.5 w-full overflow-hidden">
                <div 
                    className="h-full bg-gradient-to-r from-indigo-500 to-white shadow-[0_0_10px_rgba(255,255,255,0.5)]" 
                    style={{ width: `${progressPercent}%` }}
                ></div>
            </div>
        </div>

         <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-2">
            <StatRow icon={BookOpen} label="Intelligence" value={stats.intelligence} color="bg-blue-500" />
            <StatRow icon={Shield} label="Constitution" value={stats.constitution} color="bg-emerald-500" />
            <StatRow icon={Zap} label="Strength" value={stats.strength} color="bg-red-500" />
            <StatRow icon={Brain} label="Wisdom" value={stats.wisdom} color="bg-purple-500" />
            <StatRow icon={Smile} label="Charisma" value={stats.charisma} color="bg-orange-500" />
            <div className="grid grid-cols-2 gap-4">
                <StatRow icon={Crown} label="Leadership" value={stats.leadership} color="bg-yellow-500" />
                <StatRow icon={Leaf} label="Karma" value={stats.karma || 0} color="bg-teal-500" />
            </div>
         </div>
         
         <div className="mt-8 pt-4 border-t border-white/5 flex justify-end">
             <button onClick={() => setShowGallery(true)} className="flex items-center gap-2 text-[10px] uppercase font-bold text-slate-400 hover:text-white transition-colors tracking-widest">
                 View Evolution <ChevronRight size={12} />
             </button>
         </div>
      </div>
    </div>
  );
};

export default AvatarDisplay;
