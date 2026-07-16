import Dexie, { Table } from 'dexie';
import { createClient } from '@supabase/supabase-js';

// Interfaces for our models (identical to original schema to prevent compilation errors)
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
  statsLayout?: string[];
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
  sets: { weight: number; reps: number; rir?: number; isPerSide?: boolean }[];
  timestamp: number;
}

export interface DailyStatus {
  id?: number;
  dateStr: string;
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
  dateStr: string;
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
  category: 'fitness' | 'work' | 'personal' | 'study';
  timestamp: number;
  dateStr: string;
  order?: number;
  recurrence?: 'none' | 'daily' | 'custom';
  completedDates?: string[];
}

export interface WorkoutTemplate {
  id?: number;
  profileId: number;
  name: string;
  description?: string;
  exercises: { name: string; sets: number; reps: number; rir?: number }[];
  timestamp: number;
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

export interface SyncQueueItem {
  id?: number;
  table: string;
  key: any;
  action: 'upsert' | 'delete';
  timestamp: number;
}

// Supabase Credentials Config with standard client-side overrides
const SUPABASE_URL = (import.meta as any).env?.VITE_SUPABASE_URL || 'https://dozgljcvctvpmpmptyyf.supabase.co';
const SUPABASE_KEY = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || 'sb_publishable__npygR4GnZ0GO2IqrFhJKQ_ZGa3deCI';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

export class KomeDatabase extends Dexie {
  foodCache!: Table<FoodCache>;
  weightLogs!: Table<WeightLog>;
  measurementLogs!: Table<MeasurementLog>;
  exerciseLogs!: Table<ExerciseLog>;
  dailyStatus!: Table<DailyStatus>;
  dailyStatuses!: Table<DailyStatus>;

  profiles!: Table<UserProfile>;
  foods!: Table<FoodLog>;
  waterLogs!: Table<WaterLog>;
  tasks!: Table<TaskItem>;
  sessions!: Table<FocusSession>;
  workoutTemplates!: Table<WorkoutTemplate>;
  templates!: Table<DietTemplate>;
  syncQueue!: Table<SyncQueueItem>;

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
      dailyStatuses: '++id, dateStr, profileId',
      workoutTemplates: '++id, profileId'
    });
    // Add version 9 for local synchronization queue
    this.version(9).stores({
      syncQueue: '++id, table, key, action, timestamp'
    });
  }
}

export const db = new KomeDatabase();

// Sync Table mapping to match PostgreSQL tables
export function mapToSupabaseTable(dexieTable: string): string {
  switch (dexieTable) {
    case 'profiles': return 'profiles';
    case 'foods': return 'foods';
    case 'waterLogs': return 'water_logs';
    case 'tasks': return 'tasks';
    case 'sessions': return 'sessions';
    case 'workoutTemplates': return 'workout_templates';
    case 'templates': return 'templates';
    case 'weightLogs': return 'weight_logs';
    case 'measurementLogs': return 'measurement_logs';
    case 'exerciseLogs': return 'exercise_logs';
    case 'dailyStatuses': return 'daily_statuses';
    case 'foodCache': return 'food_cache';
    default: return dexieTable;
  }
}

// Dexie Hooks intercepting to sync state changes to Supabase in background
let isSyncingPull = false;

function enqueueSync(tableName: string, key: any, action: 'upsert' | 'delete') {
  if (isSyncingPull) return;
  db.syncQueue.add({
    table: tableName,
    key: key,
    action: action,
    timestamp: Date.now()
  }).then(() => {
    triggerSync();
  }).catch(err => {
    console.error('Error enqueuing sync:', err);
  });
}

const tablesToSync = [
  'profiles', 'foods', 'waterLogs', 'tasks', 'sessions', 
  'workoutTemplates', 'templates', 'weightLogs', 
  'measurementLogs', 'exerciseLogs', 'dailyStatuses', 'foodCache'
];

