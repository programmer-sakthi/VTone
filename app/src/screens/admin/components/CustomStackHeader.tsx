import { Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import textStyle from '~/components/textStyle';
import Colors from '~/constants/colors';

export default function CustomHeader({
  title,
  mode,
  setMode,
}: {
  title: string;
  mode: 'manage' | 'add';
  setMode: React.Dispatch<React.SetStateAction<'manage' | 'add'>>;
}) {
  const navigation = useNavigation();

  return (
    <View style={{ height: '20%', backgroundColor: Colors.background }}>
      <View
        className="flex-1 flex-col rounded-b-3xl p-4 pt-12"
        style={{ backgroundColor: Colors.gray }}>
        {/* Top row for the back button */}
        <View className="w-full flex-row justify-start">
          <TouchableOpacity
            className="h-10 w-10 items-center justify-center rounded-lg"
            style={{ backgroundColor: '#0000004D' }}
            onPress={() => navigation.goBack()}>
            <Ionicons name="chevron-back" size={22} color="#F5F5F5" />
          </TouchableOpacity>
        </View>

        {/* Title */}
        <Text className="ml-1 mt-3" style={textStyle(16, '500', Colors.whiteShade)}>
          {title}
        </Text>

        {/* Segmented Switch */}
        <View
          className="mt-4 flex-row items-center overflow-hidden rounded-xl p-1"
          style={{ backgroundColor: Colors.black, height: 50 }}>
          {/* Left Segment */}
          <TouchableOpacity
            className="flex-1 items-center rounded-xl py-2"
            style={{ backgroundColor: mode === 'manage' ? Colors.lightgray : Colors.black }}
            onPress={() => setMode('manage')}>
            <Text style={textStyle(16, '600', Colors.white)}>Manage Trainer</Text>
          </TouchableOpacity>

          {/* Right Segment */}
          <TouchableOpacity
            className="flex-1 items-center rounded-xl py-2"
            style={{ backgroundColor: mode === 'add' ? Colors.lightgray : Colors.black }}
            onPress={() => setMode('add')}>
            <Text style={textStyle(16, '600', Colors.white)}>Add Trainer</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}
