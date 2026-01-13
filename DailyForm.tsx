
import React, { useState, useEffect } from 'react';
import { DailyLog } from '../types';
import { Save, Moon, Sun, Brain, Smartphone, Heart, Activity, Users, Crown, Leaf, Book, Church, Mic, Clock } from 'lucide-react';

interface Props {
  onSave: (log: DailyLog) => void;
  hourlyWage: number;
}

const DailyForm: React.FC<Props> = ({ onSave, hourlyWage }) => {
  const [formData, setFormData] = useState<Partial<DailyLog>>({
    date: new Date().toISOString().split('T')[0],
    bedTime: '23:00',
    wakeTime: '07:00',
    sleepHours: 8,
    bedTimeBefore2300: false,
    wakeUpOnTime: true,
    healthyBreakfast: true,
    healthyMeals: true,
    junkFoodIntake: 'moderate',
    mindfulnessMinutes: 0,
    mindfulnessTypes: [],
    sportMinutes: 0,
    schoolAttendance: true,
    studyHours: 0,
    paidWorkHours: 0,
    socialFamilyFriendsMinutes: 0,
    groupStudyMinutes: 0,
    helpingOthersMinutes: 0,
    goodDeed: '',
    ecoAction: false,
    socialMediaMinutes: 0,
    socialMediaTrigger: '',
    satisfactionScore: 5,
    energyLevel: 5,
    gratitudeNote: ''
  });

  // Calculate Sleep Duration & Bedtime Logic automatically
  useEffect(() => {
      if (formData.bedTime && formData.wakeTime) {
          const [bH, bM] = formData.bedTime.split(':').map(Number);
          const [wH, wM] = formData.wakeTime.split(':').map(Number);
          
          let bedMins = bH * 60 + bM;
          let wakeMins = wH * 60 + wM;
          
          // If wake time is "smaller" than bed time, assume next day (e.g. Bed 23:00, Wake 07:00)
          if (wakeMins < bedMins) {
              wakeMins += 24 * 60;
          }
          
          const diffMins = wakeMins - bedMins;
          const duration = Number((diffMins / 60).toFixed(1));

          // Determine if "Before 23:00"
          // Criteria: If Hour is < 23 AND Hour > 16 (so we don't count 1AM as "early")
          // OR if it's earlier than that? Let's stick to the 23:00 limit.
          // 22:59 is OK. 23:00 is OK. 23:01 is LATE. 00:00 is LATE.
          // We treat 00:00-04:00 as "Late Night".
          const isEarly = (bH < 23 && bH > 16); 

          setFormData(prev => ({
              ...prev,
              sleepHours: duration,
              bedTimeBefore2300: isEarly
          }));
      }
  }, [formData.bedTime, formData.wakeTime]);

  const handleChange = (field: keyof DailyLog, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const toggleMindfulnessType = (type: string) => {
      const current = formData.mindfulnessTypes || [];
      if (current.includes(type)) {
          handleChange('mindfulnessTypes', current.filter(t => t !== type));
      } else {
          handleChange('mindfulnessTypes', [...current, type]);
      }
  };

  const calculateLostWages = () => {
    const hours = (formData.socialMediaMinutes || 0) / 60;
    return (hours * hourlyWage).toFixed(2);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.date) {
      onSave({ ...formData, id: Date.now().toString() } as DailyLog);
    }
  };

  // Optical Glass Input Style (Mobile Optimized with min-height)
  const inputClass = "w-full p-4 bg-black/40 border border-white/5 rounded-xl text-white focus:border-white/20 focus:bg-black/60 outline-none transition-all placeholder:text-slate-700 text-base";
  const labelClass = "block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2";

  return (
    <form onSubmit={handleSubmit} className="bg-black/40 backdrop-blur-xl p-6 md:p-8 rounded-3xl shadow-2xl border border-white/5 max-w-3xl mx-auto space-y-10 animate-in slide-in-from-bottom-4 duration-500 pb-24">
      
      {/* Section 1: Biological Baseline */}
      <section className="space-y-6">
        <h3 className="text-sm font-bold text-white flex items-center gap-3 border-b border-white/5 pb-3 uppercase tracking-widest">
          <Activity size={16} className="text-emerald-400" /> Bio-Metrics
        </h3>
        
        {/* SLEEP TRACKING REDESIGN */}
        <div className="bg-indigo-950/20 p-5 rounded-2xl border border-indigo-500/10">
            <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                    <label className={labelClass}>Bed Time</label>
                    <input 
                        type="time" 
                        value={formData.bedTime} 
                        onChange={(e) => handleChange('bedTime', e.target.value)} 
                        className={inputClass} 
                    />
                </div>
                <div>
                    <label className={labelClass}>Wake Up</label>
                    <input 
                        type="time" 
                        value={formData.wakeTime} 
                        onChange={(e) => handleChange('wakeTime', e.target.value)} 
                        className={inputClass} 
                    />
                </div>
            </div>
            
            {/* Calculated Feedback */}
            <div className="flex items-center justify-between bg-black/40 p-4 rounded-xl border border-white/5">
                 <div className="flex items-center gap-3">
                     <Clock size={18} className="text-indigo-400"/>
                     <div>
                         <div className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Total Sleep</div>
                         <div className="text-xl font-mono text-white font-bold">{formData.sleepHours} hrs</div>
                     </div>
                 </div>
                 
                 {/* Status Pill */}
                 <div className={`px-3 py-1 rounded-lg border text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 ${formData.bedTimeBefore2300 ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' : 'bg-red-500/10 text-red-400 border-red-500/30'}`}>
                     {formData.bedTimeBefore2300 ? (
                         <><Moon size={12} /> Optimal Cycle</>
                     ) : (
                         <><Activity size={12} /> Late Night</>
                     )}
                 </div>
            </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="flex flex-col gap-3">
             <label className={`flex items-center gap-3 p-4 rounded-xl cursor-pointer border transition-all ${formData.wakeUpOnTime ? 'bg-orange-500/10 border-orange-500/40 text-orange-200' : 'bg-white/5 border-white/5 text-slate-500 hover:bg-white/10'}`}>
                <input type="checkbox" checked={formData.wakeUpOnTime} onChange={(e) => handleChange('wakeUpOnTime', e.target.checked)} className="hidden" />
                <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${formData.wakeUpOnTime ? 'bg-orange-400 border-orange-400' : 'border-slate-500'}`}>
                     {formData.wakeUpOnTime && <Sun size={12} className="text-black" />}
                </div>
                <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">Early Rise Protocol</span>
             </label>
          </div>

          <div className="space-y-3">
             <label className={labelClass}>Fuel Quality</label>
             <div className="flex gap-2">
                <button type="button" onClick={() => handleChange('junkFoodIntake', 'none')} className={`flex-1 py-4 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all border ${formData.junkFoodIntake === 'none' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/40' : 'bg-white/5 text-slate-500 border-white/5 hover:bg-white/10'}`}>Clean</button>
                <button type="button" onClick={() => handleChange('junkFoodIntake', 'moderate')} className={`flex-1 py-4 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all border ${formData.junkFoodIntake === 'moderate' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/40' : 'bg-white/5 text-slate-500 border-white/5 hover:bg-white/10'}`}>Mixed</button>
                <button type="button" onClick={() => handleChange('junkFoodIntake', 'high')} className={`flex-1 py-4 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all border ${formData.junkFoodIntake === 'high' ? 'bg-red-500/10 text-red-400 border-red-500/40' : 'bg-white/5 text-slate-500 border-white/5 hover:bg-white/10'}`}>Toxic</button>
             </div>
          </div>
        </div>
        
        {/* Expanded Mindfulness Section */}
        <div className="space-y-3 bg-purple-900/10 p-5 rounded-2xl border border-purple-500/10">
            <label className={`${labelClass} text-purple-300`}>Inner Work / Spiritual Practice</label>
            <div className="grid grid-cols-2 gap-2 mb-4">
                {['Meditation', 'Prayer', 'Journaling', 'Contemplation'].map(type => (
                    <button 
                        key={type}
                        type="button" 
                        onClick={() => toggleMindfulnessType(type)}
                        className={`py-3 rounded-lg text-[10px] font-bold uppercase tracking-widest border transition-all flex items-center justify-center gap-2 ${formData.mindfulnessTypes?.includes(type) ? 'bg-purple-500/20 text-purple-200 border-purple-500/40' : 'bg-white/5 text-slate-500 border-white/5'}`}
                    >
                        {type === 'Meditation' && <Brain size={12}/>}
                        {type === 'Prayer' && <Church size={12}/>}
                        {type === 'Journaling' && <Book size={12}/>}
                        {type === 'Contemplation' && <Mic size={12}/>}
                        {type}
                    </button>
                ))}
            </div>
            <div className="flex items-center gap-4">
                 <input type="number" min="0" placeholder="0" value={formData.mindfulnessMinutes} onChange={(e) => handleChange('mindfulnessMinutes', parseInt(e.target.value))} className={`${inputClass} w-24`} />
                 <span className="text-sm text-slate-400">Minutes total</span>
            </div>
            <p className="text-[9px] text-purple-400/60 mt-1 italic">Tip: Combining practices awards Synergy Credits.</p>
        </div>
      </section>

      {/* Section 2: Allocation */}
      <section className="space-y-6 pt-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-3 border-b border-white/5 pb-3 uppercase tracking-widest">
          <Brain size={16} className="text-cyan-400" /> Focus Allocation
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-3">
            <label className={labelClass}>Deep Work (Hours)</label>
            <input type="number" step="0.5" min="0" value={formData.studyHours} onChange={(e) => handleChange('studyHours', parseFloat(e.target.value))} className={inputClass} />
          </div>

          <div className="space-y-3">
            <label className={labelClass}>Social (Minutes)</label>
            <input type="number" step="15" min="0" value={formData.socialFamilyFriendsMinutes} onChange={(e) => handleChange('socialFamilyFriendsMinutes', parseInt(e.target.value))} className={inputClass} />
          </div>
        </div>

        {/* COOPERATIVE */}
        <div className="bg-indigo-950/20 p-6 rounded-2xl border border-indigo-500/10">
             <h4 className="text-indigo-400 font-bold text-[10px] mb-4 flex items-center gap-2 uppercase tracking-widest"><Crown size={14}/> Squad Ops</h4>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                    <label className={labelClass}>Co-op Study (Min)</label>
                    <input type="number" step="15" min="0" value={formData.groupStudyMinutes} onChange={(e) => handleChange('groupStudyMinutes', parseInt(e.target.value))} className={inputClass} />
                </div>
                <div className="space-y-2">
                    <label className={labelClass}>Mentoring (Min)</label>
                    <input type="number" step="15" min="0" value={formData.helpingOthersMinutes} onChange={(e) => handleChange('helpingOthersMinutes', parseInt(e.target.value))} className={inputClass} />
                </div>
             </div>
        </div>

        {/* IMPACT ZONE (Updated with Examples) */}
        <div className="bg-emerald-950/20 p-6 rounded-2xl border border-emerald-500/10">
             <h4 className="text-emerald-400 font-bold text-[10px] mb-4 flex items-center gap-2 uppercase tracking-widest"><Leaf size={14}/> Karma Protocol</h4>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                    <label className={labelClass}>Good Deed Log</label>
                    <input type="text" value={formData.goodDeed} onChange={(e) => handleChange('goodDeed', e.target.value)} className={inputClass} placeholder="e.g. Helped a stranger, Volunteered..." />
                    <p className="text-[9px] text-emerald-500/50">"Helping without expecting return."</p>
                </div>
                <div className="flex flex-col justify-end">
                     <label className="flex items-center gap-3 p-4 bg-white/5 border border-white/5 rounded-xl cursor-pointer hover:bg-emerald-500/10 hover:border-emerald-500/30 transition-all w-full min-h-[56px]">
                        <input type="checkbox" checked={formData.ecoAction} onChange={(e) => handleChange('ecoAction', e.target.checked)} className="hidden" />
                        <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${formData.ecoAction ? 'bg-emerald-400 border-emerald-400' : 'border-slate-500'}`}>
                             {formData.ecoAction && <Leaf size={12} className="text-black"/>}
                        </div>
                        <span className="flex items-center gap-2 text-xs font-bold text-white uppercase tracking-wider">Eco Action Logged</span>
                     </label>
                     <p className="text-[9px] text-emerald-500/50 mt-2 px-1">e.g. Vegetarian meal, Biking, Recycling.</p>
                </div>
             </div>
        </div>

        <div className="bg-red-950/10 p-6 rounded-2xl border border-red-500/10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-3">
              <label className={`${labelClass} text-red-400`}>Digital Interference (Min)</label>
              <input type="number" min="0" value={formData.socialMediaMinutes} onChange={(e) => handleChange('socialMediaMinutes', parseInt(e.target.value))} className={inputClass} />
            </div>
            <div className="flex flex-col justify-center items-center bg-black/40 p-6 rounded-2xl border border-white/5 relative overflow-hidden group">
              <span className="text-[10px] text-red-500 uppercase tracking-widest font-bold mb-1">Opportunity Cost</span>
              <div className="text-3xl font-light text-white flex items-center gap-1">
                 <span className="text-red-500 font-bold">€</span> {calculateLostWages()}
              </div>
            </div>
          </div>
          <div className="mt-6">
            <label className={labelClass}>Root Cause Analysis</label>
            <input type="text" placeholder="What triggered the distraction?" value={formData.socialMediaTrigger} onChange={(e) => handleChange('socialMediaTrigger', e.target.value)} className={inputClass} />
          </div>
        </div>
      </section>

      {/* Section 3: Review */}
      <section className="space-y-6 pt-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-3 border-b border-white/5 pb-3 uppercase tracking-widest">
          <Heart size={16} className="text-purple-400" /> System Status
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-3">
                <label className={labelClass}>Energy Levels</label>
                <div className="flex items-center gap-4 bg-white/5 p-4 rounded-xl border border-white/5">
                     <input type="range" min="1" max="10" value={formData.energyLevel} onChange={(e) => handleChange('energyLevel', parseInt(e.target.value))} className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-orange-400" />
                     <div className="font-bold text-orange-400 text-lg w-8 text-right">{formData.energyLevel}</div>
                </div>
            </div>
            <div className="space-y-3">
                <label className={labelClass}>Satisfaction Index</label>
                <div className="flex items-center gap-4 bg-white/5 p-4 rounded-xl border border-white/5">
                    <input type="range" min="1" max="10" value={formData.satisfactionScore} onChange={(e) => handleChange('satisfactionScore', parseInt(e.target.value))} className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-purple-400" />
                    <div className="font-bold text-purple-400 text-lg w-8 text-right">{formData.satisfactionScore}</div>
                </div>
            </div>
        </div>

        <div className="space-y-3">
            <label className={labelClass}>Victory Log</label>
            <textarea rows={2} value={formData.gratitudeNote} onChange={(e) => handleChange('gratitudeNote', e.target.value)} placeholder="Identify one successful operation today..." className={`${inputClass} resize-none`} />
        </div>
      </section>

      <button type="submit" className="w-full bg-white text-black py-4 rounded-xl font-bold uppercase tracking-widest hover:bg-slate-200 transition-all flex items-center justify-center gap-3 shadow-[0_0_20px_rgba(255,255,255,0.1)] mb-10">
        <Save size={18} /> Commit Data
      </button>
    </form>
  );
};

export default DailyForm;
