import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function calculateBMI(weight: number, height: number, unitW = 'kg', unitH = 'cm'): { bmi: number, label: string, color: string } {
  if (!weight || !height) return { bmi: 0, label: 'N/A', color: 'text-m3-on-surface-variant' };
  
  let w = weight;
  let h = height;
  
  if (unitW === 'lbs') w = weight * 0.453592;
  if (unitH === 'in') h = height * 2.54;
  
  const heightM = h / 100;
  const bmi = w / (heightM * heightM);
  let label = 'Normal';
  let color = 'text-m3-primary';
  if (bmi < 18.5) { label = 'Abaixo do peso'; color = 'text-blue-400'; }
  else if (bmi >= 25 && bmi < 30) { label = 'Sobrepeso'; color = 'text-orange-400'; }
  else if (bmi >= 30) { label = 'Obesidade'; color = 'text-m3-error'; }
  return { bmi: Math.round(bmi * 10) / 10, label, color };
}
