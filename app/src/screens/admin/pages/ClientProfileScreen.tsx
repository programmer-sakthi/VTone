import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  Pressable,
  Alert,
  TextInput,
  Modal,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { NavigationProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import DateTimePicker from '@react-native-community/datetimepicker';
import textStyle from '~/components/textStyle';
import Colors from '~/constants/colors';
import AttendanceCalendar from '~/components/AttendanceCalendar';
import tw from 'twrnc';
import { useState, useEffect, useContext } from 'react';
import { doc, updateDoc, getDoc } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';
import { handleDeleteClient } from '~/api/admin/deleteClient';
import WeightLossTracker from '~/screens/client/components/Progress/WeightLossTrackerWithDetails';
import {
  signInWithEmailAndPassword,
  signOut,
  getAuth,
  updateEmail,
  updatePassword,
  createUserWithEmailAndPassword,
  deleteUser,
} from 'firebase/auth';
import { AdminContext } from '~/navigation/admin/AdminStack';
import { handleFetchClient } from '~/api/admin/fetchClient';
import { updateClientAuth } from '~/api/admin/updateClientAuth';
import OtpPhoneUpdateModal from '~/components/common/OtpPhoneUpdateModal';

const PLAN_TYPES = ['monthly', 'quarterly', 'half-yearly', 'yearly'] as const;

interface FeeDetails {
  plan: (typeof PLAN_TYPES)[number];
  lastFeeDate: string;
}

interface ClientData {
  id: string;
  email: string;
  name: string;
  phone: string;
  gender: string;
  weight: number;
  height: number;
  profileImage?: string;
  trainerName?: string;
  feeDetails?: FeeDetails;
  password?: string;
}

const DEFAULT_PROFILE_IMAGE = process.env.PUBLIC_DEFAULT_PROFILE_PIC;

const ClientProfile = ({ navigation, route }: any) => {
  const { clientId, clientData: initialClientData, fetchClients } = route.params;
  const [clientData, setClientData] = useState<ClientData>(initialClientData);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<(typeof PLAN_TYPES)[number]>(
    clientData?.feeDetails?.plan || 'monthly'
  );
  const [selectedDate, setSelectedDate] = useState(
    clientData?.feeDetails?.lastFeeDate ? new Date(clientData.feeDetails.lastFeeDate) : new Date()
  );
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteStatus, setDeleteStatus] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [editEmail, setEditEmail] = useState(clientData?.email || '');
  const [editPassword, setEditPassword] = useState('123456'); // default password
  const [showPassword, setShowPassword] = useState(true); // eye button default true
  const [editPhoneMode, setEditPhoneMode] = useState(false);
  const [newPhone, setNewPhone] = useState(clientData?.phone || '');
  const [accountModalVisible, setAccountModalVisible] = useState(false);
  const [phoneModalVisible, setPhoneModalVisible] = useState(false);
  const [otpModalVisible, setOtpModalVisible] = useState(false);

  const { fetchData, setClients } = useContext(AdminContext);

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
        notificationSent:false
      });

      await fetchData(handleFetchClient, setClients);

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
              fetchData(handleFetchClient, setClients);

              if (result.success) {
                setDeleteStatus('Updating data...');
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

  // Update client email/password (TrainerProfile logic)
  const handleUpdateAccountDetails = async () => {
    setUpdating(true);
    try {
      const auth = getAuth();

      // Prepare new credentials
      const oldEmail = clientData.email || '';
      const newEmail = editEmail?.trim() || oldEmail;
      const newPassword = editPassword.trim();

      // Edge case: Validate email format
      if (!newEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) {
        Alert.alert('Error', 'Please enter a valid email address.');
        setUpdating(false);
        return;
      }
      // Edge case: Validate password length
      if (!newPassword || newPassword.length < 6) {
        Alert.alert('Error', 'Password must be at least 6 characters.');
        setUpdating(false);
        return;
      }

      // Create new user in Firebase Auth
      let userCredential;
      try {
        userCredential = await createUserWithEmailAndPassword(auth, newEmail, newPassword);
      } catch (error: any) {
        if (error.code === 'auth/email-already-in-use') {
          Alert.alert('Error', 'This email is already in use.');
        } else {
          Alert.alert('Error', error.message || 'Failed to create user.');
        }
        setUpdating(false);
        return;
      }

      // Update Client collection only after successful Auth creation
      const clientRef = doc(db, 'Clients', clientId);
      await updateDoc(clientRef, {
        email: newEmail,
        password: newPassword,
      });

      setClientData((prev) => ({
        ...prev,
        email: newEmail,
        password: newPassword,
      }));
      setAccountModalVisible(false);
      Alert.alert('Success', 'Account details updated!');

      // Fetch latest data for clients
      fetchData && fetchData(handleFetchClient, setClients);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to update account details.');
      console.error('Error updating client account:', error);
    } finally {
      setUpdating(false);
    }
  };

  const handleUpdatePhone = async () => {
    if (!newPhone || newPhone.length !== 10 || isNaN(Number(newPhone))) {
      Alert.alert('Error', 'Please enter a valid 10-digit phone number.');
      return;
    }
    setUpdating(true);
    try {
      const clientRef = doc(db, 'Clients', clientId);
      await updateDoc(clientRef, { phone: newPhone });
      await fetchData(handleFetchClient, setClients);
      setClientData((prev) => ({ ...prev, phone: newPhone }));
      setEditPhoneMode(false);
      Alert.alert('Success', 'Phone number updated!');
    } catch (error) {
      console.error('Error updating phone:', error);
      Alert.alert('Error', 'Failed to update phone number.');
    } finally {
      setUpdating(false);
    }
  };

  useEffect(() => {
    if (accountModalVisible) {
      setEditEmail(clientData?.email || '');
    }
  }, [accountModalVisible, clientData]);

  return (
    <View style={tw`flex-1 bg-black`}>
      <ScrollView>
        {/* Header Section */}
        <LinearGradient
          colors={['rgba(253,85,85,0.4)', 'rgba(17,18,20,0)']}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={tw`px-4 pt-12 pb-4`}>
          <View style={tw`flex-row justify-between items-center`}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              className="mb-4 h-10 w-10 items-center justify-center rounded-xl bg-[#2E2E2E]">
              <Ionicons name="chevron-back" size={24} color={Colors.whiteShade} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={confirmDeleteClient}
              disabled={isDeleting}
              className="mb-4 h-10 w-10 items-center justify-center rounded-xl bg-red-400/30">
              <Ionicons
                name="trash-outline"
                size={20}
                color={isDeleting ? Colors.gray : '#FD5555'}
              />
            </TouchableOpacity>
          </View>
          <View style={tw`items-center mt-4 gap-2`}>
            <Image
              source={{
                uri: clientData?.profileImage || DEFAULT_PROFILE_IMAGE,
              }}
              className="h-32 w-32 rounded-2xl"
            />
            <Text style={textStyle(18, '600', Colors.whiteShade)}>{clientData?.name}</Text>
            {clientData?.trainerName ? (
              <Text style={textStyle(14, '400', Colors.whiteShade)}>
                Trainer: {clientData.trainerName}
              </Text>
            ) : null}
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
            <View style={tw`bg-[#24262BB2] rounded-2xl p-4`}>
              {' '}
              {/* Updated background and rounding */}
              <View style={tw`flex-row justify-between items-center`}>
                <Text style={textStyle(16, '600', Colors.whiteShade)}>Plan Type</Text>
                <Text style={textStyle(14, '600', '#22C55E')}>
                  {clientData?.feeDetails?.plan
                    ? formatPlanName(clientData.feeDetails.plan)
                    : 'Not Set'}
                </Text>
              </View>
              <View className="my-3 h-px w-full bg-gray-700" />
              <View style={tw`flex-row justify-between items-center`}>
                <Text style={textStyle(16, '600', Colors.whiteShade)}>Last Payment</Text>
                <Text style={textStyle(14, '500', Colors.whiteShade)}>
                  {clientData?.feeDetails?.lastFeeDate
                    ? new Date(clientData.feeDetails.lastFeeDate).toLocaleDateString()
                    : 'Not Set'}
                </Text>
              </View>
            </View>
          </View>

          {/* Account Details Section */}
          <View style={tw`flex-row justify-between items-center mt-4 mb-2`}>
            <Text style={textStyle(16, '600', Colors.whiteShade)}>Account Details</Text>
            <TouchableOpacity onPress={() => setAccountModalVisible(true)}>
              <Ionicons name="pencil" size={20} color={Colors.whiteShade} />
            </TouchableOpacity>
          </View>
          <View style={tw`bg-[#24262BB2] rounded-2xl p-4 mb-4`}>
            <View style={tw`flex-row justify-between mb-1`}>
              <Text style={textStyle(16, '600', Colors.whiteShade)}>Email:</Text>
              <Text style={textStyle(14, '500', Colors.whiteShade)}>
                {clientData?.email || '-'}
              </Text>
            </View>
          </View>

          {/* Phone Number Section */}
          <View style={tw`flex-row justify-between items-center mb-2`}>
            <Text style={textStyle(16, '600', Colors.whiteShade)}>Phone Number</Text>
            <TouchableOpacity onPress={() => setOtpModalVisible(true)}>
              <Ionicons name="pencil" size={20} color={Colors.whiteShade} />
            </TouchableOpacity>
          </View>
          <View style={tw`bg-[#24262BB2] rounded-2xl p-4 mb-4`}>
            {' '}
            {/* Updated background and rounding */}
            <Text style={textStyle(17, '600', Colors.whiteShade)}>
              {clientData?.phone || '-'}
            </Text>{' '}
            {/* Adjusted text style */}
          </View>

          {/* Personal Metrics Section */}
          <Text style={textStyle(16, '600', Colors.whiteShade)}>Personal Metrics</Text>
          <View style={tw`bg-[#24262BB2] rounded-2xl p-4 mt-2 gap-2`}>
            {' '}
            {/* Updated background and rounding */}
            {[
              ['Gender', clientData?.gender],
              ['Weight', clientData?.weight],
              ['Height', clientData?.height],
            ].map(([label, value], index) => (
              <View key={index} style={tw`mb-1 pb-1 gap-5`}>
                {' '}
                {/* Adjusted spacing */}
                <View style={tw`flex-1 flex-row justify-between`}>
                  <Text style={textStyle(16, '500', Colors.whiteShade)}>{label}:</Text>
                  <Text style={textStyle(14, '600', Colors.whiteShade)}>{value}</Text>
                </View>
                {index < 2 && <View style={tw`w-full h-px bg-gray-800`} />} {/* Adjusted divider */}
              </View>
            ))}
          </View>

          <Text style={[textStyle(16, '600', Colors.whiteShade), tw`mt-4`]}>Progress</Text>
          <View style={tw`bg-transparent rounded-2xl py-4 mt-2`}>
            {' '}
            {/* Updated background and rounding */}
            <WeightLossTracker clientId={clientId} />
          </View>

          <Text style={[textStyle(16, '600', Colors.whiteShade), tw`mt-4`]}>Attendance</Text>
          <View style={tw`bg-transparent rounded-2xl mt-2 mb-4`}>
            {' '}
            {/* Updated background and rounding */}
            <AttendanceCalendar clientId={clientId} />
          </View>
        </View>
      </ScrollView>

      {/* Delete Loading Modal */}
      <Modal transparent={true} visible={isDeleting} animationType="fade" onRequestClose={() => {}}>
        <View style={tw`flex-1 bg-black/50 justify-center items-center`}>
          <View style={tw`bg-[#1D1E24] p-6 rounded-2xl min-w-[200px] items-center`}>
            <ActivityIndicator size="large" color="#FD5555" />
            <Text style={tw`text-white font-medium mt-4 text-center`}>{deleteStatus}</Text>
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
                    selectedPlan === plan ? 'bg-[#FD5555]' : 'bg-gray-800'
                  }`}>
                  {' '}
                  {/* Updated button color */}
                  <Text
                    style={textStyle(
                      14,
                      '500',
                      selectedPlan === plan ? '#FFFFFF' : Colors.whiteShade
                    )}>
                    {plan.charAt(0).toUpperCase() + plan.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[textStyle(14, '500', Colors.whiteShade), tw`mt-4 mb-2`]}>
              Last Payment Date
            </Text>
            <TouchableOpacity
              onPress={() => setShowDatePicker(true)}
              style={tw`bg-gray-800 p-4 rounded-2xl mb-4`}>
              {' '}
              {/* Updated rounding */}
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
              style={tw`bg-[#FD5555] p-4 rounded-2xl mt-4`}>
              {' '}
              {/* Updated button color and rounding */}
              <Text style={tw`text-white text-center font-semibold`}>
                {updating ? 'Updating...' : 'Update Fee Details'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Account Details Edit Modal (TrainerProfile style) */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={accountModalVisible}
        onRequestClose={() => setAccountModalVisible(false)}
      >
        <View style={tw`flex-1 justify-end`}>
          <View style={tw`bg-[#1D1E24] rounded-t-3xl p-4`}>
            <ScrollView>
              <View style={tw`flex-row justify-between items-center mb-4`}>
                <Text style={textStyle(18, '600', Colors.whiteShade)}>Edit Account Details</Text>
                <TouchableOpacity onPress={() => setAccountModalVisible(false)}>
                  <Ionicons name="close" size={24} color={Colors.whiteShade} />
                </TouchableOpacity>
              </View>
              <View style={tw`mb-3`}>
                <Text style={textStyle(14, '500', Colors.whiteShade)}>Email</Text>
                <TextInput
                  style={tw`bg-gray-800 text-white rounded-2xl px-3 py-2 mt-1`}
                  value={editEmail}
                  onChangeText={setEditEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  placeholder="Enter email"
                />
              </View>
              <View style={tw`mb-3`}>
                <Text style={textStyle(14, '500', Colors.whiteShade)}>Password</Text>
                <View style={tw`flex-row items-center`}>
                  <TextInput
                    style={tw`bg-gray-800 text-white rounded-2xl px-3 py-2 flex-1`}
                    value={editPassword}
                    onChangeText={setEditPassword}
                    secureTextEntry={showPassword}
                    placeholder="Default is 123456"
                  />
                  <TouchableOpacity
                    style={tw`ml-2`}
                    onPress={() => setShowPassword((prev) => !prev)}
                  >
                    <Ionicons
                      name={showPassword ? 'eye-off' : 'eye'}
                      size={22}
                      color={Colors.whiteShade}
                    />
                  </TouchableOpacity>
                </View>
              </View>
              {/* Optional: Show error message here if you have error state */}
              <TouchableOpacity
                style={tw`bg-[#FD5555] p-3 rounded-2xl mt-2`}
                onPress={async () => {
                  await handleUpdateAccountDetails();
                  setAccountModalVisible(false);
                }}
                disabled={updating}
              >
                <Text style={tw`text-white text-center font-semibold`}>
                  {updating ? 'Updating...' : 'Save Changes'}
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Phone Edit Modal */}
      <OtpPhoneUpdateModal
        visible={otpModalVisible}
        onClose={() => setOtpModalVisible(false)}
        userId={clientId}
        initialPhone={clientData?.phone || ''}
        collection="Clients"
        userName={clientData?.name || ''}
        onSuccess={(phone) => {
          setClientData((prev) => ({ ...prev, phone }));
          setOtpModalVisible(false);
        }}
      />
    </View>
  );
};

export default ClientProfile;
