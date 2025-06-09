import AsyncStorage from "@react-native-async-storage/async-storage";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { db } from '../../firebase/firebaseConfig';


// Constants
const PRESENT = 1;
const SUNDAY  = 2;
const ABSENT  = -1;
const FUTURE  = 0;

/**
 * Build a month-long attendance array.
 *
 * @param year        full year (e.g. 2025)
 * @param monthIndex  zero-based month (0 = Jan, …, 5 = Jun, …)
 * @param todayDate   day-of-month for “today” if this is the current month (else 0)
 */
const buildAttendanceArray = (
  year: number,
  monthIndex: number,
  todayDate: number
): number[] => {
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const now       = new Date();

  return Array.from({ length: daysInMonth }, (_, idx) => {
    const dayNumber  = idx + 1;
    const currentDate = new Date(year, monthIndex, dayNumber);
    const isSunday   = currentDate.getDay() === 0;

    // Always mark Sundays
    if (isSunday) return SUNDAY;

    // If this is the current month (todayDate > 0), mark past days ABSENT
    if (todayDate > 0 && dayNumber < todayDate) return ABSENT;

    // Today itself
    if (dayNumber === todayDate) return PRESENT;

    // Otherwise (future days or non-current month), treat as FUTURE
    return FUTURE;
  });
};


// Helper function to normalize attendance data
const normalizeAttendanceData = (attendanceData: { [key: string]: number[] }, today: Date) => {
    console.log('Original attendance data:', attendanceData);
    const normalizedData = { ...attendanceData };
    
    Object.keys(normalizedData).forEach(monthKey => {
        // Parse month and year from key (e.g., "may2024")
        const monthStr = monthKey.slice(0, 3);
        const year = parseInt(monthKey.slice(3), 10);
        
        // Convert month string to month index (0-11)
        const monthMap: { [key: string]: number } = {
            'jan': 0, 'feb': 1, 'mar': 2, 'apr': 3, 'may': 4, 'jun': 5,
            'jul': 6, 'aug': 7, 'sep': 8, 'oct': 9, 'nov': 10, 'dec': 11
        };
        const monthIndex = monthMap[monthStr.toLowerCase()];
        
        console.log(`Processing month: ${monthKey}, monthIndex: ${monthIndex}, year: ${year}`);
        
        normalizedData[monthKey] = normalizedData[monthKey].map((status, dayIndex) => {
            const currentDate = new Date(year, monthIndex, dayIndex + 1);
            console.log(`Day ${dayIndex + 1}: status=${status}, date=${currentDate.toISOString()}, isPast=${currentDate < today}`);
            // If it's a past date and status is 0, convert to -1
            if (currentDate < today && status === 0) {
                return ABSENT;
            }
            return status;
        });
    });
    
    console.log('Normalized attendance data:', normalizedData);
    return normalizedData;
};

// Add attendance for today
export const addAttendance = async () => {
    const clientId = await AsyncStorage.getItem('userId');
    if (!clientId) throw new Error('Client ID not found');

    const clientRef = doc(db, 'Clients', clientId);
    const clientSnap = await getDoc(clientRef);
    const clientData = clientSnap.exists() ? clientSnap.data() : {};

    const today = new Date();
    const year = today.getFullYear();
    const monthIndex = today.getMonth();
    const dayOfMonth = today.getDate();

    const monthName = today.toLocaleString('default', { month: 'short' }).toLowerCase();
    const monthKey = `${monthName}${year}`;

    const attendanceData = clientData.attendance || {};
    const normalizedAttendanceData = normalizeAttendanceData(attendanceData, today);

    // Check previous day's attendance
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayMonthName = yesterday.toLocaleString('default', { month: 'short' }).toLowerCase();
    const yesterdayMonthKey = `${yesterdayMonthName}${yesterday.getFullYear()}`;
    const yesterdayDay = yesterday.getDate() - 1;

    let currentStreak = clientData.streak || 0;
    let points = clientData.points || 0;

    // Check if attended yesterday
    if (normalizedAttendanceData[yesterdayMonthKey] && normalizedAttendanceData[yesterdayMonthKey][yesterdayDay] === PRESENT) {
        currentStreak += 1;
    } else {
        currentStreak = 1;
    }

    // Add points
    points += 10;

    if (!normalizedAttendanceData[monthKey]) {
        // Limit to latest 3 months
        const existingMonths = Object.keys(normalizedAttendanceData);
        if (existingMonths.length >= 3) {
            const sorted = existingMonths.sort((a, b) => {
                const toDate = (key: string) => new Date(`${key.slice(0, 3)} 1, ${key.slice(3)}`);
                return toDate(a).getTime() - toDate(b).getTime();
            });
            delete normalizedAttendanceData[sorted[0]];
        }

        normalizedAttendanceData[monthKey] = buildAttendanceArray(year, monthIndex, dayOfMonth);
    } else {
        // Just update today's index to PRESENT
        const monthAttendance = normalizedAttendanceData[monthKey];
        monthAttendance[dayOfMonth - 1] = PRESENT;
    }

    await updateDoc(clientRef, {
        attendance: normalizedAttendanceData,
        streak: currentStreak,
        points: points
    });
};

