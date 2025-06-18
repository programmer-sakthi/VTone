import { getMeals, deleteMealItem, getAllMeals } from './meals';

interface DailyStats {
  date: string;
  totalCalories: number;
  metGoal: boolean;
}

interface WeeklyResult {
  stats: DailyStats[];
  totalDaysMet: number;
}

interface MealItem {
  food_name: string;
  quantity: number;
  unit: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  food_description?: string;
  food_id?: string;
  food_type?: string;
  food_url?: string;
}

interface MealData {
  [key: string]: MealItem[];
}

/**
 * Returns 0 for Monday through 6 for Sunday.
 */
function isoWeekday(date: Date): number {
  return (date.getDay() + 6) % 7;
}

/**
 * Returns a Date at Monday 00:00 local time for the week of the given date.
 */
function getStartOfWeek(date: Date): Date {
  const d = new Date(date); // clone incoming date
  const offset = isoWeekday(d); // 0 = Mon, …, 6 = Sun
  d.setDate(d.getDate() - offset); // rewind to Monday
  d.setHours(0, 0, 0, 0); // clear time
  return d;
}

/**
 * Pads a number <10 with a leading zero.
 */
function pad(n: number): string {
  return n.toString().padStart(2, '0');
}

/**
 * Converts a Date to a local 'YYYY-MM-DD' string.
 */
function toLocalDateString(date: Date): string {
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1); // months are 0‑indexed
  const day = pad(date.getDate()); // local day
  return `${year}-${month}-${day}`;
}

/**
 * Fetches meals and computes daily stats and total days meeting the calorie goal.
 * @param clientId - the client’s ID
 * @param dailyCalorieGoal - the calorie goal per day
 * @returns total number of days this week (Mon→today) where totalCalories >= dailyCalorieGoal
 */
export async function getWeeklyMealStats(
  clientId: string,
  dailyCalorieGoal: number
): Promise<number> {
  const today = new Date();
  const startOfWeek = getStartOfWeek(today);

  let totalDaysMet = 0;

  // iterate from Monday 00:00 local up through today
  for (let iter = new Date(startOfWeek); iter <= today; iter.setDate(iter.getDate() + 1)) {
    const dateStr = toLocalDateString(iter);

    const meals: MealData | null = await getMeals(clientId, dateStr);
    let totalCalories = 0;

    if (meals) {
      for (const mealItems of Object.values(meals)) {
        for (const item of mealItems) {
          totalCalories += item.calories || 0;
        }
      }
    }

    if (totalCalories >= dailyCalorieGoal) {
      totalDaysMet++;
    }
  }

  return totalDaysMet;
}

export async function getTodayTotal(clientId: string, dailyCalorieGoal: number): Promise<boolean> {
  const today = new Date();

  const dateStr = toLocalDateString(today);

  const meals: MealData | null = await getMeals(clientId, dateStr);
  let totalCalories = 0;

  if (meals) {
    for (const mealItems of Object.values(meals)) {
      for (const item of mealItems) {
        totalCalories += item.calories || 0;
      }
    }
  }
  console.log(totalCalories);

  if (totalCalories >= dailyCalorieGoal) {
    return true;
  }

  return false;
}
