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
  targetWeight?: number;
  goalFocusMinutes?: number;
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
    this.version(5).stores({ foodCache: 'fdcId, searchTerms, lastUsed' });
    this.version(6).stores({ foodCache: 'fdcId, searchTerms, lastUsed, isFavorite' });
    this.version(4).stores({
      templates: '++id, profileId'
    });
  }
}

export const db = new KomeDatabase();