// Get current week's attendance
export const getCurrentWeekAttendance = async () => {
  const clientId = await AsyncStorage.getItem('userId');
  if (!clientId) throw new Error('Client ID not found');

  const clientRef = doc(db, 'Clients', clientId);
  const clientSnap = await getDoc(clientRef);
  const clientData = clientSnap.exists() ? clientSnap.data() : {};

  const today = new Date();
  const day = today.getDay();
  const diff = today.getDate() - day + (day === 0 ? -6 : 1); // Monday
  const monday = new Date(today);
  monday.setDate(diff);

  // Normalize past months
  const raw = clientData.attendance || {};
  const normalized = normalizeAttendanceData(raw, today);

  const weekAttendance: number[] = [];

  for (let i = 0; i < 7; i++) {
    const date = new Date(monday);
    date.setDate(monday.getDate() + i);

    const monthName = date.toLocaleString('default', { month: 'short' }).toLowerCase(); // e.g. "jun"
    const monthKey = `${monthName}${date.getFullYear()}`; // "jun2025"
    const dayIdx = date.getDate() - 1;

    // **NEW**: if that month doesn’t exist yet, build it on the fly
    let monthArr = normalized[monthKey];
    if (!monthArr) {
      monthArr = buildAttendanceArray(
        date.getFullYear(),
        date.getMonth(),
        // only mark today as PRESENT; everything else FUTURE or SUNDAY/ABSENT
        date.getMonth() === today.getMonth() && date.getDate() === today.getDate()
          ? today.getDate()
          : 0
      );
    }

    // finally, grab status or FUTURE
    const status = monthArr[dayIdx] ?? FUTURE;
    weekAttendance.push(status);
  }

  return {
    weekAttendance,
    streak: clientData.streak || 0,
    points: clientData.points || 0,
  };
};
  

// Get attendance for a given month
export const getAttendance = async (monthKey: string) => {
    const clientId = await AsyncStorage.getItem('userId');
    if (!clientId) throw new Error('Client ID not found');

    const clientRef = doc(db, 'Clients', clientId);
    const clientSnap = await getDoc(clientRef);

    const attendanceData = clientSnap.exists() ? clientSnap.data().attendance || {} : {};

    if (attendanceData[monthKey]) {
        return attendanceData[monthKey];
    }

    // Parse monthKey (e.g., "may2025")
    const monthStr = monthKey.slice(0, 3);
    const year = parseInt(monthKey.slice(3), 10);
    const monthDate = new Date(`${monthStr} 1, ${year}`);
    const monthIndex = monthDate.getMonth();

    const today = new Date();
    const isCurrentMonth = today.getFullYear() === year && today.getMonth() === monthIndex;
    const dayOfMonth = today.getDate();

    return buildAttendanceArray(year, monthIndex, isCurrentMonth ? dayOfMonth : 0);
};
