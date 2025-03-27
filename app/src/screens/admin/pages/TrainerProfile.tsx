import { FontAwesome, Ionicons } from "@expo/vector-icons";
import { useRoute } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import { View, Text, Image, FlatList, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const clients = [
  { id: "1", name: "Marco", phone: "12345 67890", image: "https://randomuser.me/api/portraits/men/1.jpg" },
  { id: "2", name: "Marco", phone: "12345 67890", image: "https://randomuser.me/api/portraits/men/1.jpg" },
  { id: "3", name: "Marco", phone: "12345 67890", image: "https://randomuser.me/api/portraits/men/1.jpg" },
  { id: "4", name: "Marco", phone: "12345 67890", image: "https://randomuser.me/api/portraits/men/1.jpg" },
];

export default function TrainerProfile({ navigation }: { navigation: any }) {

  const route = useRoute();
  const { trainerId } = route.params as { trainerId: string };
  return (
    <SafeAreaView className="flex-1 bg-body_bg">
      <FlatList
        ListHeaderComponent={
          <>
            <LinearGradient colors={["#FD555566", "#111214"]} locations={[0.2, 0.9]}>
              <View className="flex-row items-center justify-between rounded-lg bg-gradient-to-r from-blue-800 to-gray-900 p-4">
                <TouchableOpacity
                  className="h-10 w-10 items-center justify-center rounded-lg bg-[#0000004D]"
                  onPress={() => navigation.goBack()}
                >
                  <Ionicons name="chevron-back" size={24} color="white" />
                </TouchableOpacity>
                <Text className="text-white text-lg font-bold">Trainer Profile</Text>
                <TouchableOpacity
                  className="h-10 w-10 items-center justify-center rounded-lg bg-[#0000004D]"
                  onPress={() => console.log('Edit Profile')}
                >
                  <Ionicons name="ellipsis-vertical" size={24} color="white" />
                </TouchableOpacity>
              </View>

              <View className="items-center mt-6">
                <Image
                  source={{ uri: "https://randomuser.me/api/portraits/women/44.jpg" }}
                  className="w-36 h-36 rounded-3xl"
                />
                <Text className="text-white text-xl font-bold mt-2">Lucy</Text>
                <View className="flex-row items-center mt-1">
                  <Text className="text-yellow-400 text-lg">⭐</Text>
                  <Text className="text-gray-300 text-lg ml-1">4.5 ratings</Text>
                </View>
              </View>
              <Text className="text-white text-lg font-semibold mt-6 ml-4">Clients ({clients.length})</Text>
            </LinearGradient>
          </>
        }
        data={clients}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View className="bg-[#24262BB2] p-4 rounded-2xl mt-4 mx-4">
            <View className="flex-row items-center ">
              <Image source={{ uri: item.image }} className="w-24 h-24 rounded-3xl mr-4" />
              <View>
                <Text className="text-white text-xl font-bold">{item.name}</Text>
                <View className="flex-row items-center gap-4 mt-2">

                <FontAwesome name="phone" size={18} color="#71FD55" />
                  <Text className="text-lg font-semibold text-white">{item.phone}</Text>
                </View>
              </View>
            </View>
            <View className="w-full bg-white h-px mt-4"/>
            <TouchableOpacity className="bg-btn_red h-12 rounded-xl py-2 mt-4">
              <Text className="text-white text-center font-bold">Remove</Text>
            </TouchableOpacity>
          </View>
        )}
        contentContainerStyle={{ paddingBottom: 20 }} // Adds spacing at bottom
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}
