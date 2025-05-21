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
  const [attendance, setAttendance] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAttendance = async () => {
      if (!clientId) return;
      setLoading(true);
      
      try {
        const clientRef = doc(db, 'Clients', clientId);
        const clientSnap = await getDoc(clientRef);
        
        if (clientSnap.exists()) {
          const clientData = clientSnap.data();
          if (clientData.attendance) {
            setAttendance(clientData.attendance);
          }
        }
      } catch (error) {
        console.error("Error fetching attendance:", error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchAttendance();
  }, [clientId]);

  // Convert month name to month number
  const getMonthNumber = (monthName) => {
    const months = {
      'january': 1, 'february': 2, 'march': 3, 'april': 4, 'may': 5, 'june': 6,
      'july': 7, 'august': 8, 'september': 9, 'october': 10, 'november': 11, 'december': 12
    };
    return months[monthName.toLowerCase()];
  };

  // Get the month key in the format stored in Firestore (e.g., "may2025")
  const getMonthKey = (year, month) => {
    const monthNames = [
      'january', 'february', 'march', 'april', 'may', 'june',
      'july', 'august', 'september', 'october', 'november', 'december'
    ];
    return `${monthNames[month - 1]}${year}`;
  };

  // Get attendance data for the current month
  const getMonthAttendance = () => {
    const monthKey = getMonthKey(selectedYear, selectedMonth);
    return attendance[monthKey] || {};
  };

  // Get marked dates for the calendar
  const getMarkedDates = () => {
    const marked = {};
    const monthAttendance = getMonthAttendance();
    const daysInMonth = new Date(selectedYear, selectedMonth, 0).getDate();
    
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const status = monthAttendance[day] || 0; // Access with day number as key
      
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
              ...marked[todayStr].customStyles.container,
              borderColor: 'white',
              borderWidth: 2,
            },
          },
        };
      }
    }

    return marked;
  };

  const handleMonthChange = (month) => {
    setSelectedMonth(month.month);
    setSelectedYear(month.year);
  };

  // Count present and absent for the selected month
  const countAttendance = () => {
    const monthAttendance = getMonthAttendance();
    let presentCount = 0;
    let absentCount = 0;
    
    Object.values(monthAttendance).forEach(status => {
      if (status === 1) presentCount++;
      if (status === -1) absentCount++;
    });
    
    return { presentCount, absentCount };
  };

  const { presentCount, absentCount } = countAttendance();

  return (
    <View style={{ flex: 1 }}>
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
        </>
      )}
    </View>
  );
};

export default AttendanceCalendar;