import { Button, Text, View } from "react-native";

const AdminScreen = ({ navigation }: { navigation: any }) => {
  return (
    <View className="flex-1 items-center justify-center bg-gray-100">
      <Text className="text-lg font-semibold text-gray-800">Admin Screen</Text>

      <View className="flex flex-row space-x-4 mt-4">
        <Button
          title="User"
          onPress={() => navigation.navigate("User")}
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

export default AdminScreen;
