import AsyncStorage from "@react-native-async-storage/async-storage";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { db } from '../../firebase/firebaseConfig';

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

    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();

    // Build attendance array
    const attendanceArray = Array.from({ length: daysInMonth }, (_, idx) => {
        const currentDay = idx + 1;
        if (currentDay < dayOfMonth) return -1;
        if (currentDay === dayOfMonth) return 1;
        return 0;
    });

    // Get existing attendance or start fresh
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

        attendanceData[monthKey] = attendanceArray;
    } else {
        // Month exists: update today's date to 1 (present)
        const monthAttendance = attendanceData[monthKey];
        monthAttendance[dayOfMonth - 1] = 1;
    }

    await updateDoc(clientRef, {
        attendance: attendanceData
    });
};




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
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();

    if (isCurrentMonth) {
        // For current month: -1 till today, 0 after
        return Array.from({ length: daysInMonth }, (_, i) =>
            i + 1 <= today.getDate() ? -1 : 0
        );
    } else {
        // For any other month: all -1
        return Array(daysInMonth).fill(-1);
    }
};
