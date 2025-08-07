import { LinearGradient } from "expo-linear-gradient";
import { useContext } from "react";
import { View, Text, Image, TouchableOpacity } from "react-native";
import { AuthContext } from "~/context/AuthContext";

export default function FeesOverDue({ navigation }: any){
    const { logout } = useContext(AuthContext);
    return <LinearGradient
          colors={['#fd5555', '#000000']}
          start={{ x: 0.6, y: -0.4 }}
          end={{ x: -0.2, y: 0.3 }}
          className="flex-1 items-center justify-center px-8">
          <Image
            source={require('~/constants/images/logo.png')}
            style={{
              width: 250,
              height: 250,
              resizeMode: 'contain',
              marginBottom:150,
            }}
          />
        <View className="flex justify-center">
          <Text className="text-lg text-white m-4">
            Your membership plan is over , Reach out admin for further usage 
          </Text>
            <TouchableOpacity
              className="mx-10 mb-6 px-8 items-center rounded-2xl bg-[#FD5555] p-3"
              onPress={logout}>
              <Text className="text-xl font-bold text-white">Logout</Text>
            </TouchableOpacity>
        </View>
        </LinearGradient>
}