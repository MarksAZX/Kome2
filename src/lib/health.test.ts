import { describe, it, expect } from 'vitest';
import { calculateBMI, calculateWater, calculateBMR, calculateTDEE, calculateDailyPoints, isValidStreakDay } from './health';

describe('Health Calculations', () => {
  it('should calculate BMI correctly', () => {
    const result = calculateBMI(70, 175);
    expect(result.bmi).toBe(22.9);
    expect(result.label).toBe('Normal');

    const resultObese = calculateBMI(100, 175);
    expect(resultObese.bmi).toBe(32.7);
    expect(resultObese.label).toBe('Obesidade');
  });

  it('should calculate Water correctly', () => {
    // base: 70 * 35 = 2450. Sex = M (+300) = 2750. freq = 3 (+300) = 3050
    const water = calculateWater(70, 'M', 3);
    expect(water).toBe(3050);

    const waterF = calculateWater(60, 'F', 0);
    expect(waterF).toBe(2100);
  });

  it('should calculate BMR correctly', () => {
    // 10*70 + 6.25*175 - 5*30 + 5 = 700 + 1093.75 - 150 + 5 = 1648.75
    const bmrM = calculateBMR(70, 175, 30, 'M');
    expect(bmrM).toBe(1648.75);
  });

  it('should calculate TDEE correctly', () => {
    const tdee = calculateTDEE(1648.75, 4);
    // multiplier = 1.55 => 1648.75 * 1.55 = 2555.5625 => round = 2556
    expect(tdee).toBe(2556);
  });

  it('should calculate Daily Points correctly', () => {
    const foods = [{ id: 1 }];
    const tasks = [
      { completed: true, category: 'fitness' },
      { completed: true, category: 'diet' },
      { completed: false, category: 'fitness' }
    ];
    const waterLogs = [{ id: 1 }];
    const points = calculateDailyPoints(foods, tasks, waterLogs);
    // foods: 3, water: 1, fitness: 3, diet: 1 = 8
    expect(points).toBe(8);
  });

  it('should determine valid streak day', () => {
    expect(isValidStreakDay(3)).toBe(true);
    expect(isValidStreakDay(2)).toBe(false);
  });
});
