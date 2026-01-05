
import React, { useState } from 'react';
import { Plus, Clock, Zap, Loader2, Trash2 } from 'lucide-react';
import { UserProfile, CustomExercise } from '../types';
import { getCustomActivityKcal } from '../services/geminiService';

interface Props {
  userProfile: UserProfile;
  customExercises: CustomExercise[];
  onAdd: (ex: CustomExercise) => void;
  onRemove: (id: string) => void;
}

export const CustomActivityRow: React.FC<Props> = ({ userProfile, customExercises, onAdd, onRemove }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [name, setName] = useState('');
  const [duration, setDuration] = useState('30');

  const handleCalculate = async () => {
    if (!name.trim() || isLoading) return;
    
    setIsLoading(true);
    const kcal = await getCustomActivityKcal(name, Number(duration), userProfile);
    
    const newEx: CustomExercise = {
      id: Date.now().toString(),
      name: name,
      duration: Number(duration),
      kcal: kcal
    };

    onAdd(newEx);
    setName('');
    setIsAdding(false);
    setIsLoading(false);
  };

  return (
    <div className="mt-2 border-t border-line/30 pt-2">
      {/* Existing Custom Exercises */}
      {customExercises.map(ex => (
        <div key={ex.id} className="flex items-center justify-between p-3 bg-accent/5 border-b border-line/20 last:border-0 group">
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 rounded bg-accent/20 flex items-center justify-center text-accent">
              <Zap size={14} fill="currentColor" />
            </div>
            <div>
              <p className="text-sm font-bold text-ink">{ex.name}</p>
              <p className="text-[10px] text-muted font-mono">{ex.duration} min • ~{ex.kcal} kcal estimado pela IA</p>
            </div>
          </div>
          <button 
            onClick={() => onRemove(ex.id)}
            className="p-2 text-muted hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
          >
            <Trash2 size={14} />
          </button>
        </div>
      ))}

      {/* Add New Trigger */}
      {!isAdding ? (
        <button 
          onClick={() => setIsAdding(true)}
          className="w-full flex items-center justify-center gap-2 p-4 text-xs font-bold text-muted hover:text-accent hover:bg-accent/5 transition-all border-dashed border-2 border-transparent hover:border-accent/20 rounded-xl mt-2"
        >
          <Plus size={16} />
          ADICIONAR ATIVIDADE EXTRA (IA)
        </button>
      ) : (
        <div className="p-4 bg-background/50 rounded-xl border border-accent/20 space-y-3 animate-in fade-in zoom-in-95 duration-200">
          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-bold text-accent uppercase">Qual foi o exercício?</label>
            <input 
              autoFocus
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Ex: Futebol, Natação, Faxina pesada..."
              className="bg-card border border-line rounded-lg px-3 py-2 text-sm text-ink focus:border-accent outline-none"
            />
          </div>
          <div className="flex gap-3">
             <div className="flex-1">
                <label className="text-[10px] font-bold text-muted uppercase">Duração (min)</label>
                <div className="relative mt-1">
                  <Clock className="absolute left-3 top-2.5 text-muted" size={14} />
                  <input 
                    type="number"
                    value={duration}
                    onChange={e => setDuration(e.target.value)}
                    className="w-full bg-card border border-line rounded-lg pl-9 pr-3 py-2 text-sm text-ink outline-none focus:border-accent"
                  />
                </div>
             </div>
             <div className="flex items-end gap-2">
                <button 
                  onClick={() => setIsAdding(false)}
                  className="px-4 py-2 text-xs font-bold text-muted hover:text-ink transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  onClick={handleCalculate}
                  disabled={!name.trim() || isLoading}
                  className="flex items-center gap-2 bg-accent text-white px-4 py-2 rounded-lg text-xs font-black shadow-lg shadow-accent/20 disabled:opacity-50"
                >
                  {isLoading ? <Loader2 size={14} className="animate-spin" /> : <Zap size={14} />}
                  CALCULAR COM IA
                </button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};
