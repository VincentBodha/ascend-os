
import React, { useState, useEffect, useRef } from 'react';
import { FocusSession } from '../types';
import { Shield, ShieldAlert, Timer, Wind, Play, X, CheckCircle2, Zap } from 'lucide-react';

interface Props {
    onComplete: (session: FocusSession) => void;
    onCancel: () => void;
}

const FocusMode: React.FC<Props> = ({ onComplete, onCancel }) => {
    const [phase, setPhase] = useState<'setup' | 'breath' | 'work' | 'debrief' | 'summary'>('setup');
    const [duration, setDuration] = useState(25);
    const [timeLeft, setTimeLeft] = useState(25 * 60);
    const [integrity, setIntegrity] = useState(100);
    const [flowRating, setFlowRating] = useState(0); // 0 means not set
    const [breathText, setBreathText] = useState("Inhale (4s)");
    
    // Integrity tracking
    const integrityRef = useRef(100);

    // Format time
    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${s < 10 ? '0' : ''}${s}`;
    };

    // Tab Switching Detection (The "Integrity Protocol")
    useEffect(() => {
        if (phase !== 'work') return;

        const handleVisibilityChange = () => {
            if (document.hidden) {
                // User left the app! Penalty!
                const penalty = 5; 
                integrityRef.current = Math.max(0, integrityRef.current - penalty);
                setIntegrity(integrityRef.current);
            }
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);
        return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
    }, [phase]);

    // Timer Logic
    useEffect(() => {
        if (phase !== 'work') return;
        
        const timer = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    clearInterval(timer);
                    setPhase('debrief'); // Go to debrief instead of summary immediately
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [phase]);

    // Breathwork Logic
    const startBreathwork = () => {
        setPhase('breath');
        let step = 0;
        const cycle = () => {
            if (step >= 3) { // 3 cycles
                setPhase('work'); 
                return;
            }
            
            setBreathText("Inhale (4s)");
            setTimeout(() => {
                setBreathText("Hold (7s)");
                setTimeout(() => {
                    setBreathText("Exhale (8s)");
                    setTimeout(() => {
                        step++;
                        cycle();
                    }, 8000);
                }, 7000);
            }, 4000);
        };
        cycle();
    };

    const handleFinish = () => {
        onComplete({
            duration: duration,
            completed: true,
            integrity: integrity,
            flowRating: flowRating,
            timestamp: new Date().toISOString()
        });
    };

    if (phase === 'setup') {
        return (
            <div className="bg-black/80 backdrop-blur-xl p-8 rounded-3xl border border-white/10 text-center animate-in zoom-in-95 max-w-md mx-auto">
                <Timer size={48} className="mx-auto mb-4 text-cyan-400" />
                <h2 className="text-2xl font-bold text-white mb-2 tracking-tight">Focus Protocol</h2>
                <p className="text-slate-400 text-sm mb-8">
                    Initiate a deep work session. <br/>
                    <span className="text-red-400 font-bold">Warning:</span> Leaving this app will damage Session Integrity.
                </p>
                
                <div className="flex justify-center gap-4 mb-8">
                    {[15, 25, 45, 60].map(m => (
                        <button 
                            key={m}
                            onClick={() => { setDuration(m); setTimeLeft(m * 60); }}
                            className={`p-3 rounded-xl border font-mono font-bold transition-all ${duration === m ? 'bg-cyan-500/20 border-cyan-500 text-cyan-400' : 'bg-white/5 border-white/5 text-slate-500 hover:text-white'}`}
                        >
                            {m}m
                        </button>
                    ))}
                </div>

                <div className="flex gap-4">
                    <button onClick={onCancel} className="flex-1 py-4 rounded-xl font-bold text-slate-500 hover:bg-white/5 uppercase tracking-widest text-xs">Cancel</button>
                    <button onClick={startBreathwork} className="flex-1 py-4 bg-white text-black rounded-xl font-bold uppercase tracking-widest hover:bg-slate-200 transition-colors shadow-[0_0_20px_rgba(255,255,255,0.3)]">
                        Initialize
                    </button>
                </div>
            </div>
        );
    }

    if (phase === 'breath') {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] text-center animate-in fade-in duration-1000">
                <Wind size={64} className="text-indigo-400 animate-pulse mb-8" />
                <h2 className="text-3xl font-light text-white mb-4">{breathText}</h2>
                <p className="text-indigo-300 text-xs uppercase tracking-widest">Neural Priming Sequence</p>
            </div>
        );
    }

    if (phase === 'work') {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] text-center relative overflow-hidden bg-black/40 rounded-3xl border border-white/5">
                {/* Integrity Shield */}
                <div className="absolute top-6 right-6 flex items-center gap-2 bg-black/40 px-3 py-1.5 rounded-full border border-white/10 backdrop-blur-md">
                     {integrity === 100 ? <Shield size={14} className="text-green-400"/> : <ShieldAlert size={14} className="text-red-500"/>}
                     <span className={`text-xs font-mono font-bold ${integrity < 100 ? 'text-red-500' : 'text-green-400'}`}>{integrity}%</span>
                </div>

                <div className="text-[8rem] font-black text-white leading-none tracking-tighter tabular-nums drop-shadow-[0_0_30px_rgba(255,255,255,0.1)]">
                    {formatTime(timeLeft)}
                </div>
                <div className="text-slate-500 text-sm uppercase tracking-[0.3em] mt-4 animate-pulse">Deep Work Active</div>
                
                <button onClick={() => setPhase('debrief')} className="mt-12 text-slate-600 hover:text-red-400 text-xs font-bold uppercase tracking-widest transition-colors">
                    Abort Protocol
                </button>
            </div>
        );
    }

    if (phase === 'debrief') {
        return (
             <div className="bg-black/80 backdrop-blur-xl p-8 rounded-3xl border border-white/10 text-center animate-in zoom-in-95 max-w-md mx-auto">
                <Zap size={48} className="mx-auto mb-4 text-yellow-400" />
                <h2 className="text-2xl font-bold text-white mb-2 tracking-tight">Metacognition Check</h2>
                <p className="text-slate-400 text-sm mb-6">
                    Rate the <strong>quality</strong> of your focus (Flow State). <br/>
                    <span className="text-xs text-slate-500">Honesty is required for data accuracy.</span>
                </p>

                <div className="flex justify-between gap-2 mb-8">
                    {[1, 2, 3, 4, 5].map((rating) => (
                        <button
                            key={rating}
                            onClick={() => setFlowRating(rating)}
                            className={`w-12 h-12 rounded-xl border flex items-center justify-center font-bold text-lg transition-all ${
                                flowRating === rating 
                                ? 'bg-yellow-500 text-black border-yellow-500 scale-110 shadow-[0_0_15px_rgba(234,179,8,0.5)]' 
                                : 'bg-white/5 border-white/10 text-slate-500 hover:text-white hover:bg-white/10'
                            }`}
                        >
                            {rating}
                        </button>
                    ))}
                </div>
                
                <div className="flex justify-between text-[10px] uppercase font-bold text-slate-500 mb-8 px-2">
                    <span>Distracted</span>
                    <span>Zone</span>
                    <span>Hyper-Flow</span>
                </div>

                <button 
                    onClick={() => setPhase('summary')} 
                    disabled={flowRating === 0}
                    className={`w-full py-4 rounded-xl font-bold uppercase tracking-widest transition-colors ${flowRating > 0 ? 'bg-white text-black hover:bg-slate-200' : 'bg-white/5 text-slate-600 cursor-not-allowed'}`}
                >
                    Submit Analysis
                </button>
             </div>
        )
    }

    return (
        <div className="bg-black/80 backdrop-blur-xl p-8 rounded-3xl border border-white/10 text-center animate-in zoom-in-95 max-w-md mx-auto">
            <CheckCircle2 size={48} className="mx-auto mb-4 text-emerald-400" />
            <h2 className="text-2xl font-bold text-white mb-2 tracking-tight">Session Complete</h2>
            <div className="grid grid-cols-2 gap-4 my-8">
                <div className="bg-white/5 p-4 rounded-xl">
                    <div className="text-[10px] uppercase text-slate-500 font-bold tracking-widest">Duration</div>
                    <div className="text-xl font-bold text-white">{duration}m</div>
                </div>
                <div className="bg-white/5 p-4 rounded-xl">
                    <div className="text-[10px] uppercase text-slate-500 font-bold tracking-widest">Flow Rating</div>
                    <div className="text-xl font-bold text-yellow-400">{flowRating}/5</div>
                </div>
            </div>
            <button onClick={handleFinish} className="w-full py-4 bg-white text-black rounded-xl font-bold uppercase tracking-widest hover:bg-slate-200 transition-colors">
                Claim Experience
            </button>
        </div>
    );
};

export default FocusMode;
