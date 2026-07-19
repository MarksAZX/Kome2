import { createClient } from '@supabase/supabase-js';

export interface UserProfile {
  id?: string;
  uid?: string;
  name: string;
  nickname?: string;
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
  onboardingCompleted?: boolean;
  athleteType?: 'powerlifter' | 'regular' | 'sedentary';
}

export interface WeightLog {
  id?: string;
  profileId: string;
  weight: number;
  timestamp: number;
  dateStr: string;
}

export interface MeasurementLog {
  id?: string;
  profileId: string;
  dateStr: string;
  waist?: number;
  arm?: number;
  chest?: number;
  thigh?: number;
  photoBase64?: string;
  timestamp: number;
}

export interface ExerciseLog {
  id?: string;
  profileId: string;
  dateStr: string;
  exerciseName: string;
  sets: { weight: number; reps: number; rir?: number; isPerSide?: boolean }[];
  timestamp: number;
}

export interface DailyStatus {
  id?: string;
  dateStr: string;
  profileId: string;
  isTrainingDay: boolean;
  timestamp?: number;
}

export interface DietTemplate {
  id?: string;
  profileId: string;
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
  id?: string;
  profileId: string;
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
  id?: string;
  profileId: string;
  amount: number;
  timestamp: number;
  dateStr: string;
}

export interface TaskItem {
  id?: string;
  profileId: string;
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
  id?: string;
  profileId: string;
  name: string;
  description?: string;
  exercises: { name: string; sets: number; reps: number; rir?: number }[];
  timestamp: number;
}

export interface FocusSession {
  id?: string;
  profileId: string;
  durationMinutes: number;
  timestamp: number;
  dateStr: string;
}

export interface FoodCache {
  id?: string;
  fdcId: number | string;
  description: string;
  foodNutrients: any[];
  searchTerms: string;
  lastUsed: number;
  isFavorite?: number;
}

// Map local collection names to Supabase tables (lowercase standard)
const TABLE_MAP: Record<string, string> = {
  publicProfiles: 'profiles',
  users: 'profiles',
  profiles: 'profiles',
  foodLogs: 'foods',
  waterLogs: 'water_logs',
  tasks: 'tasks',
  sessions: 'sessions',
  workoutTemplates: 'workout_templates',
  templates: 'templates',
  weightLogs: 'weight_logs',
  measurementLogs: 'measurement_logs',
  exerciseLogs: 'exercise_logs',
  dailyStatus: 'daily_statuses',
  foodCache: 'food_cache'
};

const supabaseUrl = (import.meta as any).env?.VITE_SUPABASE_URL || "https://dozgljcvctvpmpmptyyf.supabase.co";
const supabaseAnonKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || "sb_publishable__npygR4GnZ0GO2IqrFhJKQ_ZGa3deCI";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Placeholder for export parity
export const app = {};

// Simple pubsub for reactivity
const listeners = new Set<() => void>();
let changeScheduled = false;
function emitChange() {
  if (changeScheduled) return;
  changeScheduled = true;
  queueMicrotask(() => {
    changeScheduled = false;
    listeners.forEach(l => l());
  });
}

