
import React, { useState, useRef } from 'react';
import { UserSettings } from '../types';
import { ChevronRight, User, Clock, Target, CheckCircle2, Globe, Camera, Upload } from 'lucide-react';
import Logo from './Logo';

interface Props {
  onComplete: (settings: Partial<UserSettings>) => void;
}

const Onboarding: React.FC<Props> = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [data, setData] = useState({
    name: '',
    avatarUrl: '',
    authProvider: 'local' as 'local' | 'google',
    hourlyWage: 12.50,
    weeklyGoalDescription: ''
  });
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const nextStep = () => {
    if (step < 4) setStep(step + 1);
    else onComplete(data);
  };

  const simulateGoogleLogin = () => {
      setData({
          ...data,
          name: "Pilot One",
          avatarUrl: "https://lh3.googleusercontent.com/a/default-user=s96-c",
          authProvider: 'google'
      });
      setTimeout(() => setStep(2), 600);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      if (file.size > 1024 * 1024) {
          alert("Image too large. Please use an image under 1MB.");
          return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
          setData(prev => ({ ...prev, avatarUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
  };

  const inputClass = "w-full bg-white/5 border border-white/10 p-4 rounded-xl text-white text-lg outline-none focus:border-indigo-500/50 transition-colors mt-4 placeholder:text-slate-600";

  return (
    <div className="fixed inset-0 z-[100] bg-black flex items-center justify-center p-6 animate-in fade-in duration-500 overflow-y-auto">
      <div className="max-w-md w-full my-auto">
        {/* Logo Header */}
        <div className="text-center mb-8 flex flex-col items-center">
            <Logo size={64} className="mb-4" />
            <h2 className="text-xs font-bold text-slate-500 uppercase tracking-[0.3em]">System Initialization</h2>
        </div>

        {/* Progress Bar */}
        <div className="flex gap-2 mb-8">
            {[1,2,3,4].map(s => (
                <div key={s} className={`h-1 flex-1 rounded-full transition-all duration-500 ${s <= step ? 'bg-indigo-500' : 'bg-white/10'}`}></div>
            ))}
        </div>

        <div className="min-h-[300px] flex flex-col justify-center">
            {step === 1 && (
                <div className="animate-in slide-in-from-right-8 duration-500">
                    <User size={48} className="text-indigo-500 mb-6" />
                    <h1 className="text-3xl font-black text-white mb-2 tracking-tight">Identify Yourself</h1>
                    <p className="text-slate-400 mb-6">Initialize your profile. How should the network identify you?</p>
                    
                    {/* AVATAR UPLOAD */}
                    <div className="flex items-center gap-4 mb-6 p-4 bg-white/5 rounded-2xl border border-white/5">
                        <div onClick={() => fileInputRef.current?.click()} className="w-16 h-16 rounded-full bg-black/40 border-2 border-dashed border-slate-600 flex items-center justify-center cursor-pointer hover:border-white transition-colors overflow-hidden relative group">
                            {data.avatarUrl ? (
                                <img src={data.avatarUrl} className="w-full h-full object-cover" />
                            ) : (
                                <Camera size={20} className="text-slate-500 group-hover:text-white" />
                            )}
                        </div>
                        <div className="flex-1">
                            <div onClick={() => fileInputRef.current?.click()} className="text-xs font-bold text-indigo-400 uppercase tracking-widest cursor-pointer hover:text-white">
                                {data.avatarUrl ? "Change Photo" : "Upload Photo"}
                            </div>
                            <div className="text-[10px] text-slate-500 mt-1">Tap circle to scan image (Max 1MB)</div>
                            <input 
                                type="file" 
                                ref={fileInputRef} 
                                onChange={handlePhotoUpload} 
                                className="hidden" 
                                accept="image/*" 
                            />
                        </div>
                    </div>

                    <button 
                        onClick={simulateGoogleLogin}
                        className="w-full bg-white text-black py-4 rounded-xl font-bold flex items-center justify-center gap-3 hover:bg-slate-200 transition-all mb-6"
                    >
                        <svg className="w-5 h-5" viewBox="0 0 24 24">
                            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                            <path d="M5.84 14.11c-.22-.66-.35-1.36-.35-2.11s.13-1.45.35-2.11V7.05H2.18C.79 9.81 0 12 0 12s.79 4.19 2.18 6.95l3.66-2.84z" fill="#FBBC05"/>
                            <path d="M12 4.63c1.61 0 3.06.56 4.21 1.64l3.16-3.16C17.45 1.18 14.97 0 12 0 7.7 0 3.99 2.47 2.18 7.05l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                        </svg>
                        Continue with Google
                    </button>

                    <div className="flex items-center gap-4 mb-6">
                        <div className="h-px bg-white/10 flex-1"></div>
                        <span className="text-[10px] text-slate-500 uppercase tracking-widest">Or Manual Entry</span>
                        <div className="h-px bg-white/10 flex-1"></div>
                    </div>

                    <input 
                        type="text" 
                        placeholder="Enter Agent Name..." 
                        value={data.name} 
                        onChange={e => setData({...data, name: e.target.value})}
                        className={inputClass}
                        autoFocus
                    />
                </div>
            )}

            {step === 2 && (
                <div className="animate-in slide-in-from-right-8 duration-500">
                    <Clock size={48} className="text-indigo-500 mb-6" />
                    <h1 className="text-3xl font-black text-white mb-2 tracking-tight">Time Valuation</h1>
                    <p className="text-slate-400">What is one hour of your time worth? This algorithm calculates your 'Opportunity Cost' when distracted.</p>
                    <div className="relative">
                        <span className="absolute left-4 top-[34px] text-slate-500">€</span>
                        <input 
                            type="number" 
                            value={data.hourlyWage} 
                            onChange={e => setData({...data, hourlyWage: parseFloat(e.target.value)})}
                            className={`${inputClass} pl-10`}
                            autoFocus
                        />
                    </div>
                </div>
            )}

            {step === 3 && (
                <div className="animate-in slide-in-from-right-8 duration-500">
                    <Target size={48} className="text-indigo-500 mb-6" />
                    <h1 className="text-3xl font-black text-white mb-2 tracking-tight">Prime Directive</h1>
                    <p className="text-slate-400">What is your main objective for using ASCEND OS?</p>
                    <textarea 
                        placeholder="e.g. Improve focus, Get better grades, Sleep better..." 
                        value={data.weeklyGoalDescription} 
                        onChange={e => setData({...data, weeklyGoalDescription: e.target.value})}
                        className={inputClass}
                        rows={3}
                        autoFocus
                    />
                </div>
            )}

             {step === 4 && (
                <div className="animate-in slide-in-from-right-8 duration-500 text-center">
                    <CheckCircle2 size={64} className="text-emerald-500 mb-6 mx-auto" />
                    <h1 className="text-3xl font-black text-white mb-2 tracking-tight">Initialization Complete</h1>
                    <p className="text-slate-400 mb-8">System is ready. Welcome to ASCEND OS.</p>
                    
                    <div className="flex justify-center mb-6">
                         <div className="w-24 h-24 rounded-2xl overflow-hidden border-2 border-indigo-500 shadow-[0_0_30px_rgba(99,102,241,0.3)]">
                             {data.avatarUrl ? <img src={data.avatarUrl} className="w-full h-full object-cover"/> : <div className="w-full h-full bg-slate-800 flex items-center justify-center text-2xl">👤</div>}
                         </div>
                    </div>

                    {data.authProvider === 'google' && (
                         <div className="bg-white/5 p-4 rounded-xl border border-white/10 text-xs text-slate-300 mb-4 inline-flex items-center gap-2">
                             <Globe size={12}/> Account linked via Neural Cloud
                         </div>
                    )}
                </div>
            )}
        </div>

        <button 
            onClick={nextStep}
            disabled={step === 1 && !data.name}
            className="w-full mt-8 bg-white text-black py-4 rounded-xl font-bold uppercase tracking-widest hover:bg-slate-200 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
            {step === 4 ? 'Enter System' : 'Next Step'} <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
};

export default Onboarding;