tablesToSync.forEach(tableName => {
  const table = (db as any)[tableName];
  if (!table) return;

  table.hook('creating', function(this: any, primKey: any, obj: any) {
    this.onsuccess = function(actualKey: any) {
      enqueueSync(tableName, actualKey, 'upsert');
    };
  });

  table.hook('updating', function(this: any, mods: any, primKey: any) {
    this.onsuccess = function() {
      enqueueSync(tableName, primKey, 'upsert');
    };
  });

  table.hook('deleting', function(this: any, primKey: any) {
    this.onsuccess = function() {
      enqueueSync(tableName, primKey, 'delete');
    };
  });
});

// Sync Status Listeners Engine
export type SyncStatus = 'idle' | 'syncing' | 'offline' | 'missing_tables' | 'error';
let currentSyncStatus: SyncStatus = 'idle';
let syncStatusListeners: ((status: SyncStatus, pendingCount: number) => void)[] = [];
let missingTablesList: string[] = [];

export function subscribeToSync(listener: (status: SyncStatus, pendingCount: number) => void) {
  syncStatusListeners.push(listener);
  // Emit initial values
  db.syncQueue.count().then(count => {
    listener(currentSyncStatus, count);
  });
  return () => {
    syncStatusListeners = syncStatusListeners.filter(l => l !== listener);
  };
}

function updateSyncStatus(status: SyncStatus) {
  currentSyncStatus = status;
  db.syncQueue.count().then(count => {
    syncStatusListeners.forEach(l => l(status, count));
  });
}

export function getMissingTables() {
  return missingTablesList;
}

let isSyncingQueue = false;

export async function triggerSync() {
  if (isSyncingQueue) return;
  isSyncingQueue = true;
  updateSyncStatus('syncing');

  try {
    while (true) {
      const job = await db.syncQueue.orderBy('id').first();
      if (!job) {
        updateSyncStatus('idle');
        break;
      }

      const supabaseTable = mapToSupabaseTable(job.table);
      
      if (job.action === 'upsert') {
        const localTable = (db as any)[job.table];
        if (!localTable) {
          await db.syncQueue.delete(job.id!);
          continue;
        }
        
        const record = await localTable.get(job.key);
        if (!record) {
          await db.syncQueue.delete(job.id!);
          continue;
        }

        // Clean values to prevent Postgres parsing errors
        const preparedRecord = { ...record };

        const { error } = await supabase
          .from(supabaseTable)
          .upsert(preparedRecord);

        if (error) {
          console.error(`Sync error on ${job.table} (upsert):`, error);
          if (error.message?.includes('relation') && error.message?.includes('does not exist')) {
            if (!missingTablesList.includes(supabaseTable)) {
              missingTablesList.push(supabaseTable);
            }
            updateSyncStatus('missing_tables');
            break;
          } else if ((error as any).status === 0 || error.message?.includes('fetch') || error.message?.includes('network')) {
            updateSyncStatus('offline');
            break;
          } else {
            updateSyncStatus('error');
            break;
          }
        }
      } else if (job.action === 'delete') {
        const { error } = await supabase
          .from(supabaseTable)
          .delete()
          .eq('id', job.key);

        if (error) {
          console.error(`Sync error on ${job.table} (delete):`, error);
          if (error.message?.includes('relation') && error.message?.includes('does not exist')) {
            if (!missingTablesList.includes(supabaseTable)) {
              missingTablesList.push(supabaseTable);
            }
            updateSyncStatus('missing_tables');
            break;
          } else if ((error as any).status === 0 || error.message?.includes('fetch') || error.message?.includes('network')) {
            updateSyncStatus('offline');
            break;
          } else {
            updateSyncStatus('error');
            break;
          }
        }
      }

      // Dequeue finished task
      await db.syncQueue.delete(job.id!);
      updateSyncStatus('syncing');
    }
  } catch (err) {
    console.error('Sync process crashed:', err);
    updateSyncStatus('error');
  } finally {
    isSyncingQueue = false;
  }
}

