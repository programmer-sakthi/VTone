import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { Text, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";


export default function CustomHeader({ title }: { title: string }) {
    const navigation = useNavigation();
  

    return (
      <SafeAreaView className="bg-[#222] p-4">
        <TouchableOpacity
          className="w-10 h-10 bg-black rounded-full items-center justify-center"
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="chevron-back" size={24} color="white" />
        </TouchableOpacity>
  
        <Text className="text-white text-4xl font-bold mt-2">{title}</Text>
      </SafeAreaView>
    );
  }