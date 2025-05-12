import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { Calendar } from 'react-native-calendars';
import Colors from '~/constants/colors';

const mockFetchAttendance = (month: number, year: number) => {
  return [
    { date: 3, status: 'present' },
    { date: 5, status: 'absent' },
    { date: 7, status: 'present' },
    { date: 12, status: 'present' },
    { date: 15, status: 'absent' },
    { date: 19, status: 'present' },
    { date: 22, status: 'absent' },
    { date: 25, status: 'present' },
  ];
};

const AttendanceCalendar = () => {
  const today = new Date();
  const [selectedMonth, setSelectedMonth] = useState(today.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(today.getFullYear());
  const [dates, setDates] = useState<{ date: number; status: string }[]>([]);

  useEffect(() => {
    const data = mockFetchAttendance(selectedMonth, selectedYear);
    setDates(data);
  }, [selectedMonth, selectedYear]);

  const getMarkedDates = () => {
    const marked: Record<string, any> = {};

    const daysInMonth = new Date(selectedYear, selectedMonth, 0).getDate();

    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const currentDate = new Date(selectedYear, selectedMonth - 1, day);
      const isFuture = currentDate > today;
      const isSunday = currentDate.getDay() === 0;

      const attendance = dates.find((d) => d.date === day);

      if (attendance) {
        marked[dateStr] = {
          customStyles: {
            container: {
              backgroundColor: attendance.status === 'present' ? 'green' : '#FD5555',
              borderRadius: 8,
            },
            text: {
              color: 'white',
              fontWeight: 'bold',
            },
          },
        };
      }
      if (isFuture) {
        marked[dateStr] = {
          customStyles: {
            container: {
              backgroundColor: '#555',
              borderRadius: 8,
            },
            text: {
              color: '#ccc',
            },
          },
        };
      }
      if (isSunday) {
        marked[dateStr] = {
          customStyles: {
            container: {
              backgroundColor: '#6A2424',
              borderRadius: 8,
            },
            text: {
              color: 'white',
              fontWeight: 'bold',
            },
          },
        };
      }
    }

    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    if (selectedMonth === today.getMonth() + 1 && selectedYear === today.getFullYear()) {
      if (!marked[todayStr]) {
        marked[todayStr] = {
          customStyles: {
            container: {
              borderColor: 'white',
              borderWidth: 2,
              borderRadius: 8,
            },
            text: {
              color: 'white',
              fontWeight: 'bold',
            },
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

  return (
    <View className="flex-1">
      <Calendar
        current={`${selectedYear}-${String(selectedMonth).padStart(2, '0')}-01`} // Add this back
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
      <View className="mt-4 flex-row justify-around px-4">
        <View className="w-[45%] items-center rounded-xl bg-[#151619] p-3">
          <Text className="text-base font-semibold text-green-800">Present:</Text>
          <Text className="text-lg font-bold text-green-700">
            {mockFetchAttendance.length} days
          </Text>
        </View>

        <View className="w-[45%] items-center rounded-xl bg-[#151619] p-3">
          <Text className="text-base font-semibold text-red-800">Absent:</Text>
          <Text className="text-lg font-bold text-red-700">{mockFetchAttendance.length} days</Text>
        </View>
      </View>
    </View>
  );
};

export default AttendanceCalendar;
