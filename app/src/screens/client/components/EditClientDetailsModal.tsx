import React, { useState } from 'react';
import { ActivityIndicator, Modal, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { updateClientDetails } from '~/api/client/updateClientDetails';

interface EditClientDetailsModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: () => void;
  clientId: string;
  initialData: {
    gender: string;
    weight: number;
    height: number;
  };
}

const EditClientDetailsModal: React.FC<EditClientDetailsModalProps> = ({
  visible,
  onClose,
  onSubmit,
  clientId,
  initialData,
}) => {
  const [loading, setLoading] = useState(false);
  const [details, setDetails] = useState({
    gender: initialData.gender,
    weight: initialData.weight.toString(),
    height: initialData.height.toString(),
  });

  const handleSubmit = async () => {
    try {
      setLoading(true);
      await updateClientDetails(clientId, {
        gender: details.gender,
        weight: parseFloat(details.weight),
        height: parseFloat(details.height),
      });
      onSubmit();
      onClose();
    } catch (error) {
      console.error('Error updating details:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 items-center justify-center bg-black/50">
        <View className="w-[90%] rounded-3xl bg-gray-900 p-6">
          <Text className="mb-6 text-center text-2xl font-bold text-white">
            Edit Personal Details
          </Text>

          <View className="mb-4">
            <Text className="mb-2 text-lg font-semibold text-white">Gender</Text>
            <TextInput
              className="rounded-xl bg-gray-800 px-4 py-3 text-lg text-white"
              value={details.gender}
              onChangeText={(text) => setDetails({ ...details, gender: text })}
              placeholder="Enter gender"
              placeholderTextColor="#666"
            />
          </View>

          <View className="mb-4">
            <Text className="mb-2 text-lg font-semibold text-white">Weight (kg)</Text>
            <TextInput
              className="rounded-xl bg-gray-800 px-4 py-3 text-lg text-white"
              value={details.weight}
              onChangeText={(text) => setDetails({ ...details, weight: text })}
              placeholder="Enter weight"
              placeholderTextColor="#666"
              keyboardType="numeric"
            />
          </View>

          <View className="mb-6">
            <Text className="mb-2 text-lg font-semibold text-white">Height (cm)</Text>
            <TextInput
              className="rounded-xl bg-gray-800 px-4 py-3 text-lg text-white"
              value={details.height}
              onChangeText={(text) => setDetails({ ...details, height: text })}
              placeholder="Enter height"
              placeholderTextColor="#666"
              keyboardType="numeric"
            />
          </View>

          <View className="flex-row justify-between">
            <TouchableOpacity className="flex-1 rounded-xl bg-gray-700 py-3" onPress={onClose}>
              <Text className="text-center text-lg font-semibold text-white">Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="ml-4 flex-1 rounded-xl bg-red-500 py-3"
              onPress={handleSubmit}
              disabled={loading}>
              {loading ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text className="text-center text-lg font-semibold text-white">Save</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default EditClientDetailsModal;
