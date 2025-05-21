import AsyncStorage from "@react-native-async-storage/async-storage";
import { format, subDays } from 'date-fns';
import { collection, doc, getDocs, query, where } from "firebase/firestore";
import { db } from "~/firebase/firebaseConfig";

export interface WeightProgressWithDate {
  date: string;
  weight: number;
}

// Cache key for storing weight data
const WEIGHT_CACHE_KEY = 'weight_progress_cache';
const CACHE_EXPIRY = 1000 * 60 * 5; // 5 minutes

interface CachedData {
  data: WeightProgressWithDate[];
  timestamp: number;
}

/**
 * Get cached weight data if available and not expired
 */
const getCachedWeightData = async (clientId: string): Promise<WeightProgressWithDate[] | null> => {
  try {
    const cached = await AsyncStorage.getItem(`${WEIGHT_CACHE_KEY}_${clientId}`);
    if (cached) {
      const { data, timestamp }: CachedData = JSON.parse(cached);
      if (Date.now() - timestamp < CACHE_EXPIRY) {
        return data;
      }
    }
    return null;
  } catch (error) {
    console.error('Error reading cache:', error);
    return null;
  }
};

/**
 * Cache weight data
 */
const cacheWeightData = async (clientId: string, data: WeightProgressWithDate[]) => {
  try {
    const cacheData: CachedData = {
      data,
      timestamp: Date.now(),
    };
    await AsyncStorage.setItem(`${WEIGHT_CACHE_KEY}_${clientId}`, JSON.stringify(cacheData));
  } catch (error) {
    console.error('Error caching data:', error);
  }
};

/**
 * Fetches all weight progress data for a client
 */
export const fetchWeightProgress = async (clientId: string): Promise<WeightProgressWithDate[]> => {
  if (!clientId) {
    throw new Error('Client ID not found');
  }

  // Try to get cached data first
  const cachedData = await getCachedWeightData(clientId);
  if (cachedData) {
    return cachedData;
  }
  
  const clientRef = doc(db, 'Clients', clientId);
  const weightProgressRef = collection(clientRef, 'WeightProgress');
  const weightProgressDocSnap = await getDocs(weightProgressRef);
  
  const data = weightProgressDocSnap.docs.map((doc) => ({
    date: doc.id,
    weight: parseFloat(doc.data().weight),
  })).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  // Cache the fetched data
  await cacheWeightData(clientId, data);
  
  return data;
};

/**
 * Fetches weight progress data between two dates
 */
export const fetchWeightProgressBetweenDates = async (
  clientId: string,
  startDate: Date,
  endDate: Date
): Promise<WeightProgressWithDate[]> => {
  if (!clientId) {
    throw new Error('Client ID not found');
  }

  // Try to get cached data first
  const cachedData = await getCachedWeightData(clientId);
  if (cachedData) {
    // Filter cached data for the date range
    const startDateStr = format(startDate, 'yyyy-MM-dd');
    const endDateStr = format(endDate, 'yyyy-MM-dd');
    return cachedData.filter(item => item.date >= startDateStr && item.date <= endDateStr);
  }
  
  const clientRef = doc(db, 'Clients', clientId);
  const weightProgressRef = collection(clientRef, 'WeightProgress');
  
  // Format dates to ISO string format for comparison (YYYY-MM-DD)
  const startDateStr = format(startDate, 'yyyy-MM-dd');
  const endDateStr = format(endDate, 'yyyy-MM-dd');
  
  // Create a query to filter by date range
  const q = query(
    weightProgressRef,
    where('date', '>=', startDateStr),
    where('date', '<=', endDateStr)
  );
  
  const weightProgressDocSnap = await getDocs(q);
  
  const filteredData = weightProgressDocSnap.docs
    .map(doc => ({
      date: doc.id,
      weight: parseFloat(doc.data().weight),
    }))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  
  return filteredData;
};

/**
 * Fetches weight progress data for the last 7 days
 * If a day doesn't have data, it will use the previous day's weight
 */
