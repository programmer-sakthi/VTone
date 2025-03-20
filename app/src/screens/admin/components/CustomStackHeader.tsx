import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function CustomHeader({ title }: { title: string }) {
  const navigation = useNavigation();

  return (
    <View className='bg-black'>
      <View className={`bg-[#222] p-4  pt-12 ${title === 'Fees Management' ? 'rounded-b-3xl' : ''}`}>
        <TouchableOpacity
          className="h-10 w-10 items-center justify-center rounded-lg bg-gray-700"
          onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={24} color="white" />
        </TouchableOpacity>

        <Text className="mt-2 text-4xl font-bold text-white">{title}</Text>
      </View>
    </View>
  );
}
