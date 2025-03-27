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
      <View className="bg-body_bg">
        <View className="rounded-b-3xl bg-header_bg p-4">
          <View className="flex-row rounded-2xl bg-black p-2">
            {state.routes.map((route: any, index: number) => {
              const isFocused = state.index === index;
  
              return (
                <TouchableOpacity
                  key={route.key}
                  onPress={() => navigation.navigate(route.name)}
                  className={`flex-1 h-14 items-center justify-center rounded-xl p-3 ${isFocused ? 'bg-gray-600' : 'bg-transparent'}`}>
                  <Text
                    className={`text-center text-xl font-bold ${isFocused ? 'text-white' : 'text-gray-300'}`}>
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
  