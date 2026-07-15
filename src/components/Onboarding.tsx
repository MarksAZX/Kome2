import { getTodayStr } from "../lib/date";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { db } from "../db";
import { z } from "zod";
import {
  ArrowRight,
  CaretLeft,
  HandWaving,
  UserList,
  Ruler,
  Target,
  TrendDown,
  TrendUp,
  Handshake,
  Plus,
  Minus,
  Scales,
} from "@phosphor-icons/react";
import { calculateBMI, calculateWater, calculateBMR, calculateTDEE } from "../lib/health";

export function Onboarding({
  onBack,
  onComplete,
}: {
  onBack: () => void;
  onComplete: (id: number) => void;
}) {
  const [step, setStep] = useState(1);

  // 2. Estado centralizado
  const BasicInfoSchema = z.object({
    name: z.string().min(2, "Nome deve ter pelo menos 2 caracteres"),
    age: z.number().min(10, "Idade mínima é 10 anos").max(120, "Idade inválida"),
    weight: z.number().min(20, "Peso inválido").max(500, "Peso inválido"),
    height: z.number().min(50, "Altura inválida").max(300, "Altura inválida"),
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [form, setForm] = useState({
    name: "",
    sex: "M" as "M" | "F",
    age: 25,
    weight: 70,
    height: 170,
    frequency: 3,
    goal: "maintain" as "lose" | "maintain" | "gain",
    calories: 2000,
    water: 2500,
  });

  const updateForm = (updates: Partial<typeof form>) => {
    setForm((prev) => ({ ...prev, ...updates }));
  };

  // Cálculos dinâmicos
  useEffect(() => {
    const { weight, height, age, sex, frequency, goal } = form;
    if (weight && height && age) {
      let bmr = calculateBMR(weight, height, age, sex);
      let calcCalories = calculateTDEE(bmr, frequency);
      
      if (goal === "lose") calcCalories -= 500;
      if (goal === "gain") calcCalories += 500;

      let calcWater = calculateWater(weight, sex, frequency);

      updateForm({ calories: calcCalories, water: calcWater });
    }
  }, [form.weight, form.height, form.age, form.sex, form.frequency, form.goal]);

  const handleSave = async () => {
    const id = await db.profiles.add({
      name: form.name,
      sex: form.sex,
      age: form.age,
      frequency: form.frequency,
      weight: form.weight,
      height: form.height,
      iconName: "User", // Removida etapa do avatar (Padrão inicial)
      goalCalories: form.calories,
      goalWater: form.water,
      autoCalculateWater: true,
    });

    const today = getTodayStr();
    await db.tasks.add({
      profileId: id as number,
      title: "Explorar o Kome",
      completed: false,
      category: "personal",
      timestamp: Date.now(),
      dateStr: today,
    });

    onComplete(id as number);
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <motion.div
            key="1"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4 absolute inset-0 pt-8 px-5 overflow-y-auto pb-24 no-scrollbar"
          >
            <HandWaving
              size={28}
              weight="duotone"
              className="text-m3-primary mb-2"
            />
            <h1 className="text-2xl font-bold text-m3-on-background">
              Como podemos te chamar?
            </h1>
            <p className="text-sm text-m3-on-surface-variant mb-6">
              Vamos criar um espaço só seu.
            </p>

            <input
              type="text"
              value={form.name}
              onChange={(e) => updateForm({ name: e.target.value })}
              placeholder="Seu nome"
              className="w-full h-14 bg-m3-surface-container rounded-2xl px-4 text-lg text-m3-on-background outline-none focus:ring-2 focus:ring-m3-primary/50 transition-all"
              autoFocus
            />
          </motion.div>
        );

      case 2:
        return (
          <motion.div
            key="2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6 absolute inset-0 pt-8 px-5 overflow-y-auto pb-24 no-scrollbar"
          >
            <UserList
              size={28}
              weight="duotone"
              className="text-m3-primary mb-2"
            />
            <h1 className="text-2xl font-bold text-m3-on-background">
              Sobre você
            </h1>
            <p className="text-sm text-m3-on-surface-variant">
              Esses dados ajudam a personalizar suas metas.
            </p>

            {/* Sexo (Botões segmentados nativos) */}
            <div className="flex p-1 bg-m3-surface-container-low rounded-2xl">
              <button
                onClick={() => updateForm({ sex: "M" })}
                className={`flex-1 py-3 rounded-[14px] text-sm font-semibold transition-all ${form.sex === "M" ? "bg-m3-primary text-m3-on-primary shadow-sm" : "text-m3-on-surface-variant"}`}
              >
                Masculino
              </button>
              <button
                onClick={() => updateForm({ sex: "F" })}
                className={`flex-1 py-3 rounded-[14px] text-sm font-semibold transition-all ${form.sex === "F" ? "bg-m3-primary text-m3-on-primary shadow-sm" : "text-m3-on-surface-variant"}`}
              >
                Feminino
              </button>
            </div>

            {/* Idade (Stepper em vez de Slider) */}
            <div className="flex items-center justify-between bg-m3-surface-container p-4 rounded-2xl">
              <span className="font-medium text-m3-on-surface">Idade</span>
              <div className="flex items-center gap-4">
                <button
                  onClick={() =>
                    updateForm({ age: Math.max(10, form.age - 1) })
                  }
                  className="p-2 bg-m3-surface-container-high rounded-full active:bg-m3-surface-variant transition-colors"
                >
                  <Minus size={16} weight="bold" />
                </button>
                <span className="w-8 text-center text-xl font-bold">
                  {form.age}
                </span>
                <button
                  onClick={() =>
                    updateForm({ age: Math.min(100, form.age + 1) })
                  }
                  className="p-2 bg-m3-surface-container-high rounded-full active:bg-m3-surface-variant transition-colors"
                >
                  <Plus size={16} weight="bold" />
                </button>
              </div>
            </div>
          </motion.div>
        );

      case 3:
        const bmiData =
          form.weight && form.height
            ? calculateBMI(form.weight, form.height)
            : null;
        return (
          <motion.div
            key="3"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4 absolute inset-0 pt-8 px-5 overflow-y-auto pb-24 no-scrollbar"
          >
            <Ruler
              size={28}
              weight="duotone"
              className="text-m3-primary mb-2"
            />
            <h1 className="text-2xl font-bold text-m3-on-background">
              Suas medidas
            </h1>

            {/* Peso com Input Numérico Nativo */}
            <div className="flex items-center bg-m3-surface-container p-4 rounded-2xl">
              <span className="flex-1 font-medium text-m3-on-surface">
                Peso (kg)
              </span>
              <input
                type="number"
                inputMode="decimal"
                value={form.weight || ""}
                onChange={(e) => updateForm({ weight: Number(e.target.value) })}
                className="w-20 bg-transparent text-right text-xl font-bold text-m3-on-background outline-none"
              />
            </div>

            {/* Altura com Input Numérico Nativo */}
            <div className="flex items-center bg-m3-surface-container p-4 rounded-2xl">
              <span className="flex-1 font-medium text-m3-on-surface">
                Altura (cm)
              </span>
              <input
                type="number"
                inputMode="numeric"
                value={form.height || ""}
                onChange={(e) => updateForm({ height: Number(e.target.value) })}
                className="w-20 bg-transparent text-right text-xl font-bold text-m3-on-background outline-none"
              />
            </div>

            {/* Feedback Visual do IMC Menor e mais limpo */}
            {bmiData && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-m3-surface-container-low p-4 rounded-2xl flex items-center justify-between border border-m3-surface-variant/30"
              >
                <div className="flex items-center gap-2">
                  <Scales
                    size={20}
                    className={bmiData.color}
                    weight="duotone"
                  />
                  <span className="text-sm font-medium text-m3-on-surface-variant">
                    IMC {bmiData.bmi}
                  </span>
                </div>
                <span className={`text-sm font-bold ${bmiData.color}`}>
                  {bmiData.label}
                </span>
              </motion.div>
            )}
          </motion.div>
        );

      case 4:
        return (
          <motion.div
            key="4"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6 absolute inset-0 pt-8 px-5 overflow-y-auto pb-24 no-scrollbar"
          >
            <Target
              size={28}
              weight="duotone"
              className="text-m3-primary mb-2"
            />
            <h1 className="text-2xl font-bold text-m3-on-background">
              Rotina e Metas
            </h1>

            {/* Frequência (Stepper Nativo) */}
            <div className="flex items-center justify-between bg-m3-surface-container p-4 rounded-2xl">
              <div>
                <span className="block font-medium text-m3-on-surface">
                  Treinos por semana
                </span>
                <span className="text-xs text-m3-on-surface-variant">
                  0 a 7 dias
                </span>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() =>
                    updateForm({ frequency: Math.max(0, form.frequency - 1) })
                  }
                  className="p-2 bg-m3-surface-container-high rounded-full"
                >
                  <Minus size={16} />
                </button>
                <span className="w-6 text-center text-lg font-bold">
                  {form.frequency}
                </span>
                <button
                  onClick={() =>
                    updateForm({ frequency: Math.min(7, form.frequency + 1) })
                  }
                  className="p-2 bg-m3-surface-container-high rounded-full"
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>

            {/* Objetivos Compactos */}
            <div className="space-y-2">
              <span className="text-sm font-medium text-m3-on-surface-variant px-1">
                Seu objetivo principal
              </span>

              <button
                onClick={() => updateForm({ goal: "lose" })}
                className={`w-full p-4 rounded-2xl text-left border-2 transition-all flex items-center gap-3 ${form.goal === "lose" ? "border-m3-primary bg-m3-primary/10" : "border-transparent bg-m3-surface-container"}`}
              >
                <TrendDown
                  size={20}
                  className={
                    form.goal === "lose"
                      ? "text-m3-primary"
                      : "text-m3-on-surface-variant"
                  }
                />
                <span
                  className={`font-semibold text-sm ${form.goal === "lose" ? "text-m3-primary" : "text-m3-on-surface"}`}
                >
                  Perder Peso
                </span>
              </button>

              <button
                onClick={() => updateForm({ goal: "maintain" })}
                className={`w-full p-4 rounded-2xl text-left border-2 transition-all flex items-center gap-3 ${form.goal === "maintain" ? "border-m3-primary bg-m3-primary/10" : "border-transparent bg-m3-surface-container"}`}
              >
                <Handshake
                  size={20}
                  className={
                    form.goal === "maintain"
                      ? "text-m3-primary"
                      : "text-m3-on-surface-variant"
                  }
                />
                <span
                  className={`font-semibold text-sm ${form.goal === "maintain" ? "text-m3-primary" : "text-m3-on-surface"}`}
                >
                  Manter Peso
                </span>
              </button>

              <button
                onClick={() => updateForm({ goal: "gain" })}
                className={`w-full p-4 rounded-2xl text-left border-2 transition-all flex items-center gap-3 ${form.goal === "gain" ? "border-m3-primary bg-m3-primary/10" : "border-transparent bg-m3-surface-container"}`}
              >
                <TrendUp
                  size={20}
                  className={
                    form.goal === "gain"
                      ? "text-m3-primary"
                      : "text-m3-on-surface-variant"
                  }
                />
                <span
                  className={`font-semibold text-sm ${form.goal === "gain" ? "text-m3-primary" : "text-m3-on-surface"}`}
                >
                  Ganhar Massa
                </span>
              </button>
            </div>

            {/* Resumo Discreto das Metas calculadas */}
            <div className="bg-m3-primary/10 p-4 rounded-2xl flex justify-around items-center">
              <div className="text-center">
                <span className="block text-xs text-m3-on-surface-variant uppercase font-bold">
                  Calorias
                </span>
                <span className="text-lg font-black text-m3-primary">
                  {form.calories}
                </span>
              </div>
              <div className="w-px h-8 bg-m3-primary/20"></div>
              <div className="text-center">
                <span className="block text-xs text-m3-on-surface-variant uppercase font-bold">
                  Água (ml)
                </span>
                <span className="text-lg font-black text-blue-500">
                  {form.water}
                </span>
              </div>
            </div>
          </motion.div>
        );
    }
  };

  return (
    <div className="flex flex-col h-full bg-m3-background relative overflow-hidden">
      {/* App Bar Minimalista */}
      <div className="h-14 flex items-center px-2 z-20 shrink-0">
        {step > 1 && (
          <button
            onClick={() => setStep(step - 1)}
            className="p-2 text-m3-on-surface-variant hover:bg-m3-surface-container rounded-full transition-colors"
          >
            <CaretLeft size={24} />
          </button>
        )}
      </div>

      {/* Conteúdo com posicionamento Absolute para animações fluidas */}
      <div className="flex-1 relative">
        <AnimatePresence mode="wait">{renderStep()}</AnimatePresence>
      </div>

      {/* Bottom Bar estilo Nativo Android (Em vez de botões gigantes na tela toda) */}
      <div className="p-4 bg-m3-background border-t border-m3-surface-container shrink-0 z-20 flex items-center justify-between safe-area-bottom">
        <div className="flex gap-1.5 px-2">
          {[1, 2, 3, 4].map((s) => (
            <div
              key={s}
              className={`h-1.5 rounded-full transition-all duration-300 ${step === s ? "w-6 bg-m3-primary" : step > s ? "w-2 bg-m3-primary/40" : "w-2 bg-m3-surface-container-highest"}`}
            />
          ))}
        </div>

        <button
          onClick={() => {
            if (step < 4) setStep(step + 1);
            else handleSave();
          }}
          disabled={
            (step === 1 && !form.name.trim()) ||
            (step === 3 && (!form.weight || !form.height))
          }
          className="h-12 px-6 bg-m3-primary text-m3-on-primary rounded-full text-sm font-bold flex items-center gap-2 disabled:opacity-50 transition-transform active:scale-95"
        >
          {step < 4 ? "Avançar" : "Concluir"}
          {step < 4 && <ArrowRight size={18} weight="bold" />}
        </button>
      </div>
    </div>
  );
}
