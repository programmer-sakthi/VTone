import { Text, View } from 'react-native';

const StreakCalendar = () => (
  <View className="mt-6 rounded-4xl bg-gray-90 p-4">
    <Text className="mb-1 text-2xl font-medium text-white">🔥 70 days streak</Text>
    <Text className="mb-3 text-lg text-gray-400">
      {`         `}Let’s go, there’s no one to stop you
    </Text>
    <View className="flex-row justify-between">
      {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
        <View
          key={i}
          className={`h-16 w-12 items-center justify-center rounded-lg ${
            i < 5 ? 'bg-[##151619] text-white' : 'bg-[##151619] opacity-50'
          }`}>
          <Text className="text-sm text-white">{d}</Text>
          {i < 5 && <Text className="mt-1 text-[12px] text-gray-300">+10</Text>}
        </View>
      ))}
    </View>
  </View>
);

export default StreakCalendar;
