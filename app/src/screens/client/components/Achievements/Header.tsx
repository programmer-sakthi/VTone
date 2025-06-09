import { Ionicons } from '@expo/vector-icons';
import { Text, Pressable, View } from 'react-native';

type Props = {
  onBack: () => void;
  onLeaderboard: () => void;
};

const Header = ({ onBack, onLeaderboard }: Props) => (
  <View className="flex-row items-center justify-between px-4 py-2">
    {/* Back button */}
    <Pressable
      className="h-10 w-10 items-center justify-center rounded-lg bg-[#0000004D]"
      onPress={onBack}
      hitSlop={8}
      accessibilityLabel="Go back">
      <Ionicons name="chevron-back" size={24} color="white" />
    </Pressable>

    {/* Title */}
    <Text className="text-2xl font-bold text-white">Achievements</Text>

    {/* Leaderboard button */}
    <Pressable
      className="h-10 w-10 items-center justify-center rounded-lg bg-[#0000004D]"
      onPress={onLeaderboard}
      hitSlop={8}
      accessibilityLabel="View leaderboard">
      <Ionicons name="podium" size={24} color="white" />
    </Pressable>
  </View>
);

export default Header;
