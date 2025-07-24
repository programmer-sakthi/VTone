import { Text, View } from 'react-native';

const PointsDisplay = ({ points } : {points : number}) => (
  <View className="mt-6 items-center">
    <Text className="text-lg text-white">Total Points</Text>
    <Text className="mt-1 text-8xl font-bold text-white">{points}</Text>
  </View>
);

export default PointsDisplay;
