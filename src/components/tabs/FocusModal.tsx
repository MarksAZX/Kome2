import { getTodayStr } from "../../lib/date";
import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { db, UserProfile } from '../../db';
import { Play, Stop, X } from '@phosphor-icons/react';

export function FocusModal({ profile, onClose }: { profile: UserProfile, onClose: () => void }) {
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [sessionType, setSessionType] = useState(25); // 25 min default

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((time) => time - 1);
      }, 1000);
    } else if (isActive && timeLeft === 0) {
      setIsActive(false);
      saveSession();
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  const saveSession = async () => {
    const today = getTodayStr();
    if (profile.id) {
      await db.sessions.add({
        profileId: profile.id,
        durationMinutes: sessionType,
        timestamp: Date.now(),
        dateStr: today
      });
    }
  };

  const toggleTimer = () => setIsActive(!isActive);

  const setDuration = (mins: number) => {
    if (!isActive) {
      setSessionType(mins);
      setTimeLeft(mins * 60);
    }
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const progress = 100 - (timeLeft / (sessionType * 60)) * 100;

  return (
    <motion.div 
      initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 25 }}
      className="absolute inset-0 bg-m3-background z-[100] flex flex-col"
    >
      <header className="flex justify-between items-center p-4 pt-6">
        <h1 className="text-xl font-bold text-m3-on-background tracking-tight">Modo Foco</h1>
        <button onClick={onClose} className="p-1.5 rounded-full bg-m3-surface-container-high text-m3-on-surface hover:bg-m3-surface-container-highest transition-colors">
          <X size={20} weight="bold" />
        </button>
      </header>

      <div className="flex-1 p-4 flex flex-col items-center justify-center pb-24">
        <div className="relative w-72 h-72 sm:w-80 sm:h-80 flex items-center justify-center">
          <svg className="absolute inset-0 w-full h-full transform -rotate-90">
            <circle cx="50%" cy="50%" r="45%" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-m3-surface-container" />
            <motion.circle 
              cx="50%" cy="50%" r="45%" 
              stroke="currentColor" 
              strokeWidth="8" 
              fill="transparent" 
              strokeDasharray={2 * Math.PI * 130}
              strokeDashoffset={(2 * Math.PI * 130) * ((100 - progress) / 100)}
              className="text-m3-primary"
              strokeLinecap="round"
            />
          </svg>
          <div className="text-6xl sm:text-7xl font-bold tracking-tighter text-m3-on-background tabular-nums z-10">
            {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
          </div>
        </div>

        <div className="flex gap-4 mt-12 w-full max-w-sm justify-center">
          {[15, 25, 45].map(mins => (
            <button 
              key={mins}
              onClick={() => setDuration(mins)}
              disabled={isActive}
              className={`flex-1 py-3 rounded-2xl font-medium transition-colors ${sessionType === mins ? 'bg-m3-primary-container text-m3-on-primary-container shadow-md' : 'bg-transparent text-m3-on-surface-variant border border-m3-outline/30'} disabled:opacity-50`}
            >
              {mins}m
            </button>
          ))}
        </div>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={toggleTimer}
          className={`mt-12 w-24 h-24 sm:w-28 sm:h-28 rounded-full flex items-center justify-center shadow-2xl ${isActive ? 'bg-m3-error text-m3-on-error' : 'bg-m3-primary text-m3-on-primary'}`}
        >
          {isActive ? <Stop size={40} weight="fill" /> : <Play size={40} weight="fill" className="translate-x-1" />}
        </motion.button>
      </div>
    </motion.div>
  );
}
