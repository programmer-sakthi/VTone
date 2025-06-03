import { View, Text } from 'react-native';
import { ActivityIndicator } from 'react-native';

const LoaderSpinner = () => {
  return (
    <View className="flex-1 items-center justify-center bg-[#111214]">
      <ActivityIndicator size="large" color="red" />
    </View>
  );
};

export default LoaderSpinner;
