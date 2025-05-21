import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { Calendar } from 'react-native-calendars';
import Colors from '~/constants/colors';
import { db } from '~/firebase/firebaseConfig';
import { doc, getDoc } from 'firebase/firestore';

interface AttendanceCalendarProps {
  clientId: string;
}

const AttendanceCalendar = ({ clientId }: AttendanceCalendarProps) => {
  const today = new Date();
  const [selectedMonth, setSelectedMonth] = useState(today.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(today.getFullYear());
  const [attendance, setAttendance] = useState<any>({});

  useEffect(() => {
    const fetchAttendance = async () => {
      if (!clientId) return;
      const clientRef = doc(db, 'Clients', clientId);
      const clientSnap = await getDoc(clientRef);
      if (clientSnap.exists()) {
        setAttendance(clientSnap.data().attendance || {});
      }
    };
    fetchAttendance();
  }, [clientId]);

  // Helper to get attendance for the selected month
  const getMonthAttendance = () => {
    const key = `${selectedYear}${String(selectedMonth).padStart(2, '0')}`;
    const data = attendance[key];
    if (Array.isArray(data)) return data;
    if (data && typeof data === 'object') {
      // Convert Firestore object with numeric keys to array
      return Object.keys(data)
        .sort((a, b) => Number(a) - Number(b))
        .map((k) => data[k]);
    }
    return [];
  };

  // Marked dates for calendar
  const getMarkedDates = () => {
    const marked: Record<string, any> = {};
    const monthAttendance = getMonthAttendance();
    const daysInMonth = new Date(selectedYear, selectedMonth, 0).getDate();

    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const status = monthAttendance[day - 1]; // <-- Use string key

      if (status === 1) {
        marked[dateStr] = {
          customStyles: {
            container: { backgroundColor: 'green', borderRadius: 8 },
            text: { color: 'white', fontWeight: 'bold' },
          },
        };
      } else if (status === -1) {
        marked[dateStr] = {
          customStyles: {
            container: { backgroundColor: '#FD5555', borderRadius: 8 },
            text: { color: 'white', fontWeight: 'bold' },
          },
        };
      } else if (status === 2) {
        marked[dateStr] = {
          customStyles: {
            container: { backgroundColor: '#6A2424', borderRadius: 8 },
            text: { color: 'white', fontWeight: 'bold' },
          },
        };
      } else if (status === 0) {
        marked[dateStr] = {
          customStyles: {
            container: { backgroundColor: '#555', borderRadius: 8 },
            text: { color: '#ccc' },
          },
        };
      }
    }

    // Highlight today
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    if (selectedMonth === today.getMonth() + 1 && selectedYear === today.getFullYear()) {
      if (!marked[todayStr]) {
        marked[todayStr] = {
          customStyles: {
            container: { borderColor: 'white', borderWidth: 2, borderRadius: 8 },
            text: { color: 'white', fontWeight: 'bold' },
          },
        };
      }
    }

    return marked;
  };

  const handleMonthChange = (month: { year: number; month: number }) => {
    setSelectedMonth(month.month);
    setSelectedYear(month.year);
  };

  // Count present and absent for the selected month
  const monthAttendance = getMonthAttendance();
  const presentCount = Object.values(monthAttendance).filter((v) => v === 1).length;
  const absentCount = Object.values(monthAttendance).filter((v) => v === -1).length;

  return (
    <View style={{ flex: 1 }}>
      <Calendar
        current={`${selectedYear}-${String(selectedMonth).padStart(2, '0')}-01`}
        onMonthChange={handleMonthChange}
        markingType="custom"
        markedDates={getMarkedDates()}
        enableSwipeMonths
        theme={{
          calendarBackground: Colors.anothergray,
          dayTextColor: Colors.whiteShade,
          monthTextColor: Colors.whiteShade,
          arrowColor: Colors.whiteShade,
          textDisabledColor: 'gray',
          todayTextColor: Colors.whiteShade,
          todayBackgroundColor: Colors.darkbackground,
        }}
        style={{
          borderRadius: 20,
          padding: 16,
          marginTop: 8,
        }}
      />
      <View style={{ marginTop: 16, flexDirection: 'row', justifyContent: 'space-around', paddingHorizontal: 16 }}>
        <View style={{ width: '45%', alignItems: 'center', borderRadius: 12, backgroundColor: '#151619', padding: 12 }}>
          <Text style={{ fontSize: 16, fontWeight: '600', color: 'green' }}>Present:</Text>
          <Text style={{ fontSize: 18, fontWeight: '700', color: 'green' }}>{presentCount} days</Text>
        </View>
        <View style={{ width: '45%', alignItems: 'center', borderRadius: 12, backgroundColor: '#151619', padding: 12 }}>
          <Text style={{ fontSize: 16, fontWeight: '600', color: '#FD5555' }}>Absent:</Text>
          <Text style={{ fontSize: 18, fontWeight: '700', color: '#FD5555' }}>{absentCount} days</Text>
        </View>
      </View>
    </View>
  );
};

export default AttendanceCalendar;