export const fetchLastSevenDaysWeightProgress = async (clientId: string): Promise<WeightProgressWithDate[]> => {
  if (!clientId) {
    throw new Error('Client ID not found');
  }

  const endDate = new Date();
  const startDate = subDays(endDate, 6); // Get data for 7 days (today + 6 previous days)
  
  // Try to get cached data first
  const cachedData = await getCachedWeightData(clientId);
  if (cachedData) {
    const startDateStr = format(startDate, 'yyyy-MM-dd');
    const endDateStr = format(endDate, 'yyyy-MM-dd');
    const filteredData = cachedData.filter(item => item.date >= startDateStr && item.date <= endDateStr);
    
    if (filteredData.length > 0) {
      return fillMissingDays(filteredData, startDate, endDate);
    }
  }
  
  // Get all weight data for the client
  const allWeightData = await fetchWeightProgress(clientId);
  
  // Find the most recent weight before our start date to initialize
  let initialWeight = 70; // Default fallback weight if we have no data at all
  if (allWeightData.length > 0) {
    const beforeStartDate = allWeightData
      .filter(item => new Date(item.date) < startDate)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
    if (beforeStartDate.length > 0) {
      initialWeight = beforeStartDate[0].weight;
    } else {
      initialWeight = allWeightData[0].weight;
    }
  }
  
  // Get data for the date range
  const rawData = await fetchWeightProgressBetweenDates(clientId, startDate, endDate);
  return fillMissingDays(rawData, startDate, endDate, initialWeight);
};

/**
 * Helper function to fill in missing days with the last known weight
 */
const fillMissingDays = (
  data: WeightProgressWithDate[],
  startDate: Date,
  endDate: Date,
  initialWeight?: number
): WeightProgressWithDate[] => {
  const result: WeightProgressWithDate[] = [];
  let lastWeight = initialWeight || (data.length > 0 ? data[0].weight : 70);
  
  for (let i = 0; i <= 6; i++) {
    const currentDate = subDays(endDate, 6 - i);
    const dateStr = format(currentDate, 'yyyy-MM-dd');
    
    const dayData = data.find(item => item.date === dateStr);
    if (dayData) {
      lastWeight = dayData.weight;
    }
    
    result.push({
      date: dateStr,
      weight: lastWeight
    });
  }
  
  return result;
};

/**
 * Fetches the last available weight entry for each month over the past 6 months
 */
export const fetchSixMonthsWeightProgress = async (clientId: string): Promise<WeightProgressWithDate[]> => {
  if (!clientId) {
    throw new Error('Client ID not found');
  }

  // Try to get cached data first
  const cachedData = await getCachedWeightData(clientId);
  if (cachedData) {
    const currentDate = new Date();
    const sixMonthsAgo = new Date(currentDate.getFullYear(), currentDate.getMonth() - 5, 1);
    const startDateStr = format(sixMonthsAgo, 'yyyy-MM-dd');
    const endDateStr = format(currentDate, 'yyyy-MM-dd');
    
    const filteredData = cachedData.filter(item => item.date >= startDateStr && item.date <= endDateStr);
    if (filteredData.length > 0) {
      return getMonthlyData(filteredData);
    }
  }
  
  const clientRef = doc(db, 'Clients', clientId);
  const weightProgressRef = collection(clientRef, 'WeightProgress');
  
  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth();
  
  const sixMonthsData: WeightProgressWithDate[] = [];
  
  // Loop through the last 6 months
  for (let i = 0; i <= 5; i++) {
    let monthIndex = currentMonth - i;
    let year = currentYear;
    
    if (monthIndex < 0) {
      monthIndex += 12;
      year -= 1;
    }
    
    const monthStart = new Date(year, monthIndex, 1);
    const monthEnd = new Date(year, monthIndex + 1, 0);
    
    const monthStartStr = format(monthStart, 'yyyy-MM-dd');
    const monthEndStr = format(monthEnd, 'yyyy-MM-dd');
    
    // Create a query for this month's data
    const q = query(
      weightProgressRef,
      where('date', '>=', monthStartStr),
      where('date', '<=', monthEndStr)
    );
    
    const monthData = await getDocs(q);
    const weights = monthData.docs.map(doc => ({
      date: doc.id,
      weight: parseFloat(doc.data().weight),
    }));
    
    if (weights.length > 0) {
      // Get the last weight entry for this month
      const lastWeight = weights.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
      sixMonthsData.unshift(lastWeight);
    }
  }
  
  return sixMonthsData;
};

/**
 * Helper function to get the last weight entry for each month from a dataset
 */
const getMonthlyData = (data: WeightProgressWithDate[]): WeightProgressWithDate[] => {
  const monthlyData: WeightProgressWithDate[] = [];
  const months = new Set<string>();
  
  // Sort data by date descending
  const sortedData = [...data].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  
  // Get the last entry for each month
  for (const entry of sortedData) {
    const month = entry.date.substring(0, 7); // Get YYYY-MM
    if (!months.has(month)) {
      months.add(month);
      monthlyData.push(entry);
    }
  }
  
  return monthlyData.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
};