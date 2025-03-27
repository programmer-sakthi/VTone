import { Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function CustomHeader({ title }: { title: string }) {
  const navigation = useNavigation();
  if (title === 'AdminHome' || title === 'TrainerProfile') return null;
  return (
    <View className='bg-body_bg'>
      <SafeAreaView
        className={`bg-header_bg p-4 ${title === 'Fees Management' ? 'rounded-b-3xl' : ''}`}>
        <TouchableOpacity
          className="h-10 w-10 items-center justify-center rounded-lg bg-[#0000004D]"
          onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={24} color="white" />
        </TouchableOpacity>

        <Text className="mt-5 text-4xl font-bold text-white">{title}</Text>
      </SafeAreaView>
    </View>
  );
}
