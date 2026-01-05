import React, { useState } from 'react';
import { Exercise, UserProfile } from '../types';
import { Check, Flame, Loader2, PlayCircle } from 'lucide-react';
import { getCalorieEstimate } from '../services/geminiService';

interface Props {
  exercise: Exercise;
  isChecked: boolean;
  onToggle: () => void;
  userProfile: UserProfile;
  cachedCalories: number | undefined;
  onCacheCalories: (id: string, kcal: number) => void;
}

export const ExerciseRow: React.FC<Props> = ({ 
  exercise, 
  isChecked, 
  onToggle, 
  userProfile,
  cachedCalories,
  onCacheCalories
}) => {
  const [isFetching, setIsFetching] = useState(false);

  const handleFetchCalories = async (e: React.MouseEvent) => {
    e.stopPropagation(); // Don't toggle checkbox
    if (cachedCalories !== undefined || isFetching) return;

    setIsFetching(true);
    const kcal = await getCalorieEstimate(exercise, userProfile);
    onCacheCalories(exercise.id, kcal);
    setIsFetching(false);
  };

  return (
    <div 
      className={`group flex flex-col sm:flex-row gap-3 p-3 border-b border-line border-dashed last:border-0 transition-colors ${isChecked ? 'bg-accent/5' : 'hover:bg-line/20'}`}
    >
      <div className="flex items-start gap-3 flex-1 cursor-pointer" onClick={onToggle}>
        <div className={`mt-0.5 w-6 h-6 rounded-md border-2 flex items-center justify-center transition-all ${
          isChecked 
            ? 'bg-accent border-accent text-white' 
            : 'border-muted group-hover:border-ink'
        }`}>
          {isChecked && <Check size={14} strokeWidth={3} />}
        </div>
        
        <div className="flex-1">
          <h4 className={`font-medium leading-tight ${isChecked ? 'text-muted line-through' : 'text-ink'}`}>
            {exercise.name}
          </h4>
          <p className="text-sm text-muted mt-1 font-mono">
            {exercise.details}
            {exercise.isLiss && <span className="ml-2 inline-block px-1.5 py-0.5 text-[10px] font-bold bg-green-900/40 text-green-400 rounded">LISS</span>}
          </p>
        </div>
      </div>

      {/* AI Calorie Badge */}
      <div className="flex items-center justify-end pl-9 sm:pl-0">
         {cachedCalories !== undefined ? (
           <div className="flex items-center gap-1.5 text-xs font-semibold text-orange-400 bg-orange-400/10 px-2 py-1 rounded-full border border-orange-400/20">
             <Flame size={12} fill="currentColor" />
             <span>~{cachedCalories} kcal</span>
           </div>
         ) : (
           <button 
            onClick={handleFetchCalories}
            disabled={isFetching}
            className="flex items-center gap-1.5 text-xs text-muted hover:text-accent transition-colors px-2 py-1 rounded-full hover:bg-accent/10"
            title="Calcular calorias com IA"
           >
             {isFetching ? <Loader2 size={12} className="animate-spin" /> : <PlayCircle size={12} />}
             <span>IA Calc</span>
           </button>
         )}
      </div>
    </div>
  );
};