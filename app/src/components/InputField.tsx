import { FC } from 'react';
import { Text, TextInput, TextInputProps, View } from 'react-native';

interface InputFieldProps extends TextInputProps {
  label: string;
  onChangeText: (text: string) => void; // Ensure this is required
}

const InputField: FC<InputFieldProps> = ({ label, onChangeText, ...textInputProps }) => (
  <View className="mt-10 w-[90%]">
    <Text className="text-white">{label}</Text>
    <TextInput
      className="mt-2 w-[100%] rounded-xl bg-[#24262B] p-5 text-white"
      placeholderTextColor="gray"
      onChangeText={(text) => {
        onChangeText(text);
      }}
      {...textInputProps}
    />
  </View>
);

export default InputField;
