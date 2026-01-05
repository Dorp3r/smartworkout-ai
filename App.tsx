
import React, { useState, useEffect, useMemo } from 'react';
// Changed Sheep to Dumbbell as Sheep is not exported from lucide-react in this version
import { Settings, RefreshCw, Trophy, Activity, Calendar as CalendarIcon, ChevronLeft, ChevronRight, CheckCircle2, Dumbbell, History, RotateCcw, ArrowLeft } from 'lucide-react';
import { DEFAULT_WORKOUT_PLAN, INITIAL_USER_PROFILE } from './constants';
import { UserProfile, CalorieCache, DayPlan, CustomExercise } from './types';
import { UserProfileModal } from './components/UserProfile.tsx';
import { ExerciseRow } from './components/ExerciseRow.tsx';
import { ChatWidget } from './components/ChatWidget.tsx';
import { CustomActivityRow } from './components/CustomActivityRow.tsx';

const App: React.FC = () => {
  // State: User Profile
  const [profile, setProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('sw_profile');
    if (saved) {
      const parsed = JSON.parse(saved);
      return { 
        ...INITIAL_USER_PROFILE, 
        ...parsed, 
        history: parsed.history || [],
        workoutLogs: parsed.workoutLogs || {}
      };
    }
    return INITIAL_USER_PROFILE;
  });

  // State: AI Calorie Cache
  const [calorieCache, setCalorieCache] = useState<CalorieCache>(() => {
    const saved = localStorage.getItem('sw_calories');
    return saved ? JSON.parse(saved) : {};
  });

  // UI State
  const [isProfileOpen, setProfileOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string>(() => new Date().toISOString().split('T')[0]);

  // Persistence Effects
  useEffect(() => localStorage.setItem('sw_profile', JSON.stringify(profile)), [profile]);
  useEffect(() => localStorage.setItem('sw_calories', JSON.stringify(calorieCache)), [calorieCache]);

  // Active workout data for the selected date
  const activeLog = profile.workoutLogs[selectedDate];
  const activePlan = useMemo(() => {
    if (!activeLog) return null;
    return DEFAULT_WORKOUT_PLAN.find(p => p.id === activeLog.planId) || null;
  }, [activeLog]);

  // Fixed Weekly Strip
  const currentWeekDays = useMemo(() => {
    const days = [];
    const date = new Date(selectedDate + 'T12:00:00');
    const dayOfWeek = date.getDay(); 
    const startOfWeek = new Date(date);
    startOfWeek.setDate(date.getDate() - dayOfWeek);
    
    for (let i = 0; i < 7; i++) {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + i);
      days.push(d.toISOString().split('T')[0]);
    }
    return days;
  }, [selectedDate]);

  // Handlers
  const handleAssignPlan = (planId: string) => {
    const newLogs = { ...profile.workoutLogs };
    // Preservar exercícios customizados caso já existam para esse dia
    const existingCustom = newLogs[selectedDate]?.customExercises || [];
    newLogs[selectedDate] = { planId, completed: [], customExercises: existingCustom };
    
    setProfile(prev => ({
      ...prev,
      workoutLogs: newLogs
    }));
  };

  const handleUnassignPlan = () => {
    setProfile(prev => {
      const newLogs = { ...prev.workoutLogs };
      // Se tiver exercícios extras, talvez queiramos manter o dia mas sem plano?
      // Por agora, seguindo a lógica solicitada de "trocar treino", limpamos o plano mas mantemos extras
      if (newLogs[selectedDate]) {
        newLogs[selectedDate] = { 
          ...newLogs[selectedDate], 
          planId: '', 
          completed: [] 
        };
        if (!newLogs[selectedDate].customExercises?.length) {
          delete newLogs[selectedDate];
        }
      }
      return { ...prev, workoutLogs: newLogs };
    });
  };

  const toggleExercise = (exerciseId: string) => {
    if (!activeLog) return;
    
    const isCompleted = activeLog.completed.includes(exerciseId);
    const newCompleted = isCompleted 
      ? activeLog.completed.filter(id => id !== exerciseId)
      : [...activeLog.completed, exerciseId];

    const newLogs = { ...profile.workoutLogs };
    newLogs[selectedDate] = { ...activeLog, completed: newCompleted };

    setProfile(prev => ({ ...prev, workoutLogs: newLogs }));
  };

  const handleAddCustomExercise = (ex: CustomExercise) => {
    setProfile(prev => {
      const newLogs = { ...prev.workoutLogs };
      const currentLog = newLogs[selectedDate] || { planId: '', completed: [], customExercises: [] };
      const customExs = [...(currentLog.customExercises || []), ex];
      newLogs[selectedDate] = { ...currentLog, customExercises: customExs };
      return { ...prev, workoutLogs: newLogs };
    });
  };

  const handleRemoveCustomExercise = (id: string) => {
    setProfile(prev => {
      const newLogs = { ...prev.workoutLogs };
      if (!newLogs[selectedDate]) return prev;
      const customExs = (newLogs[selectedDate].customExercises || []).filter(ex => ex.id !== id);
      newLogs[selectedDate] = { ...newLogs[selectedDate], customExercises: customExs };
      return { ...prev, workoutLogs: newLogs };
    });
  };

  const handleCacheCalorie = (id: string, kcal: number) => {
    setCalorieCache(prev => ({ ...prev, [id]: kcal }));
  };

  const handleResetProgress = () => {
    if (!activeLog) return;
    const newLogs = { ...profile.workoutLogs };
    newLogs[selectedDate] = { ...activeLog, completed: [], customExercises: [] };
    setProfile(prev => ({ ...prev, workoutLogs: newLogs }));
  };

  // Stats Calculation
  const totalExercisesDone = Object.values(profile.workoutLogs).reduce((acc, log) => 
    acc + log.completed.length + (log.customExercises?.length || 0), 0
  );

  const totalCalories = Object.values(profile.workoutLogs).reduce((acc, log) => {
    const baseKcal = log.completed.reduce((cAcc, i) => cAcc + (calorieCache[i] || 0), 0);
    const customKcal = (log.customExercises || []).reduce((cAcc, ex) => cAcc + ex.kcal, 0);
    return acc + baseKcal + customKcal;
  }, 0);

  const getDayName = (dateStr: string) => {
    const date = new Date(dateStr + 'T12:00:00');
    return date.toLocaleDateString('pt-BR', { weekday: 'short' }).toUpperCase().replace('.', '');
  };

  const getDayNumber = (dateStr: string) => dateStr.split('-')[2];

  // Identificar se existe plano ativo ou apenas log manual
  const hasPlanForDay = activeLog && activeLog.planId !== '';

  return (
    <div className="min-h-screen pb-24 bg-background">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-background/95 backdrop-blur-md border-b border-line px-4 pt-4 pb-2 shadow-md">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-[10px] text-muted font-bold uppercase tracking-wider mb-0.5">Olá, {profile.name}</p>
              <h1 className="text-xl font-black text-ink flex items-center gap-2">
                <Dumbbell className="text-accent" size={20} />
                Projeto Dorp3r
              </h1>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={() => setProfileOpen(true)}
                className="p-2.5 rounded-xl bg-card border border-line text-muted hover:text-ink hover:border-accent transition-all relative"
                title="Perfil e Bioimpedância"
              >
                <Settings size={20} />
                {profile.history.length === 0 && (
                  <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-accent rounded-full animate-pulse border-2 border-background"></span>
                )}
              </button>
            </div>
          </div>

          {/* Weekly Calendar Strip */}
          <div className="flex items-center justify-between gap-1 mb-2">
             {currentWeekDays.map((date) => {
               const isActive = date === selectedDate;
               const log = profile.workoutLogs[date];
               const hasLog = !!log && (log.planId !== '' || (log.customExercises?.length || 0) > 0);
               const isToday = date === new Date().toISOString().split('T')[0];

               return (
                 <button
                   key={date}
                   onClick={() => setSelectedDate(date)}
                   className={`flex-1 flex flex-col items-center py-2 rounded-xl transition-all border ${
                     isActive 
                      ? 'bg-accent border-accent text-white shadow-lg shadow-accent/20 scale-105 z-10' 
                      : 'bg-card border-line text-muted hover:border-muted'
                   } ${isToday && !isActive ? 'ring-1 ring-accent/30' : ''}`}
                 >
                   <span className="text-[10px] font-bold mb-1 opacity-70">{getDayName(date)}</span>
                   <span className="text-sm font-black">{getDayNumber(date)}</span>
                   <div className="mt-1 h-1.5 flex items-center justify-center">
                     {hasLog && (
                        <div className={`w-1.5 h-1.5 rounded-full ${isActive ? "bg-white" : "bg-accent"}`}/>
                     )}
                   </div>
                 </button>
               );
             })}
          </div>

          {/* Stats Summary */}
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
            <div className="flex items-center gap-2 px-3 py-1 bg-accent/10 border border-accent/20 rounded-full text-accent whitespace-nowrap">
              <Trophy size={12} />
              <span className="text-[10px] font-bold">{totalExercisesDone} Atividades</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1 bg-orange-500/10 border border-orange-500/20 rounded-full text-orange-400 whitespace-nowrap">
              <Activity size={12} />
              <span className="text-[10px] font-bold">{totalCalories} Kcal</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto p-4 space-y-6 min-h-[50vh]">
        {hasPlanForDay && activePlan ? (
          /* Current Day Workout Display */
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between mb-4">
               <div>
                 <button 
                  onClick={handleUnassignPlan}
                  className="flex items-center gap-1 text-xs font-bold text-accent mb-1 hover:underline"
                 >
                   <ArrowLeft size={12} /> Trocar treino base
                 </button>
                 <h2 className="text-xl font-black text-ink">{activePlan.title}</h2>
                 <p className="text-xs text-muted">Progresso: {activeLog.completed.length}/{activePlan.exercises.length} do plano base</p>
               </div>
               <button 
                onClick={handleUnassignPlan}
                className="p-3 bg-card border border-line rounded-xl text-muted hover:text-accent transition-all shadow-sm active:scale-90"
                title="Trocar Plano Base"
               >
                 <RefreshCw size={18} />
               </button>
            </div>
            
            <div className="bg-card border border-line rounded-2xl overflow-hidden shadow-xl mb-6">
              {activePlan.exercises.map((exercise) => (
                <ExerciseRow 
                  key={exercise.id}
                  exercise={exercise}
                  isChecked={activeLog.completed.includes(exercise.id)}
                  onToggle={() => toggleExercise(exercise.id)}
                  userProfile={profile}
                  cachedCalories={calorieCache[exercise.id]}
                  onCacheCalories={handleCacheCalorie}
                />
              ))}
              
              {/* Extra Activities integration inside the card */}
              <div className="bg-background/20 p-2">
                <CustomActivityRow 
                  userProfile={profile}
                  customExercises={activeLog?.customExercises || []}
                  onAdd={handleAddCustomExercise}
                  onRemove={handleRemoveCustomExercise}
                />
              </div>
            </div>

            <div className="mt-6 flex justify-center">
               <button 
                onClick={handleResetProgress}
                className="flex items-center gap-2 px-6 py-3 bg-card border border-line text-muted rounded-xl hover:text-orange-400 hover:border-orange-500/30 transition-all text-sm font-bold"
               >
                 <RotateCcw size={16} />
                 Zerar tudo de hoje
               </button>
            </div>
          </div>
        ) : (
          /* Plan Selection OR Manual Log Only View */
          <div className="space-y-4 animate-in fade-in slide-in-from-top-4 duration-500">
            <div className="text-center py-8">
              <div className="w-20 h-20 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-accent/20 shadow-inner">
                <CalendarIcon className="text-accent" size={40} />
              </div>
              <h2 className="text-2xl font-black text-ink">Treino de Hoje</h2>
              <p className="text-sm text-muted max-w-xs mx-auto">
                Selecione o plano do dia ou adicione atividades extras manualmente abaixo.
              </p>
              <div className="mt-2 text-[10px] font-bold text-accent uppercase tracking-widest">
                {new Date(selectedDate + 'T12:00:00').toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })}
              </div>
            </div>

            {/* Manual Activities even without a plan */}
            <div className="bg-card border border-line rounded-2xl overflow-hidden p-4 mb-8">
              <h3 className="text-xs font-black text-muted uppercase tracking-widest mb-3">Atividades Manuais</h3>
              <CustomActivityRow 
                userProfile={profile}
                customExercises={profile.workoutLogs[selectedDate]?.customExercises || []}
                onAdd={handleAddCustomExercise}
                onRemove={handleRemoveCustomExercise}
              />
            </div>
            
            <div className="grid grid-cols-1 gap-3">
              <h3 className="text-xs font-black text-muted uppercase tracking-widest px-1">Escolher Plano de Treino</h3>
              {DEFAULT_WORKOUT_PLAN.map((plan) => (
                <button
                  key={plan.id}
                  onClick={() => handleAssignPlan(plan.id)}
                  className="bg-card border border-line p-5 rounded-2xl text-left hover:border-accent hover:bg-accent/5 group transition-all active:scale-[0.97] shadow-sm flex items-center justify-between"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-background border border-line flex items-center justify-center text-muted group-hover:text-accent group-hover:border-accent transition-colors">
                      <Dumbbell size={20} />
                    </div>
                    <div>
                      <h4 className="font-bold text-ink group-hover:text-accent transition-colors">{plan.title}</h4>
                      <p className="text-xs text-muted mt-0.5">{plan.exercises.length} exercícios planejados</p>
                    </div>
                  </div>
                  <ChevronRight size={20} className="text-line group-hover:text-accent group-hover:translate-x-1 transition-all" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Bioimpedance Alert */}
        {profile.history.length === 0 && (
          <div className="bg-accent/10 border border-accent/20 rounded-2xl p-6 flex flex-col sm:flex-row items-center gap-5 mt-8">
             <div className="p-4 bg-accent/20 rounded-full">
               <Activity className="text-accent" size={32} />
             </div>
             <div className="flex-1 text-center sm:text-left">
                <p className="text-base font-black text-ink">Análise de Bioimpedância</p>
                <p className="text-sm text-muted">Configure seu perfil para que a IA possa analisar sua evolução corporal semanalmente.</p>
             </div>
             <button 
              onClick={() => setProfileOpen(true)}
              className="w-full sm:w-auto px-6 py-3 bg-accent text-white text-sm font-black rounded-xl hover:bg-accent-dark transition-all shadow-lg shadow-accent/30 active:scale-95"
             >
               CONFIGURAR AGORA
             </button>
          </div>
        )}
      </main>

      {/* Footer info */}
      <footer className="max-w-4xl mx-auto px-4 text-center text-[10px] text-muted/30 pb-8 mt-12">
        <p>Projeto Dorp3r v3.0 • Sincronizado localmente</p>
      </footer>

      {/* Modals & Widgets */}
      <UserProfileModal 
        isOpen={isProfileOpen} 
        onToggle={() => setProfileOpen(false)} 
        profile={profile} 
        onUpdate={setProfile} 
      />
      <ChatWidget userProfile={profile} />
    </div>
  );
};

export default App;
