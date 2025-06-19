import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { Calendar } from 'react-native-calendars';
import Colors from '~/constants/colors';
import { db } from '~/firebase/firebaseConfig';
import { doc, getDoc, DocumentData } from 'firebase/firestore';

interface AttendanceCalendarProps {
  clientId: string;
}

// Types for attendance data
type AttendanceStatus = -1 | 0 | 1 | 2; // -1: absent, 0: unmarked, 1: present, 2: sunday
type MonthAttendance = Record<string, AttendanceStatus>; // { "1": 1, "2": -1, ... }
type AttendanceData = Record<string, MonthAttendance>; // { "may2025": { "1": 1, "2": -1, ... }, ... }
type CustomMarkingProps = {
  customStyles?: {
    container?: {
      backgroundColor?: string;
      borderRadius?: number;
      borderColor?: string;
      borderWidth?: number;
    };
    text?: {
      color?: string;
      fontWeight?: string;
    };
  };
};
type MarkedDates = Record<string, CustomMarkingProps>;

const AttendanceCalendar: React.FC<AttendanceCalendarProps> = ({ clientId }) => {
  const today = new Date();
  const [selectedMonth, setSelectedMonth] = useState<number>(today.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState<number>(today.getFullYear());
  const [attendance, setAttendance] = useState<AttendanceData>({});
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchAttendance = async (): Promise<void> => {
      if (!clientId) return;
      setLoading(true);

      try {
        const clientRef = doc(db, 'Clients', clientId);
        const clientSnap = await getDoc(clientRef);

        if (clientSnap.exists()) {
          const clientData = clientSnap.data() as DocumentData;
          if (clientData.attendance) {
            setAttendance(clientData.attendance as AttendanceData);
          }
        }
      } catch (error) {
        console.error('Error fetching attendance:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAttendance();
  }, [clientId]);

  // Convert month name to month number
  const getMonthNumber = (monthName: string): number => {
    const months: Record<string, number> = {
      january: 1,
      february: 2,
      march: 3,
      april: 4,
      may: 5,
      june: 6,
      july: 7,
      august: 8,
      september: 9,
      october: 10,
      november: 11,
      december: 12,
    };
    return months[monthName.toLowerCase()];
  };

  // Get the month key in the format stored in Firestore (e.g., "may2025")
  const getMonthKey = (year: number, month: number): string => {
    const monthNames: string[] = [
      'jan',
      'feb',
      'mar',
      'apr',
      'may',
      'jun',
      'jul',
      'aug',
      'sep',
      'oct',
      'nov',
      'dec',
    ];
    return `${monthNames[month - 1]}${year}`;
  };

  // Get attendance data for the current month
  const getMonthAttendance = (): MonthAttendance => {
    const monthKey = getMonthKey(selectedYear, selectedMonth);
    return attendance[monthKey] || {};
  };

  // Get marked dates for the calendar
  const getMarkedDates = (): MarkedDates => {
    const marked: MarkedDates = {};
    const monthAttendance = getMonthAttendance();
    const daysInMonth = new Date(selectedYear, selectedMonth, 0).getDate();

    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const status = monthAttendance[day - 1] || 0; // Access with day number as key

      if (status === 1) {
        // Present
        marked[dateStr] = {
          customStyles: {
            container: { backgroundColor: 'green', borderRadius: 8 },
            text: { color: 'white', fontWeight: 'bold' },
          },
        };
      } else if (status === -1) {
        // Absent
        marked[dateStr] = {
          customStyles: {
            container: { backgroundColor: '#FD5555', borderRadius: 8 },
            text: { color: 'white', fontWeight: 'bold' },
          },
        };
      } else if (status === 2) {
        // Sunday (no gym)
        marked[dateStr] = {
          customStyles: {
            container: { backgroundColor: '#6A2424', borderRadius: 8 },
            text: { color: 'white', fontWeight: 'bold' },
          },
        };
      } else if (status === 0) {
        // Unmarked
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
      } else {
        // Add border to existing marked date
        marked[todayStr] = {
          ...marked[todayStr],
          customStyles: {
            ...marked[todayStr].customStyles,
            container: {
              ...marked[todayStr].customStyles?.container,
              borderColor: 'white',
              borderWidth: 2,
            },
          },
        };
      }
    }

    return marked;
  };

  const handleMonthChange = (month: { year: number; month: number }): void => {
    setSelectedMonth(month.month);
    setSelectedYear(month.year);
  };

  // Count present and absent for the selected month
  const countAttendance = (): { presentCount: number; absentCount: number } => {
    const monthAttendance = getMonthAttendance();
    let presentCount = 0;
    let absentCount = 0;

    Object.values(monthAttendance).forEach((status: AttendanceStatus) => {
      if (status === 1) presentCount++;
      if (status === -1) absentCount++;
    });

    return { presentCount, absentCount };
  };

  const { presentCount, absentCount } = countAttendance();

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: Colors.anothergray,
        padding: 6,
        borderRadius: 20,
      }}>
      {loading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ color: Colors.whiteShade }}>Loading attendance data...</Text>
        </View>
      ) : (
        <>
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
            }}
            style={{
              borderRadius: 20,
              padding: 16,
              marginTop: 8,
            }}
          />

          <View
            style={{
              marginTop: 16,
              flexDirection: 'row',
              justifyContent: 'space-around',
              paddingHorizontal: 16,
            }}>
            <View
              style={{
                width: '45%',
                alignItems: 'center',
                borderRadius: 12,
                backgroundColor: '#151619',
                padding: 12,
              }}>
              <Text style={{ fontSize: 14, fontWeight: '600', color: Colors.whiteShade }}>
                Present:
              </Text>
              <Text style={{ fontSize: 16, fontWeight: '700', color: Colors.whiteShade }}>
                {presentCount} days
              </Text>
            </View>
            <View
              style={{
                width: '45%',
                alignItems: 'center',
                borderRadius: 12,
                backgroundColor: '#151619',
                padding: 12,
                justifyContent: 'flex-start',
              }}>
              <Text style={{ fontSize: 14, fontWeight: '600', color: Colors.whiteShade }}>
                Absent:
              </Text>
              <Text style={{ fontSize: 16, fontWeight: '700', color: Colors.whiteShade }}>
                {absentCount} days
              </Text>
            </View>
          </View>
        </>
      )}
    </View>
  );
};

export default AttendanceCalendar;
