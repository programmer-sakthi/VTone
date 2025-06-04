import { FC } from 'react';
import { Text, TextInput, TextInputProps, View } from 'react-native';

interface InputFieldProps extends TextInputProps {
  label: string;
  onChangeText: (text: string) => void; // Ensure this is required
}

const InputField: FC<InputFieldProps> = ({ label, onChangeText, ...textInputProps }) => (
  <View className="w-full gap-2">
    <Text className="text-white font-semibold text-lg">{label}</Text>
    <TextInput
      className="rounded-2xl bg-gray-90 p-4 text-white font-semibold text-lg"
      placeholderTextColor="#81858D"
      onChangeText={(text) => {
        onChangeText(text);
      }}
      {...textInputProps}
    />
  </View>
);

export default InputField;
