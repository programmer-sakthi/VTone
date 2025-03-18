import { Text, View, Pressable } from "react-native";

const TrainerScreen = ({ navigation }: { navigation: any }) => {
  return (
    <View className="flex-1 items-center justify-center bg-gray-100">
      <Text className="text-lg font-semibold text-gray-800">Trainer Screen</Text>

      <View className="flex flex-row space-x-4 mt-4">
        <Pressable
          className="bg-blue-600 px-6 py-2 rounded-lg"
          onPress={() => navigation.navigate("User")}
        >
          <Text className="text-white text-base font-medium">User</Text>
        </Pressable>

        <Pressable
          className="bg-red-600 px-6 py-2 rounded-lg"
          onPress={() => navigation.navigate("Admin")}
        >
          <Text className="text-white text-base font-medium">Admin</Text>
        </Pressable>
      </View>
    </View>
  );
};

export default TrainerScreen;
