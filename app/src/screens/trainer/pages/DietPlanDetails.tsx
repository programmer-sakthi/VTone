import { View, Text, Image, TouchableOpacity, Linking, ScrollView, Alert } from 'react-native';
import React, { useContext } from 'react';
import { TrainerContext } from '~/navigation/trainer/TrainerStack';
import { handleDeleteDietPlan } from '~/api/trainer/DeleteDietPlan'; // You need to create this API

const DietPlanDetails = ({ navigation, route }: any) => {
  const { plan } = route.params;
  const { fetchData } = useContext(TrainerContext);

  const openPDF = () => {
    Linking.openURL(plan.dietFileUrl);
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Diet Plan',
      `Are you sure you want to delete "${plan.dietPlanName}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const res = await handleDeleteDietPlan(
              plan.dietPlanId,
              plan.dietPlanPicture,
              plan.dietFileUrl
            );
            if (res.success) {
              Alert.alert('Deleted', res.message, [
                { text: 'OK', onPress: () => {
                  fetchData && fetchData();
                  navigation.goBack();
                }}
              ]);
            } else {
              Alert.alert('Error', res.message);
            }
          }
        }
      ]
    );
  };

  return (
    <View className="flex-1 bg-black">
      <View className="h-4 rounded-b-3xl bg-header_bg" />
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }} className="px-4 pt-4">

        <View className="items-center mb-6">
          <Image
            source={{ uri: plan.dietPlanPicture }}
            className="h-96 w-96 rounded-2xl mb-4"
            resizeMode="cover"
          />
          <Text className="text-4xl font-bold text-white">{plan.dietPlanName}</Text>
          <Text className="text-base text-gray-400 mt-1 text-lg">Last Edited by: {plan.lastEditor}</Text>
        </View>

        <TouchableOpacity
          onPress={openPDF}
          className="h-14 bg-green-600 rounded-xl justify-center items-center"
        >
          <Text className="text-white text-xl font-semibold">View Diet Plan PDF</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => navigation.navigate('Edit Diet Plan', { plan })}
          className="h-14 bg-red-600 rounded-xl justify-center items-center mt-6"
        >
          <Text className="text-white text-xl font-semibold">Edit Plan</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={handleDelete}
          className="h-14 bg-gray-800 rounded-xl justify-center items-center mt-6 flex-row"
        >
          <Text className="text-lg font-bold text-red-500">Delete Plan</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

export default DietPlanDetails;
