import AsyncStorage from "@react-native-async-storage/async-storage";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { db } from '../../firebase/firebaseConfig';

// Constants for attendance values
const PRESENT = 1;
const SUNDAY = 2;
const ABSENT = -1;
const FUTURE = 0;

// Function to build attendance array for a given year, month, and current day
const buildAttendanceArray = (year: number, monthIndex: number, todayDate: number): number[] => {
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();

    return Array.from({ length: daysInMonth }, (_, idx) => {
        const currentDate = new Date(year, monthIndex, idx);
        const isSunday = currentDate.getDay() === 0;
        const dayNumber = idx + 1;

        if (isSunday) return SUNDAY;
        if (dayNumber < todayDate) return ABSENT;
        if (dayNumber === todayDate) return PRESENT;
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
    console.log('Today:', today.toISOString());
    
    const monday = new Date(today);
    // Get Monday of current week
    const day = today.getDay();
    const diff = today.getDate() - day + (day === 0 ? -6 : 1);
    monday.setDate(diff);
    console.log('Monday of week:', monday.toISOString());

    const weekAttendance = [];
    const attendanceData = clientData.attendance || {};
    console.log('Raw attendance data:', attendanceData);
    
    const normalizedAttendanceData = normalizeAttendanceData(attendanceData, today);

    // Get attendance for each day from Monday to Sunday
    for (let i = 0; i < 7; i++) {
        const currentDate = new Date(monday);
        currentDate.setDate(monday.getDate() + i);
        
        const monthName = currentDate.toLocaleString('default', { month: 'short' }).toLowerCase();
        const monthKey = `${monthName}${currentDate.getFullYear()}`;
        const dayIndex = currentDate.getDate() - 1;

        console.log(`Processing day ${i + 1}:`, {
            date: currentDate.toISOString(),
            monthKey,
            dayIndex,
            status: normalizedAttendanceData[monthKey]?.[dayIndex]
        });

        if (normalizedAttendanceData[monthKey] && normalizedAttendanceData[monthKey][dayIndex] !== undefined) {
            weekAttendance.push(normalizedAttendanceData[monthKey][dayIndex]);
        } else {
            weekAttendance.push(FUTURE);
        }
    }

    console.log('Final week attendance:', weekAttendance);
    return {
        weekAttendance,
        streak: clientData.streak || 0,
        points: clientData.points || 0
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
