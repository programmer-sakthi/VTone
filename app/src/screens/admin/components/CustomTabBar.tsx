import { Text, TouchableOpacity, View } from "react-native";


export default function CustomTabBar({
    state,
    descriptors,
    navigation,
    type,
  }: {
    state: any;
    descriptors: any;
    navigation: any;
  type: string;
  }) {
    return (
      <View className="bg-black">
        <View className="rounded-b-2xl bg-[#222] p-4">
          <View className="flex-row rounded-xl bg-black p-1">
            {state.routes.map((route: any, index: number) => {
              const isFocused = state.index === index;
  
              return (
                <TouchableOpacity
                  key={route.key}
                  onPress={() => navigation.navigate(route.name)}
                  className={`flex-1 rounded-lg p-3 ${isFocused ? 'bg-gray-600' : 'bg-transparent'}`}>
                  <Text
                    className={`text-center text-lg font-bold ${isFocused ? 'text-white' : 'text-gray-300'}`}>
                    {route.name} {type}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </View>
    );
  }
  