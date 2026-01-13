
import React, { useRef } from 'react';
import { UserSettings, DailyLog, RPGStats } from '../types';
import { Settings, Save, Upload, Download, Trash2, AlertTriangle, Globe, Link as LinkIcon, LogOut, Camera, X, Share2 } from 'lucide-react';

interface Props {
  settings: UserSettings;
  onUpdateSettings: (s: UserSettings) => void;
  onBack: () => void;
  fullData: { logs: DailyLog[], stats: RPGStats };
  onImportData: (data: any) => void;
}

const SettingsView: React.FC<Props> = ({ settings, onUpdateSettings, onBack, fullData, onImportData }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(fullData));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `ascend_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const handleImportClick = () => {
      fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      
      const reader = new FileReader();
      reader.onload = (event) => {
          try {
              const importedData = JSON.parse(event.target?.result as string);
              if (importedData.logs && importedData.stats) {
                  onImportData(importedData);
                  alert("System data restored successfully.");
              } else {
                  alert("Invalid backup file format.");
              }
          } catch (err) {
              alert("Corrupted data file.");
          }
      };
      reader.readAsText(file);
  };

  // --- AVATAR UPLOAD LOGIC ---
  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      // Size Guard: 1MB Limit
      if (file.size > 1024 * 1024) {
          alert("File too large. Max size: 1MB to preserve system memory.");
          return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
          const base64String = reader.result as string;
          onUpdateSettings({
              ...settings,
              avatarUrl: base64String,
              authProvider: 'local' // Switch to local if they upload manually
          });
      };
      reader.readAsDataURL(file);
  };

  const removeAvatar = () => {
      onUpdateSettings({ ...settings, avatarUrl: undefined });
  };

  const handleLinkGoogle = () => {
      // Simulation of linking process
      onUpdateSettings({
          ...settings,
          authProvider: 'google',
          avatarUrl: "https://lh3.googleusercontent.com/a/default-user=s96-c"
      });
      alert("Neural Link established. Account connected.");
  };

  const handleUnlink = () => {
      onUpdateSettings({
          ...settings,
          authProvider: 'local',
          avatarUrl: undefined
      });
  };

  const handleShare = async () => {
      if (navigator.share) {
          try {
              await navigator.share({
                  title: 'ASCEND OS | Beta Access',
                  text: 'I am inviting you to the ASCEND OS Beta Protocol. Level up your cognitive performance.',
                  url: window.location.href
              });
          } catch (error) {
              console.log('Error sharing:', error);
          }
      } else {
          // Fallback for desktop browsers that don't support share
          navigator.clipboard.writeText(window.location.href);
          alert("Uplink URL copied to clipboard.");
      }
  };

  return (
    <div className="max-w-md mx-auto bg-black/80 backdrop-blur-xl p-8 rounded-3xl shadow-2xl border border-white/10 animate-in zoom-in-95 pb-24">
        <h2 className="text-xl font-bold mb-6 text-white flex items-center gap-2"><Settings size={20}/> System Config</h2>
        <div className="space-y-6">
            
            {/* BETA INVITE SECTION */}
            <div className="bg-gradient-to-r from-indigo-900/40 to-cyan-900/40 p-1 rounded-xl">
                <button 
                    onClick={handleShare}
                    className="w-full bg-black/40 hover:bg-black/60 text-white py-3 rounded-lg font-bold text-xs flex items-center justify-center gap-2 transition-all uppercase tracking-widest border border-white/10"
                >
                    <Share2 size={14} className="text-cyan-400" /> Invite Beta Tester
                </button>
            </div>

            {/* User Identity & Avatar */}
            <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Visual Identity</label>
                <div className="flex items-center gap-6">
                    <div className="relative group">
                        <div className="w-20 h-20 rounded-2xl overflow-hidden border border-white/10 bg-black/40 flex items-center justify-center">
                            {settings.avatarUrl ? (
                                <img src={settings.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                            ) : (
                                <div className="text-2xl">👤</div>
                            )}
                        </div>
                        {settings.avatarUrl && (
                            <button 
                                onClick={removeAvatar}
                                className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full shadow-lg hover:scale-110 transition-transform"
                            >
                                <X size={12} />
                            </button>
                        )}
                    </div>
                    
                    <div className="flex-1 space-y-3">
                        <button 
                            onClick={() => avatarInputRef.current?.click()}
                            className="w-full bg-white/5 border border-white/10 hover:bg-white/10 text-white py-2 rounded-lg text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-all"
                        >
                            <Camera size={14} /> Upload Photo
                        </button>
                        <input 
                            type="file" 
                            ref={avatarInputRef} 
                            onChange={handleAvatarUpload} 
                            className="hidden" 
                            accept="image/jpeg, image/png, image/webp" 
                        />
                        <p className="text-[9px] text-slate-500">
                            Max size: 1MB. <br/>Stored locally on device.
                        </p>
                    </div>
                </div>
            </div>

            <div className="bg-white/5 h-px w-full"></div>

            {/* Neural Link */}
            <div className="bg-indigo-950/10 p-4 rounded-xl border border-indigo-500/20">
                <h3 className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                    <Globe size={12}/> Neural Identity Protocol
                </h3>
                
                {settings.authProvider === 'google' ? (
                    <div className="flex items-center justify-between bg-black/40 p-3 rounded-lg border border-white/10">
                        <div className="flex items-center gap-3">
                             <div className="w-8 h-8 rounded-full bg-white overflow-hidden">
                                 {settings.avatarUrl ? <img src={settings.avatarUrl} alt="Profile" /> : <div className="bg-indigo-500 w-full h-full"></div>}
                             </div>
                             <div>
                                 <div className="text-xs font-bold text-white">Google Account Linked</div>
                                 <div className="text-[9px] text-slate-500">Sync Active</div>
                             </div>
                        </div>
                        <button onClick={handleUnlink} className="text-red-400 p-2 hover:bg-white/5 rounded-full" title="Disconnect">
                            <LogOut size={14}/>
                        </button>
                    </div>
                ) : (
                    <div>
                        <p className="text-xs text-slate-400 mb-3">Link your Google account to enable cloud profile synchronization.</p>
                        <button onClick={handleLinkGoogle} className="w-full bg-white text-black py-2 rounded-lg font-bold text-xs flex items-center justify-center gap-2 hover:bg-slate-200 transition-colors">
                           <LinkIcon size={12}/> Link Google Account
                        </button>
                    </div>
                )}
            </div>

            <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">User Codename</label>
                <input type="text" value={settings.name} onChange={e => onUpdateSettings({...settings, name: e.target.value})} className="w-full bg-white/5 border border-white/10 p-3 rounded-xl text-white outline-none focus:border-white/30 transition-colors" />
            </div>
            <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Time Value (Hourly / €)</label>
                <input type="number" value={settings.hourlyWage} onChange={e => onUpdateSettings({...settings, hourlyWage: parseFloat(e.target.value)})} className="w-full bg-white/5 border border-white/10 p-3 rounded-xl text-white outline-none focus:border-white/30 transition-colors" />
            </div>
            <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Primary Objective</label>
                <textarea value={settings.weeklyGoalDescription} onChange={e => onUpdateSettings({...settings, weeklyGoalDescription: e.target.value})} className="w-full bg-white/5 border border-white/10 p-3 rounded-xl text-white outline-none focus:border-white/30 transition-colors" rows={3} />
            </div>

            <div className="border-t border-white/10 pt-6">
                <div className="flex items-center justify-between mb-4">
                        <label className="text-sm font-bold text-white">Daily Protocol Reminder</label>
                        <input type="checkbox" checked={settings.notificationEnabled} onChange={e => onUpdateSettings({...settings, notificationEnabled: e.target.checked})} className="accent-white h-4 w-4" />
                </div>
                {settings.notificationEnabled && (
                    <div>
                        <input type="time" value={settings.notificationTime} onChange={e => onUpdateSettings({...settings, notificationTime: e.target.value})} className="w-full bg-white/5 border border-white/10 p-3 rounded-xl text-white outline-none" />
                    </div>
                )}
            </div>

            <div className="bg-slate-900/40 p-4 rounded-xl border border-white/5">
                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Data Black Box</h3>
                <div className="grid grid-cols-2 gap-3">
                    <button onClick={handleExport} className="flex items-center justify-center gap-2 bg-black/40 border border-white/10 p-3 rounded-lg text-xs font-bold text-slate-300 hover:text-white hover:bg-white/5 transition-colors">
                        <Download size={14}/> Backup
                    </button>
                    <button onClick={handleImportClick} className="flex items-center justify-center gap-2 bg-black/40 border border-white/10 p-3 rounded-lg text-xs font-bold text-slate-300 hover:text-white hover:bg-white/5 transition-colors">
                        <Upload size={14}/> Restore
                    </button>
                    <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept=".json" />
                </div>
                <p className="text-[9px] text-slate-500 mt-2 flex items-center gap-1"><AlertTriangle size={10}/> Beta Protocol: Save your data weekly.</p>
            </div>
            
            <button onClick={onBack} className="w-full bg-white text-black py-4 rounded-xl font-bold mt-2 hover:bg-slate-200 transition-colors">Confirm Changes</button>
        </div>
    </div>
  );
};

export default SettingsView;
