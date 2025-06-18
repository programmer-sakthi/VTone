import React from 'react';
import { Modal, View, Text, Pressable, ActivityIndicator } from 'react-native';

interface CustomModalProps {
  visible: boolean;
  title?: string;
  message?: string;
  onClose: () => void;
  loading?: boolean;
}

const CustomModal: React.FC<CustomModalProps> = ({
  visible,
  title = 'Notice',
  message,
  onClose,
  loading = false,
}) => {
  return (
    <Modal visible={visible} animationType="fade" transparent>
      <View className="flex-1 items-center justify-center bg-black/70 px-6">
        <View className="w-full max-w-md rounded-2xl bg-[#1c1c1e] p-6">
          <Text className="mb-2 text-lg font-bold text-white">{title}</Text>
          <Text className="mb-4 text-white">{message}</Text>

          {loading ? (
            <ActivityIndicator color="#FD5555" size="large" />
          ) : (
            <Pressable
              onPress={onClose}
              className="mt-2 items-center rounded-lg bg-[#FD5555] px-4 py-3">
              <Text className="font-semibold text-white">OK</Text>
            </Pressable>
          )}
        </View>
      </View>
    </Modal>
  );
};

export default CustomModal;
