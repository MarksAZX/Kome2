import { useLiveQuery } from './useLiveQuery';
import { db, UserProfile } from '../db';
import { getTodayStr } from '../lib/date';

export function useDailyGoals(profile: UserProfile | null) {
  const today = getTodayStr();
  
  const dailyStatus = useLiveQuery(
    () => profile ? db.dailyStatuses.where('dateStr').equals(today).and((d: any) => d.profileId === profile.id).first() : undefined,
    [profile?.id, today]
  );
  
  const isTrainingDay = dailyStatus?.isTrainingDay ?? false;
  
  if (!profile) {
    return { isTrainingDay, currentGoalCalories: 0, currentGoalProtein: 0, currentGoalCarbs: 0, currentGoalFat: 0, dailyStatus, today };
  }

  const currentGoalCalories = isTrainingDay ? profile.goalCalories : (profile.goalCaloriesRest || profile.goalCalories);
  const currentGoalProtein = isTrainingDay ? profile.goalProtein : (profile.goalProteinRest || profile.goalProtein);
  const currentGoalCarbs = isTrainingDay ? profile.goalCarbs : (profile.goalCarbsRest || profile.goalCarbs);
  const currentGoalFat = isTrainingDay ? profile.goalFat : (profile.goalFatRest || profile.goalFat);

  return { isTrainingDay, currentGoalCalories, currentGoalProtein, currentGoalCarbs, currentGoalFat, dailyStatus, today };
}