export function subscribeToSync(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

/**
 * Compatibility wrapper to query client-side cached data fluently.
 */
class FirestoreQuery {
  items: any[];
  constructor(items: any[]) { this.items = items; }
  
  equals(val: any) {
    return this;
  }
  
  reverse() {
    this.items.reverse();
    return this;
  }
  
  sortBy(key: string) {
    this.items.sort((a, b) => (a[key] > b[key] ? 1 : a[key] < b[key] ? -1 : 0));
    return this;
  }
  
  orderBy(key: string) {
    return this.sortBy(key);
  }
  
  limit(n: number) {
    this.items = this.items.slice(0, n);
    return this;
  }
  
  filter(callback: (item: any) => boolean) {
    this.items = this.items.filter(callback);
    return this;
  }

  and(callback: (item: any) => boolean) {
    this.items = this.items.filter(callback);
    return this;
  }
  
  async toArray() {
    return this.items;
  }
  
  async first() {
    return this.items[0];
  }
}

/**
 * Wrapper for Supabase tables with fully resilient local caching.
 */
class FirestoreTable {
  name: string;
  data: any[] = [];
  uid: string | null = null;
  hasSynced = false;
  
  constructor(name: string) {
    this.name = name;
  }
  
  getCacheKey(uid: string): string {
    return `supabase_cache_${uid}_${this.name}`;
  }
  
  loadFromCache(uid: string) {
    this.uid = uid;
    try {
      const cached = localStorage.getItem(this.getCacheKey(uid));
      if (cached) {
        this.data = JSON.parse(cached);
      } else {
        this.data = [];
      }
    } catch (e) {
      console.warn(`Error loading cache for ${this.name}:`, e);
      this.data = [];
    }
  }
  
  saveToCache() {
    if (!this.uid) return;
    try {
      localStorage.setItem(this.getCacheKey(this.uid), JSON.stringify(this.data));
    } catch (e) {
      console.warn(`Error saving cache for ${this.name}:`, e);
    }
  }
  
  async startSync(uid: string) {
    this.uid = uid;
    this.loadFromCache(uid);
    emitChange();
    
    // Safety timeout to ensure hasSynced becomes true and the app doesn't hang infinitely
    // on slow network connections or Supabase failures.
    const timeoutId = setTimeout(() => {
      if (!this.hasSynced) {
        console.warn(`Sync timeout reached for ${this.name}. Gracefully entering offline/cached mode.`);
        this.hasSynced = true;
        emitChange();
      }
    }, 2500);
    
    // Fetch from Supabase in background
    try {
      const sbTable = TABLE_MAP[this.name] || this.name;
      let qb = supabase.from(sbTable).select('*');
      
      if (this.name === 'users' || this.name === 'profiles') {
        qb = qb.eq('id', uid);
      } else if (this.name === 'publicProfiles' || this.name === 'foodCache') {
        // No filter for public profiles or global food cache
      } else {
        // All other user-specific tables use 'profileId'
        qb = qb.eq('profileId', uid);
      }
      
      const { data, error } = await qb;
      if (error) throw error;
      
      if (data) {
        this.data = data;
        this.saveToCache();
      }
    } catch (err) {
      console.warn(`Supabase fetch error on ${this.name} (app continues with offline local data):`, err);
    } finally {
      clearTimeout(timeoutId);
      this.hasSynced = true;
      emitChange();
    }
  }
  
  stopSync() {
    this.uid = null;
    this.data = [];
    this.hasSynced = false;
    emitChange();
  }
  
  where(fieldOrObj: any) {
    let filtered = [...this.data];
    let key = '';
    
    if (typeof fieldOrObj === 'object') {
      filtered = filtered.filter(item => {
        return Object.entries(fieldOrObj).every(([k, v]) => item[k] === v);
      });
    } else {
      key = fieldOrObj;
    }
    
    const queryObj = new FirestoreQuery(filtered);
    queryObj.equals = (val: any) => {
       queryObj.items = queryObj.items.filter(item => item[key] === val);
       return queryObj;
    };
    return queryObj;
  }
  
  orderBy(key: string) {
    const q = new FirestoreQuery([...this.data]);
    return q.sortBy(key);
  }
  
  async toArray() {
    return [...this.data];
  }
  
  private cleanData(obj: any): any {
    if (obj === null || obj === undefined) return null;
    if (Array.isArray(obj)) {
      return obj.map(item => this.cleanData(item));
    }
    if (typeof obj === 'object') {
      const cleaned: any = {};
      for (const key of Object.keys(obj)) {
        const val = obj[key];
        if (val === undefined) {
          cleaned[key] = null;
        } else {
          cleaned[key] = this.cleanData(val);
        }
      }
      return cleaned;
    }
    return obj;
  }
  
  private prepareDbItem(item: any): any {
    const cleaned = this.cleanData(item);
    if (!cleaned) return cleaned;
    
    const dbItem = { ...cleaned };
    
    // 'uid' does not exist in any of our Supabase tables
    delete dbItem.uid;
    
    // profiles and food cache tables do not have a 'profileId' column
    if (
      this.name === 'users' ||
      this.name === 'profiles' ||
      this.name === 'publicProfiles' ||
      this.name === 'foodCache'
    ) {
      delete dbItem.profileId;
    }

    if (this.name === 'publicProfiles') {
      delete dbItem.xp;
      delete dbItem.maxWeight;
    }
    
    return dbItem;
  }
  
  async add(item: any) {
    if (!item.id) {
      item.id = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    }
    if (!item.uid && auth.currentUser) {
      item.uid = auth.currentUser.uid;
    }
    if (!item.profileId && auth.currentUser) {
      item.profileId = auth.currentUser.uid;
    }
    
    const cleanedItem = this.cleanData(item);
    const dbItem = this.prepareDbItem(item);
    
    // Add to local state instantly
    this.data.push(cleanedItem);
    this.saveToCache();
    emitChange();
    
    // Asynchronously update Supabase
    try {
      const sbTable = TABLE_MAP[this.name] || this.name;
      const { error } = await supabase.from(sbTable).insert(dbItem);
      if (error) {
        // Fallback to upsert
        await supabase.from(sbTable).upsert(dbItem);
      }
    } catch (e) {
      console.warn(`Supabase async add error on ${this.name}:`, e);
    }
    
    return item.id;
  }
  
  async put(item: any) {
    if (!item.id) {
      return this.add(item);
    }
    if (!item.uid && auth.currentUser) {
      item.uid = auth.currentUser.uid;
    }
    if (!item.profileId && auth.currentUser) {
      item.profileId = auth.currentUser.uid;
    }
    
    const cleanedItem = this.cleanData(item);
    const dbItem = this.prepareDbItem(item);
    
    // Save to local state instantly
    const idx = this.data.findIndex(d => d.id === item.id);
    if (idx !== -1) {
      this.data[idx] = cleanedItem;
    } else {
      this.data.push(cleanedItem);
    }
    this.saveToCache();
    emitChange();
    
    // Asynchronously update Supabase
    try {
      const sbTable = TABLE_MAP[this.name] || this.name;
      await supabase.from(sbTable).upsert(dbItem);
    } catch (e) {
      console.warn(`Supabase async put error on ${this.name}:`, e);
    }
    
    return item.id;
  }
  
  async update(id: string, changes: any) {
    // Save to local state instantly
    const idx = this.data.findIndex(d => d.id === id);
    if (idx !== -1) {
      this.data[idx] = { ...this.data[idx], ...changes };
    }
    this.saveToCache();
    emitChange();
    
    // Asynchronously update Supabase
    try {
      const dbChanges = this.prepareDbItem(changes);
      const sbTable = TABLE_MAP[this.name] || this.name;
      await supabase.from(sbTable).update(dbChanges).eq('id', id);
    } catch (e) {
      console.warn(`Supabase async update error on ${this.name}:`, e);
    }
  }
  
  async delete(id: string) {
    // Save to local state instantly
    this.data = this.data.filter(d => d.id !== id);
    this.saveToCache();
    emitChange();
    
    // Asynchronously update Supabase
    try {
      const sbTable = TABLE_MAP[this.name] || this.name;
      await supabase.from(sbTable).delete().eq('id', id);
    } catch (e) {
      console.warn(`Supabase async delete error on ${this.name}:`, e);
    }
  }
  
  get(id: string) {
    return this.data.find(d => d.id === id);
  }
  
  async count() {
    return this.data.length;
  }
  
  async clear() {
    const currentUid = this.uid;
    this.data = [];
    this.saveToCache();
    emitChange();
    
    if (currentUid) {
      try {
        const sbTable = TABLE_MAP[this.name] || this.name;
        await supabase.from(sbTable).delete().eq('uid', currentUid);
      } catch (e) {
        console.warn(`Supabase async clear error on ${this.name}:`, e);
      }
    }
  }
  
  bulkAdd(items: any[]) {
    return Promise.all(items.map(i => this.add(i)));
  }
}

/**
 * Database wrapper.
 */
class FirestoreDatabase {
  publicProfiles = new FirestoreTable('publicProfiles');
  profiles = new FirestoreTable('users');
  foods = new FirestoreTable('foodLogs');
  waterLogs = new FirestoreTable('waterLogs');
  tasks = new FirestoreTable('tasks');
  sessions = new FirestoreTable('sessions');
  workoutTemplates = new FirestoreTable('workoutTemplates');
  templates = new FirestoreTable('templates');
  weightLogs = new FirestoreTable('weightLogs');
  measurementLogs = new FirestoreTable('measurementLogs');
  exerciseLogs = new FirestoreTable('exerciseLogs');
  dailyStatuses = new FirestoreTable('dailyStatus');
  foodCache = new FirestoreTable('foodCache');
  
  syncQueue = {
    add: async () => {},
    count: async () => 0,
    delete: async () => {},
    orderBy: () => new FirestoreQuery([])
  };

  startSync(uid: string) {
    this.publicProfiles.startSync(uid);
    this.profiles.startSync(uid);
    this.foods.startSync(uid);
    this.waterLogs.startSync(uid);
    this.tasks.startSync(uid);
    this.sessions.startSync(uid);
    this.workoutTemplates.startSync(uid);
    this.templates.startSync(uid);
    this.weightLogs.startSync(uid);
    this.measurementLogs.startSync(uid);
    this.exerciseLogs.startSync(uid);
    this.dailyStatuses.startSync(uid);
    this.foodCache.startSync(uid);
  }
  
  stopSync() {
    this.publicProfiles.stopSync();
    this.profiles.stopSync();
    this.foods.stopSync();
    this.waterLogs.stopSync();
    this.tasks.stopSync();
    this.sessions.stopSync();
    this.workoutTemplates.stopSync();
    this.templates.stopSync();
    this.weightLogs.stopSync();
    this.measurementLogs.stopSync();
    this.exerciseLogs.stopSync();
    this.dailyStatuses.stopSync();
    this.foodCache.stopSync();
  }

  async delete() {
    const currentUid = auth.currentUser?.uid;
    if (currentUid) {
      try {
        await this.profiles.update(currentUid, { 
          isDeleted: true,
          deleted: true,
          name: "Usuário Deletado",
          nickname: `deletado_${currentUid.substring(0, 5)}`
        });
        await new Promise(resolve => setTimeout(resolve, 300));
        await this.profiles.delete(currentUid);
        await new Promise(resolve => setTimeout(resolve, 200));
      } catch (err) {
        console.error("Erro ao deletar perfil do usuário:", err);
      }
    }

    const tablesToClear = [
      this.publicProfiles,
      this.foods,
      this.waterLogs,
      this.tasks,
      this.sessions,
      this.workoutTemplates,
      this.templates,
      this.weightLogs,
      this.measurementLogs,
      this.exerciseLogs,
      this.dailyStatuses,
      this.foodCache
    ];

    for (const table of tablesToClear) {
      try {
        await table.clear();
      } catch (err) {
        console.error(`Erro ao limpar tabela ${table.name}:`, err);
      }
    }
  }

  async wipeFullDatabase() {
    const collectionsToClear = [
      'users',
      'foodLogs',
      'waterLogs',
      'tasks',
      'sessions',
      'workoutTemplates',
      'templates',
      'weightLogs',
      'measurementLogs',
      'exerciseLogs',
      'dailyStatus',
      'foodCache'
    ];
    
    for (const colName of collectionsToClear) {
      try {
        const sbTable = TABLE_MAP[colName] || colName;
        await supabase.from(sbTable).delete().neq('id', 'placeholder_id');
      } catch (e) {
        console.error(`Erro ao limpar coleção ${colName}:`, e);
      }
    }
  }
}

export const db = new FirestoreDatabase();

// Supabase Auth Adapter
function wrapUser(user: any) {
  if (!user) return null;
  return {
    ...user,
    uid: user.id,
    id: user.id,
    email: user.email
  };
}

class SupabaseAuthCompatibility {
  private listeners = new Set<(user: any) => void>();
  currentUser: any = null;

  constructor() {
    // Try to get initial session asynchronously
    supabase.auth.getSession().then(({ data }) => {
      if (data?.session?.user) {
        this.currentUser = wrapUser(data.session.user);
        this.listeners.forEach(cb => cb(this.currentUser));
        if (this.currentUser) db.startSync(this.currentUser.uid);
      }
    });

    supabase.auth.onAuthStateChange((event, session) => {
      const user = session?.user ? wrapUser(session.user) : null;
      this.currentUser = user;
      this.listeners.forEach(cb => cb(user));
      
      if (user) {
        db.startSync(user.uid);
      } else {
        db.stopSync();
      }
    });
  }

  onAuthStateChanged(callback: (user: any) => void) {
    this.listeners.add(callback);
    callback(this.currentUser);
    return () => {
      this.listeners.delete(callback);
    };
  }

  async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }
}

