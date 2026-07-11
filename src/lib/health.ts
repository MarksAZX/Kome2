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

export function calculateWater(weight: number, sex: string, frequency: number): number {
  if (!weight) return 0;
  let water = Math.round(weight * 35);
  if (sex === 'M') water += 300;
  water += (frequency * 100);
  return water;
}

export function calculateBMR(weight: number, height: number, age: number, sex: string): number {
  if (!weight || !height || !age) return 0;
  let bmr = (10 * weight) + (6.25 * height) - (5 * age);
  bmr += sex === 'M' ? 5 : -161;
  return bmr;
}

export function calculateTDEE(bmr: number, frequency: number): number {
  if (!bmr) return 0;
  let multiplier = 1.2;
  if (frequency >= 1 && frequency <= 3) multiplier = 1.375;
  else if (frequency >= 4 && frequency <= 5) multiplier = 1.55;
  else if (frequency >= 6) multiplier = 1.725;
  return Math.round(bmr * multiplier);
}

export function calculateDailyPoints(foods: any[], tasks: any[], waterLogs: any[]): number {
  let points = 0;
  if (foods && foods.length > 0) points += 3;
  if (waterLogs && waterLogs.length > 0) points += 1;
  
  if (tasks) {
    tasks.forEach(t => {
      if (t.completed) {
        const title = t.title.toLowerCase();
        if (title.includes('treino') || title.includes('exercício') || title.includes('corrida') || 
            title.includes('academia') || title.includes('caminhada') || title.includes('musculação') ||
            title.includes('yoga') || title.includes('pilates')) {
          points += 3;
        } else {
          points += 1;
        }
      }
    });
  }
  
  return points;
}

export function isValidStreakDay(points: number): boolean {
  return points >= 3;
}
