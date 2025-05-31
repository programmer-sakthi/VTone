import { View, Text, Image, ScrollView, TouchableOpacity, Pressable, Alert, TextInput, Modal, Platform, ActivityIndicator } from 'react-native';
import { NavigationProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import DateTimePicker from '@react-native-community/datetimepicker';
import textStyle from '~/components/textStyle';
import Colors from '~/constants/colors';
import AttendanceCalendar from '~/components/AttendanceCalendar';
import tw from 'twrnc';
import { useState, useEffect } from 'react';
import { doc, updateDoc, getDoc } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';
import { handleDeleteClient } from '~/api/admin/deleteClient';
import WeightLossTracker from '~/screens/client/components/Progress/WeightLossTrackerWithDetails';

const PLAN_TYPES = ['monthly', 'quarterly', 'half-yearly', 'yearly'] as const;

interface FeeDetails {
  plan: typeof PLAN_TYPES[number];
  lastFeeDate: string;
}

interface ClientData {
  id: string;
  name: string;
  phone: string;
  gender: string;
  weight: number;
  height: number;
  profileImage?: string;
  trainerName?: string;
  feeDetails?: FeeDetails;
}

const DEFAULT_PROFILE_IMAGE = 'https://res.cloudinary.com/defxi9pxp/image/upload/v1746973389/11539820_o9fxo4.png';

const ClientProfile = ({ navigation, route }: any) => {
  const { clientId, clientData: initialClientData, fetchClients } = route.params;
  const [clientData, setClientData] = useState<ClientData>(initialClientData);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<typeof PLAN_TYPES[number]>(
    clientData?.feeDetails?.plan || 'monthly'
  );
  const [selectedDate, setSelectedDate] = useState(
    clientData?.feeDetails?.lastFeeDate ? new Date(clientData.feeDetails.lastFeeDate) : new Date()
  );
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteStatus, setDeleteStatus] = useState('');

  // Function to refresh client data
  const refreshClientData = async () => {
    try {
      const clientRef = doc(db, 'Clients', clientId);
      const clientSnap = await getDoc(clientRef);
      
      if (clientSnap.exists()) {
        const freshData = clientSnap.data() as ClientData;
        setClientData(freshData);
      }
    } catch (error) {
      console.error('Error refreshing client data:', error);
    }
  };

  useEffect(() => {
    refreshClientData();
  }, []);

  const handleUpdateFeeDetails = async () => {
    if (updating) return;
    setUpdating(true);

    try {
      const newFeeDetails = {
        plan: selectedPlan,
        lastFeeDate: selectedDate.toISOString(),
      };

      const clientRef = doc(db, 'Clients', clientId);
      await updateDoc(clientRef, {
        feeDetails: newFeeDetails,
      });

      // Refresh both local and parent screen data
      await refreshClientData();
      if (fetchClients) {
        await fetchClients();
      }

      Alert.alert('Success', 'Fee details updated successfully!');
      setModalVisible(false);
    } catch (error) {
      console.error('Error updating fee details:', error);
      Alert.alert('Error', 'Failed to update fee details. Please try again.');
    } finally {
      setUpdating(false);
    }
  };

  const formatPlanName = (plan: string) => {
    return plan.charAt(0).toUpperCase() + plan.slice(1);
  };

  const confirmDeleteClient = () => {
    Alert.alert(
      'Delete Client',
      'Are you sure you want to delete this client? This action cannot be undone.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              setIsDeleting(true);
              setDeleteStatus('Deleting profile picture...');
              
              const result = await handleDeleteClient(clientId, clientData.profileImage);
              
              if (result.success) {
                setDeleteStatus('Updating data...');
                // Update parent screen if fetchClients exists
                if (fetchClients) {
                  await fetchClients();
                }
                Alert.alert('Success', result.message);
                navigation.goBack();
              } else {
                Alert.alert('Error', result.message);
              }
            } catch (error) {
              console.error('Error in delete process:', error);
              Alert.alert('Error', 'An unexpected error occurred. Please try again.');
            } finally {
              setIsDeleting(false);
              setDeleteStatus('');
            }
          },
        },
      ],
      { cancelable: true }
    );
  };

  return (
    <View style={tw`flex-1 bg-black`}>
      <ScrollView>
        <LinearGradient
          colors={['rgba(253,85,85,0.4)', 'rgba(17,18,20,0)']}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={tw`px-4 pt-12 pb-4`}>
          <View style={tw`flex-row justify-between items-center`}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Ionicons name="arrow-back" size={24} color={Colors.whiteShade} />
            </TouchableOpacity>
            <TouchableOpacity 
              onPress={confirmDeleteClient}
              disabled={isDeleting}
              style={tw`bg-red-500/20 p-2 rounded-full`}>
              <Ionicons 
                name="trash-outline" 
                size={20} 
                color={isDeleting ? Colors.gray : "#FD5555"} 
              />
            </TouchableOpacity>
          </View>
          <View style={tw`items-center mt-4 gap-2`}>
            <Image 
              source={{ 
                uri: clientData?.profileImage || DEFAULT_PROFILE_IMAGE 
              }} 
              style={tw`w-40 h-40 rounded-3xl`} 
            />
            <Text style={textStyle(16, '600', Colors.whiteShade)}>{clientData?.name}</Text>
            <Text style={textStyle(12, '400', Colors.whiteShade)}>
              Trainer {clientData?.trainerName}
            </Text>
          </View>
        </LinearGradient>

        <View style={tw`flex-1 p-4 pb-2`}>
          {/* Fee Details Section */}
          <View style={tw`mb-4`}>
            <View style={tw`flex-row justify-between items-center mb-2`}>
              <Text style={textStyle(16, '600', Colors.whiteShade)}>Fee Details</Text>
              <TouchableOpacity onPress={() => setModalVisible(true)}>
                <Ionicons name="pencil" size={20} color={Colors.whiteShade} />
              </TouchableOpacity>
            </View>
            <View style={tw`bg-gray-90 rounded-4xl p-4`}>
              <View style={tw`flex-row justify-between items-center mb-2`}>
                <Text style={textStyle(14, '500', Colors.whiteShade)}>Plan Type</Text>
                <Text style={textStyle(14, '600', '#22C55E')}>
                  {clientData?.feeDetails?.plan ? formatPlanName(clientData.feeDetails.plan) : 'Not Set'}
                </Text>
              </View>
              <View style={tw`flex-row justify-between items-center`}>
                <Text style={textStyle(14, '500', Colors.whiteShade)}>Last Payment</Text>
                <Text style={textStyle(14, '500', Colors.whiteShade)}>
                  {clientData?.feeDetails?.lastFeeDate 
                    ? new Date(clientData.feeDetails.lastFeeDate).toLocaleDateString() 
                    : 'Not Set'}
                </Text>
              </View>
            </View>
          </View>

          {/* Personal Metrics Section */}
          <Text style={textStyle(16, '600', Colors.whiteShade)}>Personal Metrics</Text>
          <View style={tw`bg-gray-90 rounded-4xl p-4 mt-2 gap-2`}>
            {[
              ['Phone', clientData?.phone],
              ['Gender', clientData?.gender],
              ['Weight', clientData?.weight],
              ['Height', clientData?.height],
            ].map(([label, value], index) => (
              <View key={index} style={tw`mb pb-1 gap-5`}>
                <View style={tw`flex-1 flex-row justify-between`}>
                  <Text style={textStyle(14, '500', Colors.whiteShade)}>{label}:</Text>
                  <Text style={textStyle(14, '600', Colors.whiteShade)}>{value}</Text>
                </View>
                {index < 3 && <View style={tw`w-full h-px bg-gray-800`} />}
              </View>
            ))}
          </View>

          <Text style={[textStyle(16, '600', Colors.whiteShade), tw`mt-4`]}>Progress</Text>
          <View style={tw`bg-neutral-900 rounded-xl p-4 mt-2`}>
          <WeightLossTracker clientId={clientId} />
          </View>

          <Text style={[textStyle(16, '600', Colors.whiteShade), tw`mt-4`]}>Attendance</Text>
          <View style={tw`bg-transparent rounded-xl mt-2 mb-4`}>
            <AttendanceCalendar clientId={clientId} />
          </View>
        </View>
      </ScrollView>

      {/* Delete Loading Modal */}
      <Modal
        transparent={true}
        visible={isDeleting}
        animationType="fade"
        onRequestClose={() => {}}>
        <View style={tw`flex-1 bg-black/50 justify-center items-center`}>
          <View style={tw`bg-[#1D1E24] p-6 rounded-3xl min-w-[200px] items-center`}>
            <ActivityIndicator size="large" color="#FD5555" />
            <Text style={tw`text-white font-medium mt-4 text-center`}>
              {deleteStatus}
            </Text>
          </View>
        </View>
      </Modal>

      {/* Fee Details Edit Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}>
        <View style={tw`flex-1 justify-end`}>
          <View style={tw`bg-[#1D1E24] rounded-t-3xl p-4`}>
            <View style={tw`flex-row justify-between items-center mb-4`}>
              <Text style={textStyle(18, '600', Colors.whiteShade)}>Update Fee Details</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color={Colors.whiteShade} />
              </TouchableOpacity>
            </View>

            <Text style={textStyle(14, '500', Colors.whiteShade)}>Select Plan</Text>
            <View style={tw`flex-row flex-wrap gap-2 my-2`}>
              {PLAN_TYPES.map((plan) => (
                <TouchableOpacity
                  key={plan}
                  onPress={() => setSelectedPlan(plan)}
                  style={tw`px-4 py-2 rounded-full ${
                    selectedPlan === plan ? 'bg-red-500' : 'bg-gray-800'
                  }`}>
                  <Text
                    style={textStyle(14, '500', selectedPlan === plan ? '#FFFFFF' : Colors.whiteShade)}>
                    {plan.charAt(0).toUpperCase() + plan.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[textStyle(14, '500', Colors.whiteShade), tw`mt-4 mb-2`]}>Last Payment Date</Text>
            <TouchableOpacity
              onPress={() => setShowDatePicker(true)}
              style={tw`bg-gray-800 p-4 rounded-xl mb-4`}>
              <Text style={textStyle(14, '500', Colors.whiteShade)}>
                {selectedDate.toLocaleDateString()}
              </Text>
            </TouchableOpacity>

            {showDatePicker && Platform.OS === 'android' && (
              <DateTimePicker
                value={selectedDate}
                mode="date"
                display="default"
                onChange={(event, date) => {
                  setShowDatePicker(false);
                  if (date) {
                    setSelectedDate(date);
                  }
                }}
              />
            )}

            {Platform.OS === 'ios' && (
              <Modal
                animationType="slide"
                transparent={true}
                visible={showDatePicker}
                onRequestClose={() => setShowDatePicker(false)}>
                <View style={tw`flex-1 justify-end bg-black/50`}>
                  <View style={tw`bg-[#1D1E24] p-4`}>
                    <View style={tw`flex-row justify-between items-center mb-4`}>
                      <TouchableOpacity onPress={() => setShowDatePicker(false)}>
                        <Text style={textStyle(16, '600', Colors.whiteShade)}>Cancel</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => {
                          setShowDatePicker(false);
                        }}>
                        <Text style={textStyle(16, '600', Colors.whiteShade)}>Done</Text>
                      </TouchableOpacity>
                    </View>
                    <DateTimePicker
                      value={selectedDate}
                      mode="date"
                      display="spinner"
                      onChange={(event, date) => {
                        if (date) {
                          setSelectedDate(date);
                        }
                      }}
                      style={tw`h-48`}
                    />
                  </View>
                </View>
              </Modal>
            )}

            <TouchableOpacity
              onPress={handleUpdateFeeDetails}
              disabled={updating}
              style={tw`bg-red-500 p-4 rounded-xl mt-4`}>
              <Text style={tw`text-white text-center font-semibold`}>
                {updating ? 'Updating...' : 'Update Fee Details'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default ClientProfile;