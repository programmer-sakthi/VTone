import { Image, Text, View } from 'react-native';

type Task = {
  title: string;
  value: string;
  image: string;
};

type Props = {
  tasks: Task[];
};

const DailyTasks = ({ tasks }: Props) => (
  <View className="mb-10 mt-2 px-4">
    <Text className="mb-2 text-base text-lg font-bold text-white">Daily Tasks</Text>
    {tasks.map((task, index) => (
      <View key={index} className="mb-3 flex-row items-center rounded-2xl bg-gray-90 p-3">
        <Image
          source={{ uri: task.image }}
          className="mr-3 h-24 w-24 rounded-xl"
          resizeMode="cover"
        />
        <View className="flex-1">
          <Text className="w-3/5 text-xl font-semibold text-white">{task.title}</Text>
          <Text className="mt-1 text-xs text-gray-400">{task.value}</Text>
          <View className="flex-row items-center justify-around">
            <View className="mt-2 h-2 w-4/5 overflow-hidden rounded-full bg-gray-700">
              <View className="h-full w-1/5 rounded-full bg-red-500" />
            </View>
            <Text className="mt-1 text-xs text-gray-400">+120 pt</Text>
          </View>
        </View>
      </View>
    ))}
  </View>
);

export default DailyTasks;
