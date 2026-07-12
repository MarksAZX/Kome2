import Dexie, { Table } from 'dexie';

export interface UserProfile {
  id?: number;
  name: string;
  weight: number;
  height: number;
  avatarUrl?: string;
  iconName?: string;
  goalCalories: number;
  goalWater: number;
  unitWeight?: 'kg' | 'lbs';
  unitHeight?: 'cm' | 'in';
  foodLayout?: string[];
  foodWidgetSizes?: Record<string, 'small' | 'large'>;
  homeLayout?: string[];
  homeWidgetSizes?: Record<string, 'small' | 'large'>;
  customMeals?: string[];
  sex?: 'M' | 'F';
  age?: number;
  frequency?: number;
  autoCalculateWater?: boolean;
  customCupSize?: number;
  goalProtein?: number;
  goalCarbs?: number;
  goalFat?: number;
  goalCaloriesRest?: number;
  goalProteinRest?: number;
  goalCarbsRest?: number;
  goalFatRest?: number;
  targetWeight?: number;
  goalFocusMinutes?: number;
  notificationsEnabled?: boolean;
}

export interface WeightLog {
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
  order?: number;
  targetReps?: string;
}

export interface WorkoutRoutine {
  id?: number;
  profileId: number;
  name: string;
  exercises: { id: string; name: string; sets: number; targetReps?: string; targetRir?: number }[];
  order?: number;
  timestamp?: number;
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
  routines!: Table<WorkoutRoutine>;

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
    // Dexie não permite trocar a primary key de uma tabela existente
    // (de "dateStr" para "++id") numa única versão — é preciso apagar
    // a store numa versão e recriá-la com a nova chave na seguinte.
    this.version(8).stores({
      dailyStatus: null
    });
    this.version(9).stores({
      dailyStatus: '++id, dateStr, profileId'
    });
    this.version(10).stores({
      routines: '++id, profileId, order'
    });
  }
}

export const db = new KomeDatabase();
