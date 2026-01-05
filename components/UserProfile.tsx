import React, { useState, useRef } from 'react';
import { UserProfile, BioHistoryEntry, BioMood } from '../types';
import { Settings, X, Upload, Trash2, Edit2, Save, Frown, Meh, Smile, Laugh, Loader2, User, Calendar, Activity, Droplets } from 'lucide-react';
import { analyzeBioimpedance } from '../services/geminiService';

interface Props {
  profile: UserProfile;
  onUpdate: (p: UserProfile) => void;
  isOpen: boolean;
  onToggle: () => void;
}

export const UserProfileModal: React.FC<Props> = ({ profile, onUpdate, isOpen, onToggle }) => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<BioHistoryEntry>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    onUpdate({
      ...profile,
      [name]: name === 'gender' || name === 'name' ? value : Number(value),
    });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsAnalyzing(true);
    
    // Find latest entry for comparison
    const sortedHistory = [...profile.history].sort((a, b) => {
       const [da, ma, ya] = a.date.split('/').map(Number);
       const [db, mb, yb] = b.date.split('/').map(Number);
       return new Date(yb, mb-1, db).getTime() - new Date(ya, ma-1, da).getTime();
    });
    const latestEntry = sortedHistory[0];

    // Convert to base64
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
      const base64String = (reader.result as string).split(',')[1];
      
      const result = await analyzeBioimpedance(base64String, file.type, latestEntry);
      
      if (result && result.weight) {
        const newEntry: BioHistoryEntry = {
          id: Date.now().toString(),
          date: result.date || new Date().toLocaleDateString('pt-BR'),
          weight: result.weight,
          bodyFat: result.bodyFat || profile.bodyFat,
          muscleMass: result.muscleMass || undefined,
          visceralFat: result.visceralFat || undefined,
          waterPct: result.waterPct || undefined,
          metabolicAge: result.metabolicAge || undefined,
          mood: (result.mood as BioMood) || 'stagnation',
          tip: result.tip || "Resultado processado."
        };

        const updatedHistory = [newEntry, ...profile.history].sort((a, b) => {
            const [da, ma, ya] = a.date.split('/').map(Number);
            const [db, mb, yb] = b.date.split('/').map(Number);
            return new Date(yb, mb-1, db).getTime() - new Date(ya, ma-1, da).getTime();
        });

        // Update profile
        onUpdate({
          ...profile,
          weight: result.weight,
          bodyFat: result.bodyFat || profile.bodyFat,
          history: updatedHistory
        });
      }
      setIsAnalyzing(false);
    };
  };

  const handleDeleteEntry = (id: string) => {
    if(!confirm("Deletar este exame?")) return;
    const newHistory = profile.history.filter(h => h.id !== id);
    onUpdate({ ...profile, history: newHistory });
  };

  const startEditing = (entry: BioHistoryEntry) => {
    setEditingId(entry.id);
    setEditForm(entry);
  };

  const saveEditing = () => {
    if (!editingId) return;
    const newHistory = profile.history.map(h => h.id === editingId ? { ...h, ...editForm } as BioHistoryEntry : h);
    
    // Re-sort
    newHistory.sort((a, b) => {
        const [da, ma, ya] = a.date.split('/').map(Number);
        const [db, mb, yb] = b.date.split('/').map(Number);
        return new Date(yb, mb-1, db).getTime() - new Date(ya, ma-1, da).getTime();
    });

    onUpdate({ ...profile, history: newHistory });
    setEditingId(null);
  };

  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setEditForm(prev => ({
        ...prev,
        [name]: name === 'date' || name === 'tip' || name === 'mood' ? value : Number(value)
    }));
  };

  const getMoodConfig = (mood: BioMood) => {
    switch (mood) {
      case 'worsening': return { icon: <Frown size={24} />, color: 'text-red-500', bg: 'bg-red-500/10 border-l-red-500' };
      case 'stagnation': return { icon: <Meh size={24} />, color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-l-yellow-400' };
      case 'improving': return { icon: <Smile size={24} />, color: 'text-blue-400', bg: 'bg-blue-500/10 border-l-blue-400' };
      case 'excellent': return { icon: <Laugh size={24} />, color: 'text-green-500', bg: 'bg-green-500/10 border-l-green-500' };
      default: return { icon: <Meh size={24} />, color: 'text-muted', bg: 'bg-gray-500/10 border-l-gray-500' };
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div className="bg-card border border-line rounded-2xl w-full max-w-2xl p-6 relative shadow-2xl my-8">
        <button 
          onClick={onToggle}
          className="absolute top-4 right-4 text-muted hover:text-ink transition-colors"
        >
          <X size={24} />
        </button>
        
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-accent/10 rounded-full text-accent">
            <Settings size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-ink">Bioimpedância & Histórico</h2>
            <p className="text-xs text-muted">Acompanhamento de evolução e análise</p>
          </div>
        </div>

        {/* User Info Form */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 pb-6 border-b border-line">
           <div className="md:col-span-3 mb-2">
              <label className="text-xs font-semibold text-muted uppercase">Nome</label>
              <input type="text" name="name" value={profile.name} onChange={handleChange} className="w-full bg-background border border-line rounded p-2 text-ink mt-1" />
           </div>
           <div>
              <label className="text-xs font-semibold text-muted uppercase">Peso (kg)</label>
              <input type="number" name="weight" value={profile.weight} onChange={handleChange} className="w-full bg-background border border-line rounded p-2 text-ink mt-1" />
           </div>
           <div>
              <label className="text-xs font-semibold text-muted uppercase">Gordura (%)</label>
              <input type="number" name="bodyFat" value={profile.bodyFat} onChange={handleChange} className="w-full bg-background border border-line rounded p-2 text-ink mt-1" />
           </div>
           <div>
              <label className="text-xs font-semibold text-muted uppercase">Altura (cm)</label>
              <input type="number" name="height" value={profile.height} onChange={handleChange} className="w-full bg-background border border-line rounded p-2 text-ink mt-1" />
           </div>
        </div>

        {/* Upload */}
        <div className="mb-8">
             <div 
               onClick={() => !isAnalyzing && fileInputRef.current?.click()}
               className={`border-2 border-dashed border-line rounded-xl p-4 flex items-center justify-center gap-4 cursor-pointer transition-all hover:border-accent hover:bg-accent/5 ${isAnalyzing ? 'opacity-50' : ''}`}
             >
               <input 
                 type="file" 
                 ref={fileInputRef} 
                 className="hidden" 
                 accept="image/*,application/pdf"
                 onChange={handleFileUpload}
                 disabled={isAnalyzing}
               />
               
               {isAnalyzing ? (
                 <div className="flex items-center gap-3">
                   <Loader2 size={24} className="text-accent animate-spin" />
                   <span className="text-sm font-medium text-ink">Analisando documento...</span>
                 </div>
               ) : (
                 <div className="flex items-center gap-3">
                   <Upload size={24} className="text-accent" />
                   <div className="text-left">
                     <p className="text-sm font-bold text-ink">Adicionar Nova Bioimpedância</p>
                     <p className="text-xs text-muted">Extração automática de dados via PDF/Foto</p>
                   </div>
                 </div>
               )}
             </div>
        </div>

        {/* History List */}
        <div>
          <h3 className="font-semibold text-ink text-sm mb-4 flex items-center gap-2">
            <Activity size={16} /> Histórico de Evolução
          </h3>
          
          {profile.history.length === 0 ? (
            <div className="text-center py-8 text-muted text-sm bg-background/50 rounded-xl border border-line border-dashed">
              <Upload size={32} className="mx-auto mb-3 opacity-30" />
              Nenhum exame registrado.
            </div>
          ) : (
            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 scrollbar-thin">
              {profile.history.map((entry) => {
                const config = getMoodConfig(entry.mood);
                const isEditing = editingId === entry.id;

                return (
                  <div key={entry.id} className={`relative bg-card border border-line rounded-lg shadow-sm border-l-4 ${config.bg.split(' ')[1]}`}>
                    {isEditing ? (
                       // EDIT MODE
                       <div className="p-4 space-y-3">
                          <div className="flex justify-between items-center mb-2">
                             <h4 className="font-bold text-ink text-sm">Editando Registro</h4>
                             <button onClick={saveEditing} className="p-2 bg-accent text-white rounded hover:bg-accent-dark"><Save size={16}/></button>
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                             <div>
                               <label className="text-[10px] uppercase text-muted">Data</label>
                               <input name="date" value={editForm.date} onChange={handleEditChange} className="w-full bg-background border border-line rounded p-1 text-sm text-ink"/>
                             </div>
                             <div>
                               <label className="text-[10px] uppercase text-muted">Peso</label>
                               <input type="number" name="weight" value={editForm.weight} onChange={handleEditChange} className="w-full bg-background border border-line rounded p-1 text-sm text-ink"/>
                             </div>
                             <div>
                               <label className="text-[10px] uppercase text-muted">Gordura %</label>
                               <input type="number" name="bodyFat" value={editForm.bodyFat} onChange={handleEditChange} className="w-full bg-background border border-line rounded p-1 text-sm text-ink"/>
                             </div>
                             <div>
                               <label className="text-[10px] uppercase text-muted">Músculo kg</label>
                               <input type="number" name="muscleMass" value={editForm.muscleMass} onChange={handleEditChange} className="w-full bg-background border border-line rounded p-1 text-sm text-ink"/>
                             </div>
                             <div className="col-span-2">
                               <label className="text-[10px] uppercase text-muted">Dica do Coach</label>
                               <input name="tip" value={editForm.tip} onChange={handleEditChange} className="w-full bg-background border border-line rounded p-1 text-sm text-ink"/>
                             </div>
                          </div>
                       </div>
                    ) : (
                       // VIEW MODE
                       <div className="p-4">
                         <div className="flex justify-between items-start mb-3">
                           <div className="flex items-center gap-3">
                              <div className={`p-2 rounded-full bg-background border border-line/50 ${config.color}`}>
                                {config.icon}
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                   <Calendar size={12} className="text-muted"/>
                                   <span className="font-bold text-ink text-sm">{entry.date}</span>
                                </div>
                                <p className="text-xs font-semibold italic text-ink/80 mt-1">"{entry.tip}"</p>
                              </div>
                           </div>
                           <div className="flex gap-1">
                              <button onClick={() => startEditing(entry)} className="p-1.5 text-muted hover:text-ink hover:bg-background rounded"><Edit2 size={14} /></button>
                              <button onClick={() => handleDeleteEntry(entry.id)} className="p-1.5 text-muted hover:text-red-400 hover:bg-background rounded"><Trash2 size={14} /></button>
                           </div>
                         </div>

                         {/* Stats Grid */}
                         <div className="grid grid-cols-4 gap-2 bg-background/40 rounded-lg p-3">
                            <div className="text-center">
                              <span className="block text-[10px] text-muted uppercase">Peso</span>
                              <span className="block font-bold text-ink">{entry.weight}<span className="text-[10px] font-normal">kg</span></span>
                            </div>
                            <div className="text-center border-l border-line/50">
                              <span className="block text-[10px] text-muted uppercase">Gord.</span>
                              <span className="block font-bold text-ink">{entry.bodyFat ?? '-'}<span className="text-[10px] font-normal">%</span></span>
                            </div>
                            <div className="text-center border-l border-line/50">
                              <span className="block text-[10px] text-muted uppercase">Músculo</span>
                              <span className="block font-bold text-ink">{entry.muscleMass ?? '-'}<span className="text-[10px] font-normal">kg</span></span>
                            </div>
                            <div className="text-center border-l border-line/50">
                              <span className="block text-[10px] text-muted uppercase">Água</span>
                              <span className="block font-bold text-blue-400">{entry.waterPct ?? '-'}<span className="text-[10px] font-normal">%</span></span>
                            </div>
                         </div>
                         
                         {/* Extra Details Row if available */}
                         {(entry.visceralFat || entry.metabolicAge) && (
                            <div className="flex gap-4 mt-2 px-2 text-xs text-muted">
                               {entry.visceralFat && <span>Gord. Visceral: <strong className="text-ink">{entry.visceralFat}</strong></span>}
                               {entry.metabolicAge && <span>Idade Metab: <strong className="text-ink">{entry.metabolicAge} anos</strong></span>}
                            </div>
                         )}
                       </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};