export const auth = new SupabaseAuthCompatibility();

// Compatibility Auth functions
export async function signInWithEmailAndPassword(authInstance: any, email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return { user: wrapUser(data.user) };
}

export async function createUserWithEmailAndPassword(authInstance: any, email: string, password: string) {
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) throw error;
  return { user: wrapUser(data.user) };
}

export async function sendPasswordResetEmail(authInstance: any, email: string) {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: window.location.origin
  });
  if (error) throw error;
}

export async function updatePassword(userInstance: any, newPass: string) {
  const { error } = await supabase.auth.updateUser({ password: newPass });
  if (error) throw error;
}

export async function signOut(authInstance: any) {
  if (authInstance && typeof authInstance.signOut === 'function') {
    await authInstance.signOut();
  } else if (auth && typeof auth.signOut === 'function') {
    await auth.signOut();
  } else {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }
}

export async function deleteUser(userInstance: any) {
  if (auth && typeof auth.signOut === 'function') {
    await auth.signOut();
  } else {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }
}

// Polyfill exports
export function getMissingTables() { return []; }
export async function triggerSync() {}
export type SyncStatus = 'idle' | 'syncing' | 'offline' | 'missing_tables' | 'error';

export async function checkNicknameExists(nickname: string): Promise<boolean> {
  try {
    const { data, error } = await supabase
      .from('public_profiles')
      .select('id')
      .eq('nickname', nickname.toLowerCase());
    if (error) throw error;
    return (data && data.length > 0);
  } catch (e) {
    const match = db.publicProfiles.data.some(p => p.nickname?.toLowerCase() === nickname.toLowerCase());
    return match;
  }
}

export async function syncPublicProfiles(): Promise<any[]> {
  try {
    const { data, error } = await supabase.from('public_profiles').select('*');
    if (error) throw error;
    db.publicProfiles.data = data || [];
    db.publicProfiles.saveToCache();
    emitChange();
    return data || [];
  } catch (e) {
    console.warn("Could not sync public profiles from Supabase:", e);
    return db.publicProfiles.data;
  }
}