// Pulldown method for total cloud recovery/migration
export async function pullAllFromSupabase() {
  if (isSyncingPull) return;
  isSyncingPull = true;
  updateSyncStatus('syncing');

  let successCount = 0;
  let failCount = 0;

  try {
    for (const tableName of tablesToSync) {
      const supabaseTable = mapToSupabaseTable(tableName);
      const localTable = (db as any)[tableName];
      if (!localTable) continue;

      const { data, error } = await supabase.from(supabaseTable).select('*');
      if (error) {
        console.warn(`Could not pull table ${tableName}:`, error);
        if (error.message?.includes('relation') && error.message?.includes('does not exist')) {
          if (!missingTablesList.includes(supabaseTable)) {
            missingTablesList.push(supabaseTable);
          }
        }
        failCount++;
        continue;
      }

      if (data && data.length > 0) {
        await localTable.clear();
        await localTable.bulkAdd(data);
        successCount++;
      }
    }

    if (failCount > 0 && successCount === 0) {
      updateSyncStatus('missing_tables');
    } else {
      updateSyncStatus('idle');
    }
  } catch (err) {
    console.error('Error pulling from Supabase:', err);
    updateSyncStatus('error');
  } finally {
    isSyncingPull = false;
  }
}

// Auto initializer
export async function initDatabaseSync() {
  try {
    const profileCount = await db.profiles.count();
    if (profileCount === 0) {
      console.log('Local profiles empty. Pulling data from Supabase...');
      await pullAllFromSupabase();
    } else {
      console.log('Local data present. Pushing any pending syncs...');
      await triggerSync();
    }
  } catch (e) {
    console.error('Failed to initialize database sync:', e);
  }
}

// Auto-run sync on startup
setTimeout(() => {
  initDatabaseSync();
}, 1000);

