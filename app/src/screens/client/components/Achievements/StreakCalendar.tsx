import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { getCurrentWeekAttendance } from '../../../../api/client/attendence';

const StreakCalendar = () => {
  const [weekData, setWeekData] = useState<{
    weekAttendance: number[];
    streak: number;
    points: number;
  } | null>(null);

  useEffect(() => {
    const fetchWeekData = async () => {
      try {
        const data = await getCurrentWeekAttendance();
        console.log(data);
        data.weekAttendance[6] = 2;
        console.log(data.weekAttendance[6]);
        setWeekData(data);
      } catch (error) {
        console.error('Error fetching week data:', error);
      }
    };

    fetchWeekData();
  }, []);

  const getDayColor = (status: number) => {
    switch (status) {
      case 1: // PRESENT
        return 'bg-green-500';
      case -1: // ABSENT
        return 'bg-red-500';
      case 2: // SUNDAY
        return 'bg-gray-700';
      default: // FUTURE
        return 'bg-[#151619] opacity-30';
    }
  };

  if (!weekData) {
    return (
      <View className="mt-6 rounded-4xl bg-gray-90 p-4">
        <Text className="text-white">Loading...</Text>
      </View>
    );
  }

  return (
    <View className="mt-6 rounded-4xl bg-gray-90 p-4">
      <Text className="mb-1 text-2xl font-medium text-white">🔥 {weekData.streak} days streak</Text>
      <Text className="mb-3 text-lg text-gray-400">
        {`         `}Let's go, there's no one to stop you
      </Text>
      <View className="flex-row justify-between">
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
          <View
            key={i}
            className={`h-16 w-12 items-center justify-center rounded-2xl ${getDayColor(
              weekData.weekAttendance[i]
            )}`}>
            <Text className="text-sm text-white">{d}</Text>
            {weekData.weekAttendance[i] === 1 && (
              <Text className="mt-1 text-[12px] text-gray-300">+10</Text>
            )}
          </View>
        ))}
      </View>
    </View>
  );
};

export default StreakCalendar;
