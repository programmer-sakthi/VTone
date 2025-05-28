import { addDays, format, getDate, getMonth, getYear, startOfWeek, subDays } from 'date-fns';

interface WeightProgressData {
  [key: string]: number;
  average: number;
}

interface ProcessedData {
  labels: string[];
  values: number[];
}

interface MonthData {
  [key: string]: WeightProgressData;
}

// Helper function to get month key
const getMonthKey = (date: Date): string => {
  return format(date, 'MMMM yyyy').toLowerCase();
};

// Helper function to find closest available weight
const findClosestWeight = (date: Date, monthData: MonthData): number | null => {
  const currentMonthKey = getMonthKey(date);
  const prevMonthKey = getMonthKey(subDays(date, 1));
  
  // Check current month
  if (monthData[currentMonthKey]) {
    const day = getDate(date).toString();
    if (monthData[currentMonthKey][day]) {
      return monthData[currentMonthKey][day];
    }
  }
  
  // Check previous month
  if (monthData[prevMonthKey]) {
    const prevMonth = subDays(date, 1);
    const prevDay = getDate(prevMonth).toString();
    if (monthData[prevMonthKey][prevDay]) {
      return monthData[prevMonthKey][prevDay];
    }
  }
  
  return null;
};

export const processWeeklyData = (
  currentDate: Date,
  monthData: MonthData
): ProcessedData => {
  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 }); // Start on Monday
  const labels: string[] = [];
  const values: number[] = [];

  for (let i = 0; i < 7; i++) {
    const date = addDays(weekStart, i);
    labels.push(format(date, 'EEE'));
    
    const weight = findClosestWeight(date, monthData);
    if (weight !== null) {
      values.push(weight);
    } else {
      // If no weight found, use the last available weight
      const lastWeight = values[values.length - 1];
      values.push(lastWeight || 0);
    }
  }

  return { labels, values };
};

export const processMonthlyData = (
  currentDate: Date,
  monthData: MonthData
): ProcessedData => {
  const monthKey = getMonthKey(currentDate);
  const daysInMonth = new Date(
    getYear(currentDate),
    getMonth(currentDate) + 1,
    0
  ).getDate();

  const labels: string[] = [];
  const values: number[] = [];

  // Get data for current month
  const currentMonthData = monthData[monthKey] || {};
  
  // Calculate averages for each day
  for (let day = 1; day <= daysInMonth; day++) {
    labels.push(day.toString());
    
    const dayStr = day.toString();
    if (currentMonthData[dayStr]) {
      values.push(currentMonthData[dayStr]);
    } else {
      // If no weight for this day, use the last available weight
      const lastWeight = values[values.length - 1];
      values.push(lastWeight || 0);
    }
  }

  return { labels, values };
};

export const processYearlyData = (
  currentYear: number,
  monthData: MonthData
): ProcessedData => {
  const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const values: number[] = [];

  for (let month = 0; month < 12; month++) {
    const date = new Date(currentYear, month, 1);
    const monthKey = getMonthKey(date);
    
    if (monthData[monthKey] && monthData[monthKey].average) {
      values.push(monthData[monthKey].average);
    } else {
      // If no average for this month, use the last available average
      const lastAverage = values[values.length - 1];
      values.push(lastAverage || 0);
    }
  }

  return { labels, values };
};
