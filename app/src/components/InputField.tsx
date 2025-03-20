import { Text, TextInput, View } from 'react-native';

const InputField = ({ label, placeholder }: { label: string; placeholder: string }) => (
  <View className="mt-10 w-[90%]">
    <Text className="text-white">{label}</Text>
    <TextInput
      placeholder={placeholder}
      placeholderTextColor="gray"
      className="mt-2 w-[100%] rounded-xl bg-[#24262B] p-5"
    />
  </View>
);

export default InputField;