// Comprehensive SQL script for direct copy-pasting to Supabase SQL editor
export const SUPABASE_DDL = `-- DDL para criação das tabelas no Supabase (PostgreSQL)
-- Copie e cole este script diretamente no 'SQL Editor' do seu painel do Supabase.

-- 1. Tabela de Perfis
CREATE TABLE IF NOT EXISTS "profiles" (
  "id" SERIAL PRIMARY KEY,
  "name" TEXT NOT NULL,
  "weight" NUMERIC,
  "height" NUMERIC,
  "avatarUrl" TEXT,
  "iconName" TEXT,
  "goalCalories" INTEGER DEFAULT 2000,
  "goalWater" NUMERIC DEFAULT 2,
  "unitWeight" TEXT DEFAULT 'kg',
  "unitHeight" TEXT DEFAULT 'cm',
  "foodLayout" JSONB DEFAULT '[]'::jsonb,
  "foodWidgetSizes" JSONB DEFAULT '{}'::jsonb,
  "homeLayout" JSONB DEFAULT '[]'::jsonb,
  "statsLayout" JSONB DEFAULT '[]'::jsonb,
  "homeWidgetSizes" JSONB DEFAULT '{}'::jsonb,
  "customMeals" JSONB DEFAULT '[]'::jsonb,
  "sex" TEXT DEFAULT 'M',
  "age" INTEGER,
  "frequency" INTEGER,
  "autoCalculateWater" BOOLEAN DEFAULT true,
  "customCupSize" NUMERIC,
  "goalProtein" INTEGER,
  "goalCarbs" INTEGER,
  "goalFat" INTEGER,
  "goalCaloriesRest" INTEGER,
  "goalProteinRest" INTEGER,
  "goalCarbsRest" INTEGER,
  "goalFatRest" INTEGER,
  "targetWeight" NUMERIC,
  "goalFocusMinutes" INTEGER DEFAULT 25,
  "notificationsEnabled" BOOLEAN DEFAULT true
);

-- 2. Tabela de Alimentos Registrados
CREATE TABLE IF NOT EXISTS "foods" (
  "id" SERIAL PRIMARY KEY,
  "profileId" INTEGER NOT NULL,
  "name" TEXT NOT NULL,
  "calories" NUMERIC NOT NULL,
  "protein" NUMERIC,
  "carbs" NUMERIC,
  "fat" NUMERIC,
  "amount" NUMERIC,
  "unit" TEXT,
  "mealName" TEXT,
  "timestamp" BIGINT NOT NULL,
  "dateStr" TEXT NOT NULL
);

-- 3. Tabela de Registro de Água
CREATE TABLE IF NOT EXISTS "water_logs" (
  "id" SERIAL PRIMARY KEY,
  "profileId" INTEGER NOT NULL,
  "amount" NUMERIC NOT NULL,
  "timestamp" BIGINT NOT NULL,
  "dateStr" TEXT NOT NULL
);

-- 4. Tabela de Tarefas (Task List)
CREATE TABLE IF NOT EXISTS "tasks" (
  "id" SERIAL PRIMARY KEY,
  "profileId" INTEGER NOT NULL,
  "title" TEXT NOT NULL,
  "completed" BOOLEAN NOT NULL DEFAULT false,
  "category" TEXT NOT NULL,
  "timestamp" BIGINT NOT NULL,
  "dateStr" TEXT NOT NULL,
  "order" INTEGER,
  "recurrence" TEXT DEFAULT 'none',
  "completedDates" JSONB DEFAULT '[]'::jsonb
);

-- 5. Tabela de Sessões de Foco (Pomodoro)
CREATE TABLE IF NOT EXISTS "sessions" (
  "id" SERIAL PRIMARY KEY,
  "profileId" INTEGER NOT NULL,
  "durationMinutes" INTEGER NOT NULL,
  "timestamp" BIGINT NOT NULL,
  "dateStr" TEXT NOT NULL
);

-- 6. Tabela de Templates de Treino
CREATE TABLE IF NOT EXISTS "workout_templates" (
  "id" SERIAL PRIMARY KEY,
  "profileId" INTEGER NOT NULL,
  "name" TEXT NOT NULL,
  "description" TEXT,
  "exercises" JSONB NOT NULL DEFAULT '[]'::jsonb,
  "timestamp" BIGINT NOT NULL
);

-- 7. Tabela de Templates de Dieta
CREATE TABLE IF NOT EXISTS "templates" (
  "id" SERIAL PRIMARY KEY,
  "profileId" INTEGER NOT NULL,
  "name" TEXT NOT NULL,
  "meals" JSONB NOT NULL DEFAULT '[]'::jsonb
);

-- 8. Tabela de Registro de Peso Corporal
CREATE TABLE IF NOT EXISTS "weight_logs" (
  "id" SERIAL PRIMARY KEY,
  "profileId" INTEGER NOT NULL,
  "weight" NUMERIC NOT NULL,
  "timestamp" BIGINT NOT NULL,
  "dateStr" TEXT NOT NULL
);

-- 9. Tabela de Registro de Medidas Corporais
CREATE TABLE IF NOT EXISTS "measurement_logs" (
  "id" SERIAL PRIMARY KEY,
  "profileId" INTEGER NOT NULL,
  "dateStr" TEXT NOT NULL,
  "waist" NUMERIC,
  "arm" NUMERIC,
  "chest" NUMERIC,
  "thigh" NUMERIC,
  "photoBase64" TEXT,
  "timestamp" BIGINT NOT NULL
);

-- 10. Tabela de Registro de Exercícios do Treino
CREATE TABLE IF NOT EXISTS "exercise_logs" (
  "id" SERIAL PRIMARY KEY,
  "profileId" INTEGER NOT NULL,
  "dateStr" TEXT NOT NULL,
  "exerciseName" TEXT NOT NULL,
  "sets" JSONB NOT NULL DEFAULT '[]'::jsonb,
  "timestamp" BIGINT NOT NULL
);

-- 11. Tabela de Status Diário (Dia de Treino / Descanso)
CREATE TABLE IF NOT EXISTS "daily_statuses" (
  "id" SERIAL PRIMARY KEY,
  "dateStr" TEXT NOT NULL,
  "profileId" INTEGER NOT NULL,
  "isTrainingDay" BOOLEAN NOT NULL DEFAULT false,
  "timestamp" BIGINT
);

-- 12. Tabela de Cache de Alimentos (USDA)
CREATE TABLE IF NOT EXISTS "food_cache" (
  "fdcId" TEXT PRIMARY KEY,
  "description" TEXT NOT NULL,
  "foodNutrients" JSONB NOT NULL DEFAULT '[]'::jsonb,
  "searchTerms" TEXT NOT NULL,
  "lastUsed" BIGINT NOT NULL,
  "isFavorite" INTEGER DEFAULT 0
);
`;
