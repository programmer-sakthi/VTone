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

// Add attendance for today
export const addAttendance = async () => {
    const clientId = await AsyncStorage.getItem('userId');
    if (!clientId) throw new Error('Client ID not found');

    const clientRef = doc(db, 'Clients', clientId);
    const clientSnap = await getDoc(clientRef);

    const today = new Date();
    const year = today.getFullYear();
    const monthIndex = today.getMonth(); // 0-based
    const dayOfMonth = today.getDate();

    const monthName = today.toLocaleString('default', { month: 'short' }).toLowerCase(); // e.g., 'may'
    const monthKey = `${monthName}${year}`; // e.g., 'may2025'

    const attendanceData = clientSnap.exists() ? clientSnap.data().attendance || {} : {};

    if (!attendanceData[monthKey]) {
        // Limit to latest 3 months
        const existingMonths = Object.keys(attendanceData);
        if (existingMonths.length >= 3) {
            const sorted = existingMonths.sort((a, b) => {
                const toDate = (key: string) => new Date(`${key.slice(0, 3)} 1, ${key.slice(3)}`);
                return toDate(a).getTime() - toDate(b).getTime();
            });
            delete attendanceData[sorted[0]];
        }

        attendanceData[monthKey] = buildAttendanceArray(year, monthIndex, dayOfMonth);
    } else {
        // Just update today's index to PRESENT
        const monthAttendance = attendanceData[monthKey];
        monthAttendance[dayOfMonth - 1] = PRESENT;
    }

    await updateDoc(clientRef, {
        attendance: attendanceData
    });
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
    const monthIndex = monthDate.getMonth(); // 0-based

    const today = new Date();
    const isCurrentMonth = today.getFullYear() === year && today.getMonth() === monthIndex;
    const dayOfMonth = today.getDate();

    return buildAttendanceArray(year, monthIndex, isCurrentMonth ? dayOfMonth : 0);
};
