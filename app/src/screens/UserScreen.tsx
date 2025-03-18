import { Button, Text, View } from "react-native";
import { useAppContext } from "~/context/AppContex";

const UserScreen = ({ navigation }: { navigation: any }) => {
  const { user } = useAppContext();

  return (
    <View className="flex-1 items-center justify-center bg-gray-100">
      <Text className="text-lg font-semibold text-gray-800">User Screen</Text>
      <Text className="text-xl font-bold text-blue-600 my-2">{user}</Text>

      <View className="flex flex-row space-x-4 mt-4">
        <Button
          title="Admin"
          onPress={() => navigation.navigate("Admin")}
          color="#2563eb"
        />
        <Button
          title="Trainer"
          onPress={() => navigation.navigate("Trainer")}
          color="#059669"
        />
      </View>
    </View>
  );
};

export default UserScreen;
