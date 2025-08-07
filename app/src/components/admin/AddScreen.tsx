import { useEffect, useState, useContext } from 'react';
import { Alert, Pressable, ScrollView, Text, View, Modal, ActivityIndicator } from 'react-native';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import InputField from '~/components/InputField';
import { AdminContext } from '~/navigation/admin/AdminStack';
import { handleFetchClient } from '~/api/admin/fetchClient';
import { handleTrainerFetch } from '~/api/admin/fetchTrainer';

const PLAN_TYPES = ['monthly', 'quarterly', 'half-yearly', 'yearly'] as const;
const CLIENT_TYPES = ['General', 'Personal Training'] as const;
type PlanType = (typeof PLAN_TYPES)[number];
type ClientType = (typeof CLIENT_TYPES)[number];

interface AddScreenProps {
  type: 'trainer' | 'client';
  onSubmit: (data: {
    name: string;
    id: string;
    password: string;
    email: string;
    phone: string;
    joiningDate?: string;
    feeDetails?: {
      plan: PlanType;
      lastFeeDate: string;
    };
  }) => Promise<void>;
  navigation: any;
}

const AddScreen: React.FC<AddScreenProps> = ({ type, onSubmit, navigation }) => {
  const [id, setId] = useState('');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [notificationSent,setNotificationSent] = useState(false);
  const [password, setPassword] = useState('');
  const [joiningDate, setJoiningDate] = useState<Date>(new Date());
  const [selectedPlan, setSelectedPlan] = useState<PlanType>('monthly');
   const [ClientType, setClientType] = useState<ClientType>('General');
  const [lastFeeDate, setLastFeeDate] = useState<Date>(new Date());
  const [isDatePickerVisible, setDatePickerVisibility] = useState(false);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalMsg, setModalMsg] = useState('');

  const { fetchData, setClients, setTrainers, clients, trainers } = useContext(AdminContext);

  // Auto-generate next ID based on last doc in collection
  useEffect(() => {
    let lastId = '';
    if (type === 'client' && clients && clients.length > 0) {
      // Sort clients by id and get the last one
      const sorted = [...clients].sort((a: any, b: any) => (a.id > b.id ? 1 : -1));
      lastId = sorted[sorted.length - 1].id;
    } else if (type === 'trainer' && trainers && trainers.length > 0) {
      // Sort trainers by id and get the last one
      const sorted = [...trainers].sort((a: any, b: any) => (a.id > b.id ? 1 : -1));
      lastId = sorted[sorted.length - 1].id;
    }

    if (lastId) {
      // Extract prefix and number (e.g., T009 -> T, 009)
      const match = lastId.match(/^([A-Za-z]+)(\d+)$/);
      if (match) {
        const prefix = match[1];
        const num = parseInt(match[2], 10) + 1;
        const newId = `${prefix}${num.toString().padStart(match[2].length, '0')}`;
        setId(newId);
      }
    } else {
      setId(type === 'trainer' ? 'T001' : 'C001');
    }
  }, [type, clients, trainers]);

  const showDatePicker = () => setDatePickerVisibility(true);
  const hideDatePicker = () => setDatePickerVisibility(false);

  const handleConfirm = (date: Date) => {
    setJoiningDate(date);
    setLastFeeDate(date);
    hideDatePicker();
  };

  const handleSubmit = async () => {
    if (!name || !id || !password || !phone) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (!/\S+@\S+\.\S+/.test(email)) {
      Alert.alert('Error', 'Invalid email format');
      return;
    }

    if (phone.length !== 10 || isNaN(Number(phone))) {
      Alert.alert('Error', 'Phone number must be 10 digits long');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters long');
      return;
    }

    // Check for duplicate ID
    if (
      (type === 'client' && clients?.some((c: any) => c.id === id)) ||
      (type === 'trainer' && trainers?.some((t: any) => t.trainerId === id || t.id === id))
    ) {
      setModalMsg(`A ${type} with this ID already exists.\nPlease try a different ID.`);
      setModalVisible(true);
      return;
    }

    try {
      setLoading(true);
      const data = {
        name,
        id,
        password,
        email,
        phone,
        ...(type === 'client' && {
          ClientType,
          notificationSent,
          joiningDate: joiningDate.toISOString().split('T')[0],
          feeDetails: {
            plan: selectedPlan,
            lastFeeDate: lastFeeDate.toISOString(),
          },
        }),
      };

      await onSubmit(data);

      // Fetch updated data and navigate based on type
      if (type === 'client') {
        await fetchData(handleFetchClient, setClients);
        navigation.navigate('Manage'); // Use correct tab name for clients
      } else {
        await fetchData(handleTrainerFetch, setTrainers);
        navigation.navigate('Manage'); // Use correct tab name for trainers
      }

      Alert.alert('Success', `${type === 'trainer' ? 'Trainer' : 'Client'} added successfully`);
    } catch (error) {
      console.error('Error adding document: ', error);
      Alert.alert('Error', `Failed to add ${type}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        <View className="flex-1 items-center justify-between bg-[#111214] p-2 py-8">
          <View className="w-full items-center gap-4 px-3">
            <InputField
              label={`Enter ${type === 'trainer' ? 'Trainer' : 'Client'} Email`}
              placeholder="abc@gmail.com"
              value={email}
              onChangeText={setEmail}
            />
            <InputField
              label={`Enter ${type === 'trainer' ? 'Trainer' : 'Client'} ID`}
              placeholder={`e.g., ${type === 'trainer' ? 'T001' : 'C001'}`}
              value={id}
              onChangeText={setId}
            />
            <InputField
              label={`Enter ${type === 'trainer' ? 'Trainer' : 'Client'} Name`}
              placeholder={`e.g., ${type === 'trainer' ? 'Lucy' : 'John'}`}
              value={name}
              onChangeText={setName}
            />
            <InputField
              label={`Enter ${type === 'trainer' ? 'Trainer' : 'Client'} Phone Number`}
              placeholder="e.g., 1234567890"
              value={phone}
              onChangeText={setPhone}
            />
            <InputField
              label="Enter Password"
              placeholder="Can be same as ID"
              value={password}
              secureTextEntry
              onChangeText={setPassword}
            />

            {/* Client Only: Joining Date and Fee Details */}
            {type === 'client' && (
              <>
                <View className="w-full gap-2">
                  <Text className="text-lg font-semibold text-white">Select Joining Date</Text>
                  <Pressable
                    onPress={showDatePicker}
                    className="w-full rounded-2xl border-2 border-gray-500 p-4">
                    <Text className="text-lg font-semibold text-white">
                      {joiningDate.toDateString()}
                    </Text>
                  </Pressable>

                  <DateTimePickerModal
                    isVisible={isDatePickerVisible}
                    mode="date"
                    date={joiningDate}
                    onConfirm={handleConfirm}
                    onCancel={hideDatePicker}
                  />
                </View>

                {/* Fee Plan Selection */}
                <View className="gap-2">
                  <Text className="text-lg font-semibold text-white">Select Fee Plan</Text>
                  <View className="flex-row flex-wrap gap-2">
                    {PLAN_TYPES.map((plan) => (
                      <Pressable
                        key={plan}
                        onPress={() => setSelectedPlan(plan)}
                        className={`rounded-full px-6 py-3 ${
                          selectedPlan === plan ? 'bg-[#FD5555]' : 'bg-gray-800'
                        }`}>
                        <Text className="capitalize text-white">{plan}</Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
                <View className="gap-2 w-full">
                  <Text className="text-lg font-semibold text-white">Client type</Text>
                  <View className="flex-row flex-wrap gap-2">
                    {CLIENT_TYPES.map((plan) => (
                      <Pressable
                        key={plan}
                        onPress={() => setClientType(plan)}
                        className={`rounded-full px-6 py-3 ${
                          ClientType === plan ? 'bg-[#FD5555]' : 'bg-gray-800'
                        }`}>
                        <Text className="capitalize text-white">{plan}</Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
                <View className="w-full gap-2">
                  <Text className="mb-2 text-lg font-semibold text-white">
                    Payment Date ( Joining Date)
                  </Text>
                  <View className="w-full rounded-2xl border-2 border-gray-500 p-4">
                    <Text className="text-lg font-semibold text-gray-400">
                      {lastFeeDate.toDateString()}
                    </Text>
                  </View>
                </View>
              </>
            )}
          </View>

          <View className="mt-10 w-[90%]">
            <Pressable
              className="w-full items-center rounded-xl bg-[#FD5555] p-5"
              onPress={handleSubmit}>
              <Text className="font-bold text-white">
                Add {type === 'trainer' ? 'Trainer' : 'Client'}
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
      {/* Loader Modal */}
      {loading && (
        <Modal transparent visible>
          <View
            style={{
              flex: 1,
              backgroundColor: 'rgba(0,0,0,0.7)',
              justifyContent: 'center',
              alignItems: 'center',
            }}>
            <View
              style={{
                backgroundColor: '#24262B',
                padding: 32,
                borderRadius: 16,
                alignItems: 'center',
              }}>
              <ActivityIndicator size="large" color="#FD5555" />
              <Text style={{ color: '#fff', marginTop: 16, fontSize: 16 }}>
                Adding {type === 'trainer' ? 'Trainer' : 'Client'}...
              </Text>
            </View>
          </View>
        </Modal>
      )}
      {/* Custom Modal for duplicate ID */}
      <Modal
        transparent
        visible={modalVisible}
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}>
        <View
          style={{
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.7)',
            justifyContent: 'center',
            alignItems: 'center',
          }}>
          <View
            style={{
              backgroundColor: '#24262B',
              padding: 32,
              borderRadius: 16,
              alignItems: 'center',
            }}>
            <Text style={{ color: '#fff', fontSize: 16, marginBottom: 16, textAlign: 'center' }}>
              {modalMsg}
            </Text>
            <Pressable
              style={{
                backgroundColor: '#FD5555',
                paddingVertical: 10,
                paddingHorizontal: 24,
                borderRadius: 8,
                marginTop: 8,
              }}
              onPress={() => setModalVisible(false)}>
              <Text style={{ color: '#fff', fontWeight: 'bold' }}>Try Different ID</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
};

export default AddScreen;
