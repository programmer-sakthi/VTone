import { Ionicons } from '@expo/vector-icons';
import { Text, TouchableOpacity, View } from 'react-native';

type Props = {
  onBack: () => void;
};

const Header = ({ onBack }: Props) => (
  <View className="flex-row items-center justify-between">
    <TouchableOpacity
      className="h-10 w-10 items-center justify-center rounded-lg bg-[#0000004D]"
      onPress={onBack}>
      <Ionicons name="chevron-back" size={24} color="white" />
    </TouchableOpacity>
    <Text className="text-2xl font-bold text-white">Achievements</Text>
    <TouchableOpacity className="h-10 w-10 items-center justify-center rounded-lg bg-[#0000004D]">
      <Ionicons name="gift" size={24} color="white" />
    </TouchableOpacity>
  </View>
);

export default Header;
