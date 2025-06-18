import { collection, doc, getDoc, getDocs } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';

interface WorkoutUnit {
  reps?: number;
  time?: number;
  weight?: number;
}

interface WorkoutLog {
  [day: string]: WorkoutUnit;
  average?: WorkoutUnit;
}

interface MonthlyData {
  labels: string[];
  values: number[];
  monthYear: string;
}

interface YearlyData {
  labels: string[];
  values: number[];
  year: string;
}

export const fetchWorkoutProgress = async (
  clientId: string,
  workoutName: string,
  viewType: 'monthly' | 'yearly',
  monthYear?: string
) => {
  try {
    console.log('Fetching workout progress with params:', {
      clientId,
      workoutName,
      viewType,
      monthYear,
    });

    if (viewType === 'monthly') {
      return await fetchMonthlyData(clientId, workoutName, monthYear);
    } else {
      const year = monthYear ? monthYear.split('_')[1] : new Date().getFullYear().toString();
      return await fetchYearlyData(clientId, workoutName, year);
    }
  } catch (error) {
    console.error('Error fetching workout progress:', error);
    throw error;
  }
};

const fetchMonthlyData = async (
  clientId: string,
  workoutName: string,
  monthYear?: string
): Promise<MonthlyData> => {
  const currentMonthYear = monthYear || getMonthYearKey();
  const docId = `${currentMonthYear}_${workoutName}`;

  const workoutLogRef = doc(db, 'Clients', clientId, 'WorkoutLogs', docId);
  const workoutLogDoc = await getDoc(workoutLogRef);

  if (!workoutLogDoc.exists()) {
    return { labels: [], values: [], monthYear: currentMonthYear };
  }

  const data = workoutLogDoc.data() as WorkoutLog;
  const { average, ...logs } = data;

  // Convert logs to arrays for the chart
  const days = Object.keys(logs).sort((a, b) => parseInt(a) - parseInt(b));
  const values: number[] = [];
  let currentUnit: 'kg' | 'reps' | 'sec' = 'kg';

  days.forEach((day) => {
    const dayData = logs[day];
    if (dayData.weight !== undefined) {
      values.push(dayData.weight);
      currentUnit = 'kg';
    } else if (dayData.reps !== undefined) {
      values.push(dayData.reps);
      currentUnit = 'reps';
    } else if (dayData.time !== undefined) {
      values.push(dayData.time);
      currentUnit = 'sec';
    }
  });

  return {
    labels: days,
    values,
    monthYear: currentMonthYear,
  };
};

const fetchYearlyData = async (
  clientId: string,
  workoutName: string,
  year: string
): Promise<YearlyData> => {
  const workoutLogsRef = collection(db, 'Clients', clientId, 'WorkoutLogs');
  const workoutLogs = await getDocs(workoutLogsRef);

  const monthlyAverages: { [key: string]: number } = {};
  const months = [
    'january',
    'february',
    'march',
    'april',
    'may',
    'june',
    'july',
    'august',
    'september',
    'october',
    'november',
    'december',
  ];

  workoutLogs.forEach((doc) => {
    const [month, docYear, name] = doc.id.split('_');
    if (docYear === year && name === workoutName) {
      const data = doc.data() as WorkoutLog;
      if (data.average) {
        const value = data.average.weight || data.average.reps || data.average.time;
        if (value !== undefined) {
          monthlyAverages[month] = value;
        }
      }
    }
  });

  const labels: string[] = [];
  const values: number[] = [];

  months.forEach((month) => {
    labels.push(month);
    values.push(monthlyAverages[month] || 0);
  });

  return {
    labels,
    values,
    year,
  };
};

const getMonthYearKey = (date?: Date) => {
  const d = date || new Date();
  const month = d.toLocaleString('default', { month: 'long' }).toLowerCase();
  const year = d.getFullYear();
  return `${month}_${year}`;
};

export const getPreviousMonthYear = (monthYear: string) => {
  const [month, year] = monthYear.split('_');
  const date = new Date(parseInt(year), getMonthIndex(month) - 1);
  return getMonthYearKey(date);
};

export const getNextMonthYear = (monthYear: string) => {
  const [month, year] = monthYear.split('_');
  const date = new Date(parseInt(year), getMonthIndex(month) + 1);
  return getMonthYearKey(date);
};

const getMonthIndex = (month: string) => {
  const months = [
    'january',
    'february',
    'march',
    'april',
    'may',
    'june',
    'july',
    'august',
    'september',
    'october',
    'november',
    'december',
  ];
  return months.indexOf(month.toLowerCase());
};
