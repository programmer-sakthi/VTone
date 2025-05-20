import { FontAwesome } from '@expo/vector-icons';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { Alert, Text, TouchableOpacity } from 'react-native';
import { fetchDietPlan } from '~/api/client/fetchDietPlan';

const openPDFfromCloudinary = async (url: string) => {
  try {
    let fileName = url.split('/').pop() || 'downloaded';

    // ✅ Ensure .pdf extension
    if (!fileName.endsWith('.pdf')) {
      fileName += '.pdf';
    }
    await WebBrowser.openBrowserAsync(url);

    // const localUri = FileSystem.documentDirectory + fileName;

    // const { uri } = await FileSystem.downloadAsync(url, localUri);

    //     if (await Sharing.isAvailableAsync()) {
    //       await Sharing.shareAsync(uri);
    //     } else {
    //       Alert.alert('Error', 'Sharing is not available on this device.');
    //     }
  } catch (error) {
    console.error('Failed to open PDF:', error);
    Alert.alert('Error', 'Could not open the PDF file.');
  }
};

export const ViewDietPlan = () => {
  const [isLoading, setIsLoading] = useState(false);

  const handleViewDietPlan = async () => {
    try {
      setIsLoading(true);
      const response = await fetchDietPlan();

      if (!response.success) {
        Alert.alert('Diet Plan', response.message || 'Failed to fetch diet plan');
        return;
      }

      if (response.data?.fileUrl) {
        await openPDFfromCloudinary(response.data.fileUrl);
      }
    } catch (error) {
      console.error('Error handling diet plan:', error);
      Alert.alert('Error', 'Failed to process diet plan request');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <TouchableOpacity
      className="mb-6 flex-row items-center justify-between rounded-xl bg-gray-90 p-4 py-5"
      onPress={handleViewDietPlan}
      disabled={isLoading}>
      <Text className="text-xl font-bold text-white">
        {isLoading ? 'Loading...' : 'View Diet Plan'}
      </Text>
      <FontAwesome name="angle-right" size={24} color="white" />
    </TouchableOpacity>
  );
};
