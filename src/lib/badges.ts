export interface LoadBadge {
  name: string;
  icon: string;
  minWeight: number;
  maxWeight: number;
  bg: string;
  color: string;
  border: string;
  glow?: string;
}

export const WEIGHT_BADGES: LoadBadge[] = [
  {
    name: "Peso Corporal",
    icon: "User",
    minWeight: 0,
    maxWeight: 0,
    bg: "bg-m3-surface-container-high/50",
    color: "text-m3-on-surface-variant",
    border: "border-m3-outline/20",
  },
  {
    name: "Frango",
    icon: "Egg",
    minWeight: 1,
    maxWeight: 15,
    bg: "bg-teal-500/10",
    color: "text-teal-400",
    border: "border-teal-500/20",
  },
  {
    name: "Frangolino",
    icon: "Feather",
    minWeight: 16,
    maxWeight: 35,
    bg: "bg-slate-500/15",
    color: "text-slate-300",
    border: "border-slate-500/30",
  },
  {
    name: "Franzino",
    icon: "Bone",
    minWeight: 36,
    maxWeight: 60,
    bg: "bg-amber-600/15",
    color: "text-amber-400",
    border: "border-amber-600/30",
  },
  {
    name: "Fortinho",
    icon: "Flame",
    minWeight: 61,
    maxWeight: 90,
    bg: "bg-orange-500/15",
    color: "text-orange-400",
    border: "border-orange-500/40",
    glow: "shadow-[0_0_8px_rgba(249,115,22,0.2)]",
  },
  {
    name: "Forte",
    icon: "Lightning",
    minWeight: 91,
    maxWeight: 120,
    bg: "bg-fuchsia-500/15",
    color: "text-fuchsia-400",
    border: "border-fuchsia-500/40",
    glow: "shadow-[0_0_12px_rgba(217,70,239,0.25)]",
  },
  {
    name: "Gigante",
    icon: "Sparkle",
    minWeight: 121,
    maxWeight: 160,
    bg: "bg-red-500/15",
    color: "text-red-400",
    border: "border-red-500/50",
    glow: "shadow-[0_0_16px_rgba(239,68,68,0.3)]",
  },
  {
    name: "Lenda Indomável",
    icon: "Crown",
    minWeight: 161,
    maxWeight: 9999,
    bg: "bg-gradient-to-r from-yellow-500/20 via-amber-500/20 to-orange-500/20",
    color: "text-yellow-300",
    border: "border-yellow-400/50",
    glow: "shadow-[0_0_20px_rgba(234,179,8,0.4)] animate-pulse",
  },
];

export function getWeightBadge(weight: number): LoadBadge {
  if (weight <= 0) return WEIGHT_BADGES[0];
  const badge = WEIGHT_BADGES.find(b => weight >= b.minWeight && weight <= b.maxWeight);
  return badge || WEIGHT_BADGES[WEIGHT_BADGES.length - 1];
}

export interface Achievement {
  id: string;
  title: string;
  desc: string;
  xpReward: number;
  icon: string;
  type: 'volume' | 'sets' | 'weight' | 'days';
  conditionValue: number;
}

export const LIST_ACHIEVEMENTS: Achievement[] = [
  {
    id: "first_set",
    title: "Primeira Série",
    desc: "Anotou sua primeira série de exercícios",
    xpReward: 50,
    icon: "Flower",
    type: "sets",
    conditionValue: 1,
  },
  {
    id: "weight_30",
    title: "Cavaleiro do Aço",
    desc: "Pegou 30 kg ou mais em qualquer exercício",
    xpReward: 100,
    icon: "Medal",
    type: "weight",
    conditionValue: 30,
  },
  {
    id: "weight_60",
    title: "Mestre da Sobrecarga",
    desc: "Anotou uma carga de 60 kg ou mais",
    xpReward: 200,
    icon: "Flame",
    type: "weight",
    conditionValue: 60,
  },
  {
    id: "weight_100",
    title: "Força Absoluta",
    desc: "Alcançou a marca mítica de 100 kg ou mais",
    xpReward: 500,
    icon: "Crown",
    type: "weight",
    conditionValue: 100,
  },
  {
    id: "volume_1000",
    title: "1 Tonelada",
    desc: "Soma total de volume levantado hoje atingiu 1000 kg",
    xpReward: 150,
    icon: "Package",
    type: "volume",
    conditionValue: 1000,
  },
  {
    id: "volume_3000",
    title: "Hércules Moderno",
    desc: "Soma total de volume levantado hoje atingiu 3000 kg",
    xpReward: 350,
    icon: "Globe",
    type: "volume",
    conditionValue: 3000,
  },
  {
    id: "exercises_5",
    title: "Treino Completo",
    desc: "Fez pelo menos 5 exercícios diferentes em um dia",
    xpReward: 150,
    icon: "Trophy",
    type: "sets",
    conditionValue: 5,
  }
];


