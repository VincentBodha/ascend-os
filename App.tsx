import React, { useState, useEffect } from 'react';
import { DailyLog, UserSettings, RPGStats, BossBattle, ShopItem, FocusSession } from './types';
import DailyForm from './components/DailyForm';
import Analytics from './components/Analytics';
import AvatarDisplay from './components/AvatarDisplay';
import BossBattleSection from './components/BossBattle';
import SocialHub from './components/SocialHub';
import CodeLab from './components/CodeLab';
import Shop from './components/Shop';
import WeeklyReflection from './components/WeeklyReflection';
import FocusMode from './components/FocusMode';
import Oracle from './components/Oracle';
import Onboarding from './components/Onboarding';
import SettingsView from './components/Settings';
import Logo from './components/Logo';
import { generateWeeklyCoaching } from './services/geminiService';
import { calculateDailyGains, processFocusSession, INITIAL_STATS } from './services/gameLogic';
import { LayoutDashboard, PenTool, BrainCircuit, Loader2, Gamepad2, Users, Terminal, ShoppingBag, Coins, Settings, Calendar, Flame, ChevronRight, Zap } from 'lucide-react';

const App: React.FC = () => {
  const [view, setView] = useState<'log' | 'analytics' | 'settings' | 'coach' | 'game' | 'social' | 'code' | 'shop' | 'focus'>('game');
  const [logs, setLogs] = useState<DailyLog[]>([]);
  const [settings, setSettings] = useState<UserSettings>({
    name: '',
    hourlyWage: 12.50,
    weeklyGoalDescription: '',
    notificationEnabled: false,
    notificationTime: '20:00',
    hasCompletedOnboarding: false
  });
  
  // RPG State
  const [rpgStats, setRpgStats] = useState<RPGStats>(INITIAL_STATS);
  const [bossBattles, setBossBattles] = useState<BossBattle[]>([]);
  const [showSaturdayProtocol, setShowSaturdayProtocol] = useState(false);

  const [coachFeedback, setCoachFeedback] = useState<string | null>(null);
  const [loadingCoach, setLoadingCoach] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  const [showInstallBanner, setShowInstallBanner] = useState(false);

  // Load from local storage
  useEffect(() => {
    const savedLogs = localStorage.getItem('metafocus_logs');
    const savedSettings = localStorage.getItem('metafocus_settings');
    const savedStats = localStorage.getItem('metafocus_rpg_stats');
    const savedBattles = localStorage.getItem('metafocus_battles');

    if (savedLogs) setLogs(JSON.parse(savedLogs));
    if (savedSettings) setSettings(JSON.parse(savedSettings));
    if (savedStats) setRpgStats({ ...INITIAL_STATS, ...JSON.parse(savedStats) }); // Merge with initial to ensure new fields exist
    if (savedBattles) setBossBattles(JSON.parse(savedBattles));

    // Detect if Mobile & Not Installed
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone;
    if (isMobile && !isStandalone) {
        setShowInstallBanner(true);
    }

  }, []);

  // Save to local storage
  useEffect(() => {
    localStorage.setItem('metafocus_logs', JSON.stringify(logs));
    localStorage.setItem('metafocus_settings', JSON.stringify(settings));
    localStorage.setItem('metafocus_rpg_stats', JSON.stringify(rpgStats));
    localStorage.setItem('metafocus_battles', JSON.stringify(bossBattles));
  }, [logs, settings, rpgStats, bossBattles]);

  // Check for Saturday Protocol
  useEffect(() => {
      const today = new Date();
      if (today.getDay() === 6 && logs.length > 2) {
          // Protocol ready logic
      }
  }, [logs]);

  const handleSaveLog = (log: DailyLog) => {
    const exists = logs.findIndex(l => l.date === log.date);
    if (exists >= 0) {
      const newLogs = [...logs];
      newLogs[exists] = log;
      setLogs(newLogs);
    } else {
      setLogs([...logs, log]);
      
      // Calculate RPG Gains ONLY on new entries
      const newStats = calculateDailyGains(log, rpgStats);
      setRpgStats(curr => ({ ...curr, ...newStats }));
    }
    setView('game'); // Redirect to Game view to see XP gain
  };

  const handleFocusComplete = (session: FocusSession) => {
      const newStats = processFocusSession(session, rpgStats);
      setRpgStats(curr => ({ ...curr, ...newStats }));
      setView('game');
  };

  const handleGetCoaching = async () => {
    setLoadingCoach(true);
    const feedback = await generateWeeklyCoaching(logs, settings);
    setCoachFeedback(feedback);
    setLoadingCoach(false);
  };

  const handleAddBattle = (battle: BossBattle) => {
    setBossBattles([...bossBattles, battle]);
  };

  const handleCompleteBattle = (id: string, won: boolean) => {
    setBossBattles(prev => prev.map(b => b.id === id ? { ...b, completed: true, won } : b));
    if (won) {
        // Bonus XP & Coins for winning boss battle
        setRpgStats(curr => ({ 
            ...curr, 
            currentXP: curr.currentXP + 100,
            coins: curr.coins + 50
        }));
    }
  };

  const handleDeleteBattle = (id: string) => {
      setBossBattles(prev => prev.filter(b => b.id !== id));
  }

  const handlePurchase = (item: ShopItem) => {
      if (rpgStats.coins >= item.cost && !rpgStats.inventory.includes(item.id)) {
          setRpgStats(prev => ({
              ...prev,
              coins: prev.coins - item.cost,
              inventory: [...prev.inventory, item.id]
          }));
      }
  };

  const handleEquip = (effect: string) => {
      setRpgStats(prev => ({ ...prev, activeFrame: effect }));
  };

  const handleOnboardingComplete = (data: Partial<UserSettings>) => {
      setSettings(prev => ({
          ...prev,
          ...data,
          hasCompletedOnboarding: true
      }));
  };
  
  const handleImportData = (data: any) => {
      setLogs(data.logs);
      setRpgStats(data.stats);
  };

  if (!settings.hasCompletedOnboarding) {
      return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  return (
    <div className="min-h-screen animate-gradient text-slate-200 pb-28 font-sans selection:bg-white/20 selection:text-white">
      {/* Install Protocol Banner */}
      {showInstallBanner && (
          <div className="bg-indigo-600 text-white text-[10px] font-bold uppercase tracking-widest text-center py-2 px-4 relative flex justify-between items-center z-[60]">
              <span>Install Protocol detected. Add to Home Screen for optimal performance.</span>
              <button onClick={() => setShowInstallBanner(false)} className="opacity-50 hover:opacity-100">✕</button>
          </div>
      )}

      {/* Navbar with Optical Glassmorphism */}
      <nav className="sticky top-0 z-50 bg-black/80 backdrop-blur-xl border-b border-white/5 shadow-2xl safe-area-inset-top">
        <div className="max-w-5xl mx-auto px-4 py-3 flex justify-between items-center">
            
            {/* Branding with Tagline */}
            <div className="flex items-center gap-3 cursor-pointer group" onClick={() => setView('game')}>
                <div className="transition-transform group-hover:scale-105 duration-300">
                    <Logo size={36} />
                </div>
                <div className="flex flex-col">
                    <span className="font-bold text-lg tracking-wider text-white leading-none">ASCEND <span className="text-slate-500">OS</span></span>
                    <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-widest leading-none mt-1">Cognitive Performance Engine</span>
                </div>
            </div>

            {/* Consistency Streak & Currency (Growth Mindset Center) */}
            <div className="hidden md:flex items-center gap-4">
                 <div className="flex items-center gap-2 bg-white/5 border border-white/10 px-3 py-1.5 rounded-full backdrop-blur-md">
                     <Flame size={14} className={`${rpgStats.streakDays > 0 ? 'text-orange-500 fill-orange-500 animate-pulse' : 'text-slate-600'}`} />
                     <span className="text-xs font-bold text-white tracking-widest">{rpgStats.streakDays} DAY STREAK</span>
                 </div>
            </div>

            {/* Right Actions */}
            <div className="flex gap-3">
               <div className="flex items-center gap-2 bg-black/40 text-yellow-500 px-3 py-1.5 rounded-lg text-xs font-bold border border-white/10 shadow-inner">
                   <Coins size={14} className="fill-yellow-500/20" /> {rpgStats.coins}
               </div>
               <button onClick={() => setView('settings')} className="p-2 bg-white/5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors border border-transparent hover:border-white/10">
                   <Settings size={18} />
               </button>
            </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto p-4 pt-6">
        
        {showSaturdayProtocol && (
            <WeeklyReflection logs={logs} hourlyWage={settings.hourlyWage} onClose={() => setShowSaturdayProtocol(false)} />
        )}

        {/* VIEW: FOCUS MODE */}
        {view === 'focus' && (
            <FocusMode onComplete={handleFocusComplete} onCancel={() => setView('game')} />
        )}

        {/* VIEW: GAME / AVATAR */}
        {view === 'game' && (
             <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
                <Oracle />
                
                <AvatarDisplay stats={rpgStats} avatarUrl={settings.avatarUrl} />
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Protocol Button */}
                    <button 
                        onClick={() => setShowSaturdayProtocol(true)}
                        className="w-full bg-black/40 hover:bg-black/60 backdrop-blur-md p-5 rounded-2xl border border-white/10 flex justify-between items-center group transition-all shadow-lg"
                    >
                        <div className="flex items-center gap-4">
                            <div className="bg-indigo-500/10 p-2 rounded-lg text-indigo-400 border border-indigo-500/20 group-hover:border-indigo-500/50 transition-colors">
                                <Calendar size={20} />
                            </div>
                            <div className="text-left">
                                <div className="font-bold text-white tracking-wide">Weekly Protocol</div>
                                <div className="text-xs text-slate-500 uppercase tracking-widest">System Review</div>
                            </div>
                        </div>
                        <ChevronRight className="text-slate-600 group-hover:text-white transition-colors" />
                    </button>

                     {/* FOCUS MODE CTA */}
                    <button 
                        onClick={() => setView('focus')}
                        className="w-full bg-gradient-to-r from-cyan-950/30 to-blue-950/30 hover:from-cyan-900/40 p-5 rounded-2xl border border-cyan-500/20 flex justify-between items-center group transition-all shadow-lg"
                    >
                        <div className="flex items-center gap-4">
                            <div className="bg-cyan-500/10 p-2 rounded-lg text-cyan-400 border border-cyan-500/20 group-hover:border-cyan-500/50 transition-colors animate-pulse">
                                <BrainCircuit size={20} />
                            </div>
                            <div className="text-left">
                                <div className="font-bold text-white tracking-wide">Focus Protocol</div>
                                <div className="text-xs text-cyan-500/70 uppercase tracking-widest">Deep Work Session</div>
                            </div>
                        </div>
                        <Zap className="text-cyan-600 group-hover:text-cyan-400 transition-colors" />
                    </button>
                </div>

                <BossBattleSection 
                    battles={bossBattles} 
                    stats={rpgStats} 
                    onAddBattle={handleAddBattle} 
                    onCompleteBattle={handleCompleteBattle}
                    onDeleteBattle={handleDeleteBattle}
                />
             </div>
        )}

        {/* VIEW: SHOP */}
        {view === 'shop' && (
            <div className="animate-in fade-in zoom-in-95 duration-300">
                <Shop stats={rpgStats} onPurchase={handlePurchase} onEquip={handleEquip} />
            </div>
        )}

        {/* VIEW: LOG */}
        {view === 'log' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="mb-6 text-center">
                <h1 className="text-2xl font-bold mb-1 text-white tracking-tight">Daily Input</h1>
                <p className="text-slate-500 text-xs uppercase tracking-widest">Feed the Algorithm</p>
            </div>
            <DailyForm onSave={handleSaveLog} hourlyWage={settings.hourlyWage} />
          </div>
        )}

        {/* VIEW: SOCIAL */}
        {view === 'social' && (
            <div className="animate-in fade-in zoom-in-95 duration-300">
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-white tracking-tight">The Network</h1>
                    <p className="text-slate-500 text-xs uppercase tracking-widest">Collaborative Growth</p>
                </div>
                <SocialHub userStats={rpgStats} userName={settings.name} />
            </div>
        )}

        {/* VIEW: ANALYTICS */}
        {view === 'analytics' && (
           <div className="animate-in fade-in zoom-in-95 duration-300">
             <div className="flex justify-between items-end mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-white tracking-tight">Performance Data</h1>
                    <p className="text-slate-500 text-xs uppercase tracking-widest">Metrics & Analysis</p>
                </div>
                <button 
                  onClick={() => setView('coach')}
                  className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-bold border border-white/10 transition-all">
                    <BrainCircuit size={16} /> AI Insight
                </button>
             </div>
             <Analytics logs={logs} hourlyWage={settings.hourlyWage} />
           </div>
        )}

        {/* VIEW: CODE LAB */}
        {view === 'code' && (
            <div className="animate-in fade-in zoom-in-95 duration-300">
                <CodeLab />
            </div>
        )}

        {/* VIEW: COACH */}
        {view === 'coach' && (
            <div className="max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom-4">
                <div className="bg-black/60 backdrop-blur-xl rounded-2xl shadow-2xl overflow-hidden border border-white/10">
                    <div className="p-6 border-b border-white/5 bg-white/5">
                        <h2 className="text-2xl font-bold flex items-center gap-3 text-white">
                            <BrainCircuit size={28} className="text-indigo-400"/> Neural Coach
                        </h2>
                        <p className="text-slate-400 mt-2 text-sm">Pattern recognition processing initiated.</p>
                    </div>
                    <div className="p-8">
                        {!coachFeedback && !loadingCoach && (
                            <div className="text-center py-12">
                                <p className="text-slate-500 mb-6 font-mono text-xs">AWAITING INPUT DATA FOR ANALYSIS</p>
                                <button onClick={handleGetCoaching} className="bg-white text-black px-6 py-3 rounded-lg font-bold shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:scale-105 transition-all">
                                    Run Diagnostics
                                </button>
                            </div>
                        )}
                        
                        {loadingCoach && (
                            <div className="flex flex-col items-center justify-center py-12 text-indigo-400">
                                <Loader2 size={48} className="animate-spin mb-4" />
                                <p className="font-mono text-xs tracking-widest">PROCESSING...</p>
                            </div>
                        )}

                        {coachFeedback && (
                            <div className="prose prose-invert max-w-none">
                                <div className="markdown-content text-slate-300 leading-relaxed whitespace-pre-wrap text-sm font-light">
                                    {coachFeedback}
                                </div>
                                <button onClick={() => setCoachFeedback(null)} className="mt-8 text-xs text-slate-500 hover:text-white uppercase tracking-widest border-b border-transparent hover:border-white transition-all">
                                    Reset Console
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        )}

        {view === 'settings' && (
            <SettingsView 
                settings={settings} 
                onUpdateSettings={setSettings} 
                onBack={() => setView('game')} 
                fullData={{ logs, stats: rpgStats }}
                onImportData={handleImportData}
            />
        )}
      </main>

      {/* Optical Dock Navigation (Fixed Bottom) */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-black/80 backdrop-blur-2xl border border-white/10 rounded-2xl px-2 py-2 flex justify-center items-center gap-1 z-40 shadow-[0_10px_40px_rgba(0,0,0,0.5)] w-auto max-w-[95vw] safe-area-inset-bottom">
        <NavButton view={view} target="game" setView={setView} icon={Gamepad2} label="Hero" />
        <NavButton view={view} target="focus" setView={setView} icon={Zap} label="Focus" />
        <NavButton view={view} target="log" setView={setView} icon={PenTool} label="Log" />
        <NavButton view={view} target="social" setView={setView} icon={Users} label="Guild" />
        <NavButton view={view} target="analytics" setView={setView} icon={LayoutDashboard} label="Data" />
        <NavButton view={view} target="shop" setView={setView} icon={ShoppingBag} label="Shop" />
      </div>
    </div>
  );
};

// Helper Components with Optical Styles
const NavButton = ({ view, target, setView, icon: Icon, label }: any) => (
    <button 
        onClick={() => setView(target)} 
        className={`flex flex-col items-center justify-center w-12 h-12 rounded-xl transition-all duration-300 relative group ${view === target ? 'bg-white/10 text-white' : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'}`}
    >
        <Icon size={20} className={view === target ? 'drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]' : ''} />
        {view === target && <div className="absolute -bottom-1 w-1 h-1 bg-white rounded-full"></div>}
    </button>
);

export default App;