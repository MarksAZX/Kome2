import { z } from "zod";

export const ProfileSchema = z.object({
  id: z.number().optional(),
  name: z.string().min(1, "O nome é obrigatório"),
  weight: z.number().min(10, "Peso inválido"),
  height: z.number().min(50, "Altura inválida"),
  avatarUrl: z.string().optional(),
  iconName: z.string().optional(),
  goalCalories: z.number().min(500, "Calorias mínimas: 500"),
  goalWater: z.number().min(500, "Água mínima: 500ml"),
  unitWeight: z.enum(["kg", "lbs"]).optional(),
  unitHeight: z.enum(["cm", "in"]).optional(),
  foodLayout: z.array(z.string()).optional(),
  foodWidgetSizes: z.record(z.string(), z.enum(["small", "large"])).optional(),
  homeLayout: z.array(z.string()).optional(),
  statsLayout: z.array(z.string()).optional(),
  homeWidgetSizes: z.record(z.string(), z.enum(["small", "large"])).optional(),
  customMeals: z.array(z.string()).optional(),
  sex: z.enum(["M", "F"]).optional(),
  age: z.number().optional(),
  frequency: z.number().optional(),
  autoCalculateWater: z.boolean().optional(),
  customCupSize: z.number().optional(),
  goalProtein: z.number().optional(),
  goalCarbs: z.number().optional(),
  goalFat: z.number().optional(),
  goalCaloriesRest: z.number().optional(),
  goalProteinRest: z.number().optional(),
  goalCarbsRest: z.number().optional(),
  goalFatRest: z.number().optional(),
  targetWeight: z.number().optional(),
  goalFocusMinutes: z.number().optional(),
  notificationsEnabled: z.boolean().optional(),
});

export type ProfileData = z.infer<typeof ProfileSchema>;

export const FoodSchema = z.object({
  id: z.number().optional(),
  profileId: z.number(),
  dateStr: z.string(),
  mealType: z.string(),
  description: z.string().min(1, "Descrição obrigatória"),
  calories: z.number(),
  protein: z.number().optional(),
  carbs: z.number().optional(),
  fat: z.number().optional(),
  amount: z.number(),
  unit: z.string().optional(),
  timestamp: z.number(),
  fdcId: z.number().optional()
});

export type FoodData = z.infer<typeof FoodSchema>;
