import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { UserProfile, db } from '../db';
import { calculateBMR, calculateTDEE, calculateWater } from '../lib/health';
import { ArrowRight, Person, Barbell, Scales, Target, CheckCircle } from '@phosphor-icons/react';

export function OnboardingScreen({ profile, onComplete }: { profile: UserProfile, onComplete: () => void }) {
  const [step, setStep] = useState(1);
  const [sex, setSex] = useState<'M' | 'F'>(profile.sex || 'M');
  const [age, setAge] = useState(profile.age?.toString() || '25');
  const [weight, setWeight] = useState(profile.weight?.toString() || '70');
  const [height, setHeight] = useState(profile.height?.toString() || '170');
  const [targetWeight, setTargetWeight] = useState(profile.targetWeight?.toString() || profile.weight?.toString() || '70');
  const [frequency, setFrequency] = useState(profile.frequency?.toString() || '3');
  const [athleteType, setAthleteType] = useState<'powerlifter' | 'regular' | 'sedentary'>(profile.athleteType || 'regular');

  const handleFinish = async () => {
    const numWeight = Number(weight);
    const numHeight = Number(height);
    const numAge = Number(age);
    const numFreq = Number(frequency);
    const numTarget = Number(targetWeight);

    const bmr = calculateBMR(numWeight, numHeight, numAge, sex);
    const tdee = calculateTDEE(bmr, numFreq);
    const goalWater = calculateWater(numWeight, sex, numFreq);
    
    // Simplistic macro goals (30% protein, 40% carbs, 30% fat)
    const goalProtein = Math.round((tdee * 0.3) / 4);
    const goalCarbs = Math.round((tdee * 0.4) / 4);
    const goalFat = Math.round((tdee * 0.3) / 9);

    await db.profiles.update(profile.id!, {
      sex,
      age: numAge,
      weight: numWeight,
      height: numHeight,
      targetWeight: numTarget,
      frequency: numFreq,
      athleteType,
      goalCalories: Math.round(tdee),
      goalWater,
      goalProtein,
      goalCarbs,
      goalFat,
      onboardingCompleted: true
    });
    onComplete();
  };

  const nextStep = () => setStep(s => Math.min(s + 1, 4));
  const prevStep = () => setStep(s => Math.max(s - 1, 1));

  return (
    <div className="flex flex-col h-full w-full bg-m3-background p-6">
      <div className="flex items-center justify-between mt-8 mb-12">
        <div className="flex gap-2">
          {[1, 2, 3, 4].map(s => (
            <div key={s} className={`h-2 rounded-full transition-all duration-300 ${s === step ? 'w-8 bg-m3-primary' : (s < step ? 'w-4 bg-m3-primary/60' : 'w-4 bg-m3-surface-container')}`} />
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="flex-1 flex flex-col justify-center"
        >
          {step === 1 && (
            <div className="space-y-6">
              <div className="w-16 h-16 bg-m3-primary/10 text-m3-primary rounded-2xl flex items-center justify-center mb-4">
                <Person size={32} weight="fill" />
              </div>
              <h1 className="text-3xl font-bold text-m3-on-background tracking-tight">Sobre você</h1>
              <p className="text-m3-on-surface-variant font-medium">Nos ajude a personalizar suas metas.</p>
              
              <div className="space-y-4 mt-8">
                <div>
                  <label className="text-xs font-bold text-m3-on-surface-variant uppercase tracking-wider mb-2 block">Sexo</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button onClick={() => setSex('M')} className={`py-3 rounded-2xl font-bold transition-colors ${sex === 'M' ? 'bg-m3-primary text-m3-on-primary' : 'bg-m3-surface-container text-m3-on-surface'}`}>Masculino</button>
                    <button onClick={() => setSex('F')} className={`py-3 rounded-2xl font-bold transition-colors ${sex === 'F' ? 'bg-m3-primary text-m3-on-primary' : 'bg-m3-surface-container text-m3-on-surface'}`}>Feminino</button>
                  </div>
                </div>
                <div>
                  <label className="text-xs font-bold text-m3-on-surface-variant uppercase tracking-wider mb-2 block">Idade</label>
                  <input type="number" value={age} onChange={e => setAge(e.target.value)} className="w-full bg-m3-surface-container px-4 py-3 rounded-2xl text-m3-on-surface font-bold outline-none border border-transparent focus:border-m3-primary/50" />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div className="w-16 h-16 bg-m3-primary/10 text-m3-primary rounded-2xl flex items-center justify-center mb-4">
                <Scales size={32} weight="fill" />
              </div>
              <h1 className="text-3xl font-bold text-m3-on-background tracking-tight">Suas Medidas</h1>
              <p className="text-m3-on-surface-variant font-medium">Usamos isso para calcular seu metabolismo.</p>
              
              <div className="space-y-4 mt-8">
                <div>
                  <label className="text-xs font-bold text-m3-on-surface-variant uppercase tracking-wider mb-2 block">Peso Atual (kg)</label>
                  <input type="number" value={weight} onChange={e => setWeight(e.target.value)} className="w-full bg-m3-surface-container px-4 py-3 rounded-2xl text-m3-on-surface font-bold outline-none border border-transparent focus:border-m3-primary/50" />
                </div>
                <div>
                  <label className="text-xs font-bold text-m3-on-surface-variant uppercase tracking-wider mb-2 block">Altura (cm)</label>
                  <input type="number" value={height} onChange={e => setHeight(e.target.value)} className="w-full bg-m3-surface-container px-4 py-3 rounded-2xl text-m3-on-surface font-bold outline-none border border-transparent focus:border-m3-primary/50" />
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div className="w-16 h-16 bg-m3-primary/10 text-m3-primary rounded-2xl flex items-center justify-center mb-4">
                <Barbell size={32} weight="fill" />
              </div>
              <h1 className="text-3xl font-bold text-m3-on-background tracking-tight">Perfil de Atleta</h1>
              <p className="text-m3-on-surface-variant font-medium">Qual das opções melhor descreve sua rotina?</p>
              
              <div className="space-y-4 mt-8">
                <div className="grid grid-cols-1 gap-3">
                  {[
                    { type: 'powerlifter', val: '5', label: 'Eu sou "Powerlifter"?', desc: 'Foco em força extrema, levantamento de peso básico de alta intensidade.' },
                    { type: 'regular', val: '4', label: 'Faço academia normalmente', desc: 'Foco em hipertrofia, saúde geral e treinos regulares semanais.' },
                    { type: 'sedentary', val: '1', label: 'Sou sedentário', desc: 'Sem atividades físicas regulares no momento.' }
                  ].map(opt => (
                    <button 
                      key={opt.type}
                      onClick={() => {
                        setAthleteType(opt.type as any);
                        setFrequency(opt.val);
                      }} 
                      className={`py-4 px-5 rounded-2xl text-left transition-all border ${
                        athleteType === opt.type 
                          ? 'bg-m3-primary/10 border-m3-primary/40 text-m3-primary' 
                          : 'bg-m3-surface-container border-m3-outline/5 text-m3-on-surface hover:bg-m3-surface-container-high'
                      }`}
                    >
                      <span className="font-extrabold text-base block mb-0.5">{opt.label}</span>
                      <span className="text-xs text-m3-on-surface-variant opacity-80 leading-relaxed font-medium block">{opt.desc}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6">
              <div className="w-16 h-16 bg-m3-primary/10 text-m3-primary rounded-2xl flex items-center justify-center mb-4">
                <Target size={32} weight="fill" />
              </div>
              <h1 className="text-3xl font-bold text-m3-on-background tracking-tight">Seu Objetivo</h1>
              <p className="text-m3-on-surface-variant font-medium">Onde você quer chegar?</p>
              
              <div className="space-y-4 mt-8">
                <div>
                  <label className="text-xs font-bold text-m3-on-surface-variant uppercase tracking-wider mb-2 block">Peso Alvo (kg)</label>
                  <input type="number" value={targetWeight} onChange={e => setTargetWeight(e.target.value)} className="w-full bg-m3-surface-container px-4 py-3 rounded-2xl text-m3-on-surface font-bold outline-none border border-transparent focus:border-m3-primary/50" />
                </div>
                
                <div className="bg-m3-surface-container-low p-4 rounded-2xl border border-m3-outline/10 flex items-start gap-3 mt-4">
                  <CheckCircle size={24} weight="fill" className="text-emerald-500 shrink-0" />
                  <p className="text-sm font-medium text-m3-on-surface-variant">
                    Suas metas de calorias e água serão calculadas automaticamente com base nesses dados.
                  </p>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="mt-8 flex justify-between">
        {step > 1 ? (
          <button onClick={prevStep} className="px-6 py-3 font-bold text-m3-on-surface-variant">Voltar</button>
        ) : <div />}
        
        {step < 4 ? (
          <button onClick={nextStep} className="px-6 py-3 bg-m3-primary text-m3-on-primary rounded-2xl font-bold flex items-center gap-2 hover:bg-opacity-90 transition-opacity">
            Avançar <ArrowRight size={18} weight="bold" />
          </button>
        ) : (
          <button onClick={handleFinish} className="px-6 py-3 bg-m3-primary text-m3-on-primary rounded-2xl font-bold flex items-center gap-2 hover:bg-opacity-90 transition-opacity">
            Concluir <CheckCircle size={18} weight="bold" />
          </button>
        )}
      </div>
    </div>
  );
}
