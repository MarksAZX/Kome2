import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, initializeFirestore, getDocsFromServer, collection, query, where, onSnapshot, addDoc, updateDoc, deleteDoc, doc, setDoc, getDocs, persistentLocalCache, persistentMultipleTabManager, writeBatch } from 'firebase/firestore';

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


const firebaseConfig = {
  apiKey: (import.meta as any).env?.VITE_FIREBASE_API_KEY || "AIzaSyAqIvDt5Cu9OxFWBRYeV_qeEGNSxNZLAWI",
  authDomain: (import.meta as any).env?.VITE_FIREBASE_AUTH_DOMAIN || "komo-fa91c.firebaseapp.com",
  projectId: (import.meta as any).env?.VITE_FIREBASE_PROJECT_ID || "komo-fa91c",
  storageBucket: (import.meta as any).env?.VITE_FIREBASE_STORAGE_BUCKET || "komo-fa91c.firebasestorage.app",
  messagingSenderId: (import.meta as any).env?.VITE_FIREBASE_MESSAGING_SENDER_ID || "523375020238",
  appId: (import.meta as any).env?.VITE_FIREBASE_APP_ID || "1:523375020238:web:cbd4cb6ee6a69564a1a89f"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const firestore = initializeFirestore(app, {
  experimentalForceLongPolling: true,
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() })
}, "ai-studio-kome-b3477dc0-8108-4735-a5f2-eb9a6c491ec7");

// Simple pubsub for reactivity
const listeners = new Set<() => void>();
function emitChange() {
  listeners.forEach(l => l());
}

export function subscribeToSync(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

/**
 * FirestoreQuery emulates a fluent query builder interface
 * for real-time local state, mapped 1-to-1 with Firestore listeners.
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
 * FirestoreTable represents a Firestore collection wrapper that establishes
 * a real-time reactive sync with the cloud and stores reactive updates in memory.
 * This guarantees lightning-fast reads while remaining 100% server-authoritative.
 */
class FirestoreTable {
  name: string;
  data: any[] = [];
  sub: any = null;
  
  constructor(name: string) {
    this.name = name;
  }
  
  startSync(uid: string) {
    if (this.sub) this.sub();
    const q = this.name === 'users' || this.name === 'profiles' || this.name === 'publicProfiles'
      ? collection(firestore, this.name === 'profiles' ? 'users' : this.name)
      : query(collection(firestore, this.name), where('uid', '==', uid));
      
    this.sub = onSnapshot(q, (snap) => {
      this.data = snap.docs.map(d => ({ ...d.data(), id: d.id }));
      emitChange();
    }, (err) => {
      console.warn(`Firestore sync error on table ${this.name}:`, err);
    });
  }
  
  stopSync() {
    if (this.sub) this.sub();
    this.data = [];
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
  
  async add(item: any) {
    if (!item.uid && auth.currentUser) {
      item.uid = auth.currentUser.uid;
    }
    if (!item.profileId && auth.currentUser) {
      item.profileId = auth.currentUser.uid;
    }
    const cleanedItem = this.cleanData(item);
    const ref = await addDoc(collection(firestore, this.name === 'profiles' ? 'users' : this.name), cleanedItem);
    return ref.id;
  }
  
  async put(item: any) {
    if (!item.uid && auth.currentUser) {
      item.uid = auth.currentUser.uid;
    }
    if (!item.profileId && auth.currentUser) {
      item.profileId = auth.currentUser.uid;
    }
    if (!item.id) {
       return this.add(item);
    }
    const cleanedItem = this.cleanData(item);
    const ref = doc(firestore, this.name === 'profiles' ? 'users' : this.name, item.id);
    await setDoc(ref, cleanedItem, { merge: true });
    return item.id;
  }
  
  async update(id: string, changes: any) {
    if (!changes.uid && auth.currentUser) {
      changes.uid = auth.currentUser.uid;
    }
    if (!changes.profileId && auth.currentUser) {
      changes.profileId = auth.currentUser.uid;
    }
    const cleanedChanges = this.cleanData(changes);
    const ref = doc(firestore, this.name === 'profiles' ? 'users' : this.name, id);
    await updateDoc(ref, cleanedChanges);
  }
  
  async delete(id: string) {
    const ref = doc(firestore, this.name === 'profiles' ? 'users' : this.name, id);
    await deleteDoc(ref);
  }
  
  async get(id: string) {
    return this.data.find(d => d.id === id);
  }
  
  async count() {
    return this.data.length;
  }
  
  async clear() {
    if (this.data.length === 0) return;
    const batch = writeBatch(firestore);
    let count = 0;
    
    for (const item of this.data) {
      const ref = doc(firestore, this.name === 'profiles' ? 'users' : this.name, item.id);
      batch.delete(ref);
      count++;
      
      if (count === 500) {
        await batch.commit();
        count = 0;
      }
    }
    if (count > 0) {
      await batch.commit();
    }
  }
  
  bulkAdd(items: any[]) {
    return Promise.all(items.map(i => this.add(i)));
  }
}

/**
 * FirestoreDatabase is the centralized hub managing all collections
 * directly on cloud Firebase Firestore, guaranteeing instant cloud updates,
 * real-time subscription reactivity, and light resource consumption.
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
  
  // No-op syncQueue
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
        // Step 1: Update fields to mark as deleted. Rename and change nickname to release the old one
        await this.profiles.update(currentUid, { 
          isDeleted: true,
          deleted: true,
          name: "Usuário Deletado",
          nickname: `deletado_${currentUid.substring(0, 5)}`
        });
        
        // Give Firestore a moment to sync this state update to the cloud
        await new Promise(resolve => setTimeout(resolve, 800));
        
        // Step 2: Physically delete the user profile document from Firestore
        await this.profiles.delete(currentUid);
        
        // Give Firestore a moment to sync the document deletion to the cloud
        await new Promise(resolve => setTimeout(resolve, 500));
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
        const snap = await getDocs(collection(firestore, colName));
        for (const document of snap.docs) {
          await deleteDoc(doc(firestore, colName, document.id));
        }
      } catch (e) {
        console.error(`Erro ao limpar coleção ${colName}:`, e);
      }
    }
  }
}

export const db = new FirestoreDatabase();

// Auth state listener to handle sync
auth.onAuthStateChanged((user) => {
  if (user) {
    db.startSync(user.uid);
  } else {
    db.stopSync();
  }
});

// Polyfill exports
export function getMissingTables() { return []; }
export async function triggerSync() {}
export type SyncStatus = 'idle' | 'syncing' | 'offline' | 'missing_tables' | 'error';

export async function checkNicknameExists(nickname: string): Promise<boolean> {
  const q = query(collection(firestore, 'publicProfiles'), where('nickname', '==', nickname.toLowerCase()));
  const snap = await getDocs(q);
  return !snap.empty;
}

export async function syncPublicProfiles(): Promise<any[]> {
  const profilesSnap = await getDocsFromServer(collection(firestore, 'publicProfiles'));
  const profilesData = profilesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() as any }));
  db.publicProfiles.data = profilesData;
  return profilesData;
}
