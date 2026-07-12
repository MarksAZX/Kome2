import { useState, useEffect } from 'react';
import { ProfileSelector } from './components/ProfileSelector';
import { Onboarding } from './components/Onboarding';
import { MainApp } from './components/MainApp';

export default function App() {
  const [activeProfileId, setActiveProfileId] = useState<number | null>(() => {
    const saved = localStorage.getItem('kome_activeProfileId');
    return saved ? parseInt(saved, 10) : null;
  });
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    if (activeProfileId !== null) {
      localStorage.setItem('kome_activeProfileId', activeProfileId.toString());
    } else {
      localStorage.removeItem('kome_activeProfileId');
    }
  }, [activeProfileId]);

  useEffect(() => {
    const updateHeight = () => {
      const height = window.visualViewport ? window.visualViewport.height : window.innerHeight;
      document.documentElement.style.setProperty('--app-height', `${height}px`);
    };

    updateHeight();

    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', updateHeight);
      window.visualViewport.addEventListener('scroll', updateHeight);
    } else {
      window.addEventListener('resize', updateHeight);
    }

    // Workaround for some mobile browsers to trigger update after load
    const timeoutId = setTimeout(updateHeight, 300);

    return () => {
      clearTimeout(timeoutId);
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', updateHeight);
        window.visualViewport.removeEventListener('scroll', updateHeight);
      } else {
        window.removeEventListener('resize', updateHeight);
      }
    };
  }, []);

  // If a profile is selected, show Main App
  // Rendering handled at bottom


  // Default: show Profile Selector
  const content = (
    <ProfileSelector 
      onSelect={(id) => setActiveProfileId(id)} 
      onNew={() => setIsCreating(true)} 
    />
  );

  return (
    <div className="h-full w-full bg-m3-background md:bg-m3-surface-container-lowest flex items-center justify-center overflow-hidden">
      <div className="w-full max-w-lg h-full md:h-[90dvh] md:min-h-[700px] md:max-h-[950px] bg-m3-background md:rounded-[40px] md:border border-m3-outline/20 relative overflow-hidden md:shadow-2xl flex flex-col mx-auto">
        <div id="portal-root" className="absolute inset-0 pointer-events-none z-[100]"></div>
        {activeProfileId !== null ? (
          <MainApp profileId={activeProfileId} onLogout={() => setActiveProfileId(null)} />
        ) : isCreating ? (
          <Onboarding 
            onBack={() => setIsCreating(false)} 
            onComplete={(id) => {
              setIsCreating(false);
              setActiveProfileId(id);
            }} 
          />
        ) : content}
      </div>
    </div>
  );
}
  id?: number;
  profileId: number;
  weight: number;
  timestamp: number;
  dateStr: string;
}

export interface MeasurementLog {
  id?: number;
  profileId: number;
  dateStr: string;
  waist?: number;
  arm?: number;
  chest?: number;
  thigh?: number;
  photoBase64?: string;
  timestamp: number;
}

export interface ExerciseLog {
  id?: number;
  profileId: number;
  dateStr: string;
  exerciseName: string;
  sets: { weight: number; reps: number; rir?: number }[];
  timestamp: number;
}

export interface DailyStatus {
  id?: number;
  dateStr: string; // Primary key basically, combined with profileId or just id
  profileId: number;
  isTrainingDay: boolean;
  timestamp?: number;
}

export interface DietTemplate {
  id?: number;
  profileId: number;
  name: string;
  meals: {
    mealName: string;
    foods: {
      name: string;
      calories: number;
      protein: number;
      carbs: number;
      fat: number;
      amount: number;
      unit: string;
    }[];
  }[];
}

export interface FoodLog {
  id?: number;
  profileId: number;
  name: string;
  calories: number;
  protein?: number;
  carbs?: number;
  fat?: number;
  amount?: number;
  unit?: string;
  mealName?: string;
  timestamp: number;
  dateStr: string; // YYYY-MM-DD for easy querying
}

export interface WaterLog {
  id?: number;
  profileId: number;
  amount: number;
  timestamp: number;
  dateStr: string;
}

export interface TaskItem {
  id?: number;
  profileId: number;
  title: string;
  completed: boolean;
  category: 'fitness' | 'work' | 'personal';
  timestamp: number;
  dateStr: string;
  order?: number;
  recurrence?: 'none' | 'daily' | 'custom';
  completedDates?: string[];
}

export interface FocusSession {
  id?: number;
  profileId: number;
  durationMinutes: number;
  timestamp: number;
  dateStr: string;
}

export interface FoodCache {
  fdcId: number | string;
  description: string;
  foodNutrients: any[];
  searchTerms: string;
  lastUsed: number;
  isFavorite?: number;
}

export class KomeDatabase extends Dexie {
  foodCache!: Table<FoodCache>;
  weightLogs!: Table<WeightLog>;
  measurementLogs!: Table<MeasurementLog>;
  exerciseLogs!: Table<ExerciseLog>;
  dailyStatus!: Table<DailyStatus>;

  profiles!: Table<UserProfile>;
  foods!: Table<FoodLog>;
  waterLogs!: Table<WaterLog>;
  tasks!: Table<TaskItem>;
  sessions!: Table<FocusSession>;
  templates!: Table<DietTemplate>;

  constructor() {
    super('KomeDatabase');
    this.version(1).stores({
      profiles: '++id, name',
      foods: '++id, profileId, dateStr, timestamp',
      tasks: '++id, profileId, dateStr, timestamp',
      sessions: '++id, profileId, dateStr, timestamp'
    });
    this.version(2).stores({
      profiles: '++id, name, weight, height, avatarUrl, iconName'
    });
    this.version(3).stores({
      waterLogs: '++id, profileId, dateStr, timestamp'
    });
    this.version(4).stores({
      templates: '++id, profileId'
    });
    this.version(5).stores({ foodCache: 'fdcId, searchTerms, lastUsed' });
    this.version(6).stores({ foodCache: 'fdcId, searchTerms, lastUsed, isFavorite' });
    this.version(7).stores({
  weightLogs: '++id, profileId, dateStr, timestamp',
  measurementLogs: '++id, profileId, dateStr',
  exerciseLogs: '++id, profileId, dateStr, exerciseName',
  dailyStatus: 'dateStr, profileId'
});
this.version(8).stores({
  dailyStatus: null   // ✅ apaga a store antiga
});
this.version(9).stores({
  dailyStatus: '++id, dateStr, profileId'   // ✅ recria com a nova chave
});
  }
}

export const db = new KomeDatabase();
