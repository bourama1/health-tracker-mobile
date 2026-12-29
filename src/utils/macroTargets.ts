// Same calculation as src/utils/macroTargets.js in the web app
export type NutritionProfile = {
  sex: 'male' | 'female';
  birth_year: number;
  height_cm: number;
  activity: number;
  goal_kg_week: number;
  protein_per_kg: number;
  fat_share: number;
};

const KCAL_PER_KG_FAT = 7700;
const LOWEST_KCAL = { male: 1500, female: 1200 };

/**
 * Daily calories (Mifflin-St Jeor formula x activity, plus or minus the goal)
 * and macros: protein by body weight, the calories left split into fat and
 * carbs. Null without a weight or profile.
 */
export const macroTargets = (
  weightKg?: number | null,
  profile?: NutritionProfile | null
) => {
  if (!weightKg || !(weightKg > 0) || !profile) return null;
  const { sex, activity, goal_kg_week, protein_per_kg, fat_share } = profile;
  const age = new Date().getFullYear() - profile.birth_year;
  const resting =
    10 * weightKg +
    6.25 * profile.height_cm -
    5 * age +
    (sex === 'male' ? 5 : -161);
  const maintenance = resting * activity;
  const wanted = maintenance + (goal_kg_week * KCAL_PER_KG_FAT) / 7;
  const calories = Math.max(wanted, LOWEST_KCAL[sex]);
  const protein = Math.min(protein_per_kg * weightKg, calories / 4);
  const rest = calories - protein * 4;
  const targets = {
    maintenance: Math.round(maintenance),
    calories: Math.round(calories),
    protein: Math.round(protein),
    carbohydrates: Math.round((rest * (1 - fat_share / 100)) / 4),
    fat: Math.round((rest * fat_share) / 100 / 9),
    raised: calories > wanted, // the goal asked for less than is sensible
  };
  return Number.isFinite(targets.calories + targets.protein + targets.fat)
    ? targets
    : null;
};
