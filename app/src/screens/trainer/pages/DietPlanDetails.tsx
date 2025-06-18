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
    Alert.alert('Delete Diet Plan', `Are you sure you want to delete "${plan.dietPlanName}"?`, [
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
              {
                text: 'OK',
                onPress: () => {
                  fetchData && fetchData();
                  navigation.goBack();
                },
              },
            ]);
          } else {
            Alert.alert('Error', res.message);
          }
        },
      },
    ]);
  };

  return (
    <View className="flex-1 bg-black">
      <View className="h-4 rounded-b-4xl bg-header_bg" />
      <View className="flex-1 justify-between px-4 pb-20 pt-4">
        <View>
          <View className="items-center">
            <Image
              source={{ uri: plan.dietPlanPicture }}
              className="mb-4 h-80 w-96 rounded-2xl"
              resizeMode="cover"
            />
          </View>
          <Text className="pl-8 text-4xl font-bold text-white">{plan.dietPlanName}</Text>
          <Text className="mt-1 pl-8 text-base text-lg text-gray-400">
            Last Edited by: {plan.lastEditor}
          </Text>
        </View>
        <View>
          <TouchableOpacity
            onPress={openPDF}
            className="h-14 items-center justify-center rounded-xl bg-red-600/80">
            <Text className="text-xl font-semibold text-white">View Diet Plan PDF</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => navigation.navigate('Edit Diet Plan', { plan })}
            className="mt-4 h-14 items-center justify-center rounded-xl bg-red-600">
            <Text className="text-xl font-semibold text-white">Edit Plan</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleDelete}
            className="mt-4 h-14 flex-row items-center justify-center rounded-xl bg-gray-800">
            <Text className="text-lg font-bold text-red-500">Delete Plan</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export default DietPlanDetails;
