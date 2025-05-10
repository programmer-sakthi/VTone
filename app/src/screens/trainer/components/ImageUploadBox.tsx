import React from 'react';
import { Text, TouchableOpacity, Image } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { ImageUp } from 'lucide-react-native';

type ImageUploadBoxProps = {
  imageUri: string | null;
  setImageUri: (uri: string) => void;
};

export default function ImageUploadBox({ imageUri, setImageUri }: ImageUploadBoxProps) {
  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      alert('Permission to access media library is required!');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);

      console.log('Selected image:', result.assets[0].uri);
    }
  };

  return (
    <TouchableOpacity
      className="mb-6 h-80 items-center justify-center rounded-xl bg-gray-800"
      onPress={pickImage}
    >
      {imageUri ? (
        <Image
          source={{ uri: imageUri }}
          className="h-full w-full rounded-xl"
          resizeMode="cover"
        />
      ) : (
        <>
          <ImageUp size={96} color="#A1A1AA" />
          <Text className="mt-2 text-[#A1A1AA]">Browse Image</Text>
        </>
      )}
    </TouchableOpacity>
  );
}
