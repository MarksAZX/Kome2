import { useState, useEffect } from 'react';
import type { ElementType } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { db } from '../db';
import { ArrowRight, CaretLeft, ImageSquare, User, Alien, Cat, Dog, Robot, Smiley, Ghost, Star, Flower, Fire, HandWaving, Ruler, TrendDown, TrendUp, Handshake, Scales } from '@phosphor-icons/react';
import { calculateBMI } from '../lib/utils';

export const AVATAR_ICONS: Record<string, { icon: ElementType, color: string, bg: string }> = {
  User: { icon: User, color: 'text-blue-500', bg: 'bg-blue-500/10' },
  Alien: { icon: Alien, color: 'text-green-500', bg: 'bg-green-500/10' },
  Cat: { icon: Cat, color: 'text-orange-400', bg: 'bg-orange-400/10' },
  Dog: { icon: Dog, color: 'text-amber-600', bg: 'bg-amber-600/10' },
  Robot: { icon: Robot, color: 'text-cyan-400', bg: 'bg-cyan-400/10' },
  Smiley: { icon: Smiley, color: 'text-yellow-400', bg: 'bg-yellow-400/10' },
  Ghost: { icon: Ghost, color: 'text-purple-400', bg: 'bg-purple-400/10' },
  Star: { icon: Star, color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
  Flower: { icon: Flower, color: 'text-pink-400', bg: 'bg-pink-400/10' },
  Fire: { icon: Fire, color: 'text-red-500', bg: 'bg-red-500/10' }
};

export function Onboarding({ onBack, onComplete }: { onBack: () => void, onComplete: (id: number) => void }) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [avatarType, setAvatarType] = useState<'icon' | 'url'>('icon');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('User');
  const [goal, setGoal] = useState<'lose' | 'maintain' | 'gain'>('maintain');
  const [goalCalories, setGoalCalories] = useState('2000');

  useEffect(() => {
    if (weight && height) {
      const w = Number(weight) || 0;
      const tdee = Math.round(w * 22 * 1.55);
      let calculated = tdee;
      if (goal === 'lose') calculated -= 500;
      if (goal === 'gain') calculated += 500;
      setGoalCalories(calculated.toString());
    }
  }, [weight, height, goal]);

  const handleSave = async () => {
    const id = await db.profiles.add({
      name,
      weight: Number(weight) || 0,
      height: Number(height) || 0,
      avatarUrl: avatarType === 'url' ? avatarUrl : undefined,
      iconName: avatarType === 'icon' ? selectedIcon : undefined,
      goalCalories: Number(goalCalories) || 2000,
      goalWater: 2000
    });
    
    const today = new Date().toISOString().split('T')[0];
    await db.tasks.add({
      profileId: id as number,
      title: 'Explorar o Kome',
      completed: false,
      category: 'personal',
      timestamp: Date.now(),
      dateStr: today
    });

    onComplete(id as number);
  };

  const renderStep = () => {
    switch(step) {
      case 1:
        return (
          <motion.div key="1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8 absolute inset-0 pt-20 px-6">
            <div className="w-16 h-16 bg-m3-tertiary-container text-m3-on-tertiary-container rounded-full flex items-center justify-center mb-6 shadow-sm">
              <HandWaving size={32} weight="duotone" />
            </div>
            <h1 className="text-4xl font-bold text-m3-on-background leading-tight tracking-tight">Como podemos te chamar?</h1>
            <p className="text-m3-on-surface-variant text-lg">Vamos criar um espaço totalmente seu.</p>
            <input 
              type="text" 
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Digite seu nome..."
              className="w-full bg-m3-surface-container-highest rounded-[28px] px-6 py-5 text-2xl font-medium text-m3-on-background outline-none focus:ring-4 focus:ring-m3-primary/30 transition-all border border-transparent focus:border-m3-primary"
              autoFocus
            />
          </motion.div>
        );
      case 2:
        const bmiData = calculateBMI(Number(weight), Number(height));
        return (
          <motion.div key="2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8 absolute inset-0 pt-20 px-6">
            <div className="w-16 h-16 bg-m3-secondary-container text-m3-on-secondary-container rounded-full flex items-center justify-center mb-6 shadow-sm">
              <Ruler size={32} weight="duotone" />
            </div>
            <h1 className="text-4xl font-bold text-m3-on-background leading-tight tracking-tight">Suas medidas</h1>
            <p className="text-m3-on-surface-variant text-lg">Precisamos disso para calcular seu metabolismo basal com precisão.</p>
            
            <div className="flex gap-4">
              <div className="flex-1 bg-m3-surface-container p-4 rounded-3xl">
                <label className="text-xs font-bold text-m3-on-surface-variant mb-2 block uppercase tracking-wider">Peso (kg)</label>
                <input type="number" value={weight} onChange={e => setWeight(e.target.value)} placeholder="0.0" className="w-full bg-m3-surface-container-highest rounded-2xl px-4 py-3 text-2xl font-black text-m3-on-background outline-none focus:ring-2 focus:ring-m3-primary transition-all" />
              </div>
              <div className="flex-1 bg-m3-surface-container p-4 rounded-3xl">
                <label className="text-xs font-bold text-m3-on-surface-variant mb-2 block uppercase tracking-wider">Altura (cm)</label>
                <input type="number" value={height} onChange={e => setHeight(e.target.value)} placeholder="0" className="w-full bg-m3-surface-container-highest rounded-2xl px-4 py-3 text-2xl font-black text-m3-on-background outline-none focus:ring-2 focus:ring-m3-primary transition-all" />
              </div>
            </div>

            {weight && height && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-gradient-to-br from-m3-surface-container-high to-m3-surface-container p-5 rounded-3xl shadow-sm border border-m3-outline/10">
                <div className="flex items-center gap-3 mb-2">
                  <div className={`p-2 rounded-xl bg-m3-surface ${bmiData.color}`}>
                    <Scales size={20} weight="fill" />
                  </div>
                  <span className="text-m3-on-surface-variant text-sm font-bold uppercase tracking-wider">Seu IMC Atual</span>
                </div>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-4xl font-black text-m3-on-background">{bmiData.bmi}</span>
                  <span className={`font-bold text-lg ${bmiData.color}`}>{bmiData.label}</span>
                </div>
              </motion.div>
            )}
          </motion.div>
        );
      case 3:
        return (
          <motion.div key="3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6 absolute inset-0 pt-20 px-6 overflow-y-auto pb-32 no-scrollbar">
            <h1 className="text-4xl font-bold text-m3-on-background leading-tight tracking-tight">Sua identidade</h1>
            <p className="text-m3-on-surface-variant text-lg">Escolha como você quer ser visto.</p>
            
            <div className="flex gap-4 mb-4 p-1 bg-m3-surface-container-low rounded-3xl">
              <button onClick={() => setAvatarType('icon')} className={`flex-1 py-3 rounded-[20px] font-bold text-sm transition-all ${avatarType === 'icon' ? 'bg-m3-primary text-m3-on-primary shadow-sm' : 'text-m3-on-surface-variant hover:text-m3-on-background'}`}>
                Ícones
              </button>
              <button onClick={() => setAvatarType('url')} className={`flex-1 py-3 rounded-[20px] font-bold text-sm transition-all ${avatarType === 'url' ? 'bg-m3-primary text-m3-on-primary shadow-sm' : 'text-m3-on-surface-variant hover:text-m3-on-background'}`}>
                Link (URL)
              </button>
            </div>

            {avatarType === 'icon' && (
              <div className="grid grid-cols-4 gap-4">
                {Object.entries(AVATAR_ICONS).map(([name, { icon: Icon, color, bg }]) => (
                  <button 
                    key={name}
                    onClick={() => setSelectedIcon(name)}
                    className={`aspect-square rounded-[24px] flex items-center justify-center transition-all duration-300 ${selectedIcon === name ? `${bg} shadow-lg shadow-${color.split('-')[1]}-500/30 scale-110 border border-${color.split('-')[1]}-500/50` : 'bg-m3-surface-container-high text-m3-on-surface-variant hover:bg-m3-surface-container-highest hover:scale-105'}`}
                  >
                    <Icon size={36} weight={selectedIcon === name ? "fill" : "duotone"} className={selectedIcon === name ? color : ''} />
                  </button>
                ))}
              </div>
            )}

            {avatarType === 'url' && (
              <div className="space-y-4">
                <input 
                  type="url" 
                  value={avatarUrl}
                  onChange={e => setAvatarUrl(e.target.value)}
                  placeholder="Cole a URL da imagem aqui"
                  className="w-full bg-m3-surface-container-highest rounded-3xl px-6 py-5 text-m3-on-background outline-none focus:ring-4 focus:ring-m3-primary/30 border border-transparent focus:border-m3-primary transition-all"
                />
                
                {avatarUrl && (
                  <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex justify-center mt-8">
                    <div className="p-2 bg-m3-surface-container rounded-full shadow-2xl">
                      <img src={avatarUrl} alt="Preview" className="w-40 h-40 rounded-full object-cover border-4 border-m3-background" onError={(e) => { e.currentTarget.src = ''; setAvatarUrl(''); }} />
                    </div>
                  </motion.div>
                )}
              </div>
            )}
          </motion.div>
        );
      case 4:
        return (
          <motion.div key="4" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8 absolute inset-0 pt-20 px-6 overflow-y-auto pb-32 no-scrollbar">
            <h1 className="text-4xl font-bold text-m3-on-background leading-tight tracking-tight">Suas Metas</h1>
            <p className="text-m3-on-surface-variant text-lg">Qual seu principal objetivo agora?</p>
            
            <div className="flex flex-col gap-4">
              <button onClick={() => setGoal('lose')} className={`p-5 rounded-[28px] text-left border-2 transition-all flex items-center gap-4 ${goal === 'lose' ? 'border-m3-primary bg-m3-primary/10 text-m3-on-background' : 'border-transparent bg-m3-surface-container text-m3-on-surface-variant hover:bg-m3-surface-container-high'}`}>
                <div className={`p-3 rounded-full ${goal === 'lose' ? 'bg-m3-primary text-m3-on-primary shadow-sm' : 'bg-m3-surface-container-highest'}`}>
                  <TrendDown size={24} weight={goal === 'lose' ? 'bold' : 'duotone'} />
                </div>
                <div>
                  <span className="font-bold block text-lg">Perder Peso</span>
                  <span className="text-sm opacity-80">Déficit calórico saudável</span>
                </div>
              </button>
              
              <button onClick={() => setGoal('maintain')} className={`p-5 rounded-[28px] text-left border-2 transition-all flex items-center gap-4 ${goal === 'maintain' ? 'border-m3-primary bg-m3-primary/10 text-m3-on-background' : 'border-transparent bg-m3-surface-container text-m3-on-surface-variant hover:bg-m3-surface-container-high'}`}>
                <div className={`p-3 rounded-full ${goal === 'maintain' ? 'bg-m3-primary text-m3-on-primary shadow-sm' : 'bg-m3-surface-container-highest'}`}>
                  <Handshake size={24} weight={goal === 'maintain' ? 'bold' : 'duotone'} />
                </div>
                <div>
                  <span className="font-bold block text-lg">Manter o Peso</span>
                  <span className="text-sm opacity-80">Equilíbrio energético diário</span>
                </div>
              </button>
              
              <button onClick={() => setGoal('gain')} className={`p-5 rounded-[28px] text-left border-2 transition-all flex items-center gap-4 ${goal === 'gain' ? 'border-m3-primary bg-m3-primary/10 text-m3-on-background' : 'border-transparent bg-m3-surface-container text-m3-on-surface-variant hover:bg-m3-surface-container-high'}`}>
                <div className={`p-3 rounded-full ${goal === 'gain' ? 'bg-m3-primary text-m3-on-primary shadow-sm' : 'bg-m3-surface-container-highest'}`}>
                  <TrendUp size={24} weight={goal === 'gain' ? 'bold' : 'duotone'} />
                </div>
                <div>
                  <span className="font-bold block text-lg">Ganhar Massa</span>
                  <span className="text-sm opacity-80">Superávit para hipertrofia</span>
                </div>
              </button>
            </div>

            <div className="bg-m3-surface-container p-6 rounded-[32px] mt-4 border border-m3-outline/5 shadow-sm">
              <label className="text-xs text-m3-on-surface-variant font-bold mb-4 block uppercase tracking-wider">Meta Diária de Calorias</label>
              <div className="flex items-center gap-3">
                <input 
                  type="number" 
                  value={goalCalories}
                  onChange={e => setGoalCalories(e.target.value)}
                  className="w-full bg-m3-surface-container-highest rounded-[20px] px-6 py-4 text-4xl font-black text-m3-on-background outline-none focus:ring-2 focus:ring-m3-primary transition-all"
                />
                <span className="text-m3-on-surface-variant font-bold text-lg">kcal</span>
              </div>
            </div>
          </motion.div>
        );
    }
  };

  return (
    <div className="flex flex-col h-full bg-m3-background relative overflow-hidden rounded-inherit">
      <div className="absolute top-0 left-0 right-0 h-20 flex items-center px-4 z-20">
        {step > 1 && (
          <button onClick={() => setStep(step - 1)} className="p-3 text-m3-on-surface-variant hover:text-m3-on-background rounded-full bg-m3-surface-container-low hover:bg-m3-surface-container transition-colors shadow-sm">
            <CaretLeft size={24} weight="bold" />
          </button>
        )}
      </div>

      <div className="flex-1 relative">
        <AnimatePresence mode="wait">
          {renderStep()}
        </AnimatePresence>
      </div>

      <div className="p-6 pb-8 z-10 bg-gradient-to-t from-m3-background via-m3-background to-transparent relative">
        <div className="flex justify-center gap-2 mb-6">
          {[1,2,3,4].map(s => (
            <div key={s} className={`h-2 rounded-full transition-all duration-300 ${step === s ? 'w-8 bg-m3-primary' : step > s ? 'w-4 bg-m3-primary/30' : 'w-4 bg-m3-surface-container-high'}`} />
          ))}
        </div>
        <button 
          onClick={() => {
            if (step < 4) setStep(step + 1);
            else handleSave();
          }}
          disabled={(step === 1 && !name.trim()) || (step === 2 && (!weight || !height)) || (step === 3 && avatarType === 'url' && !avatarUrl)}
          className="w-full h-16 bg-m3-primary text-m3-on-primary rounded-[24px] text-xl font-bold flex items-center justify-center gap-2 disabled:opacity-50 transition-all shadow-lg shadow-m3-primary/20 active:scale-[0.98]"
        >
          {step < 4 ? 'Continuar' : 'Começar Agora'} <ArrowRight size={24} weight="bold" />
        </button>
      </div>
    </div>
  );
}
