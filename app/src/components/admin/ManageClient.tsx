import { useContext, useEffect, useState } from 'react';
import {
  FlatList,
  Image,
  Text,
  View,
  ActivityIndicator,
  TouchableOpacity,
  Modal,
  Pressable,
  SafeAreaView,
} from 'react-native';
// import { SafeAreaView } from 'react-native-safe-area-context';
import { AdminContext } from '~/navigation/admin/AdminStack';
import { Ionicons } from '@expo/vector-icons';
import LoaderSpinner from '../LoaderSpinner';
import ClientFilterModal from '../modal/ClientFilterModal';
import { Phone } from 'lucide-react-native';

interface FeeDetails {
  plan: 'yearly' | 'monthly' | 'half-yearly' | 'quarterly';
  lastFeeDate: string;
}

interface Client {
  id: string;
  name: string;
  phone: string;
  gender: string;
  weight: number;
  height: number;
  profilePicture?: string;
  trainerName?: string;
  feeDetails?: FeeDetails;
}

const PLAN_TYPES = ['yearly', 'monthly', 'half-yearly', 'quarterly'] as const;

const ManageClient = ({ navigation }: any) => {
  const { clients, loading } = useContext(AdminContext);

  // Filter state
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [selectedTrainer, setSelectedTrainer] = useState<string | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  // Get unique trainer names from clients
  const trainerNames = Array.from(
    new Set(clients?.map((c: Client) => c.trainerName).filter(Boolean))
  ) as string[];

  // Filter logic
  const filteredClients = clients.filter((client: Client) => {
    let trainerMatch = true;
    let planMatch = true;
    if (selectedTrainer) {
      trainerMatch = client.trainerName === selectedTrainer;
    }
    if (selectedPlan) {
      planMatch = client.feeDetails?.plan === selectedPlan;
    }
    return trainerMatch && planMatch;
  });

  if (loading) {
    return <LoaderSpinner />;
  }

  return (
    <SafeAreaView className="flex-1 bg-body_bg">
      <View className="mt-3 flex-row items-center justify-between px-4">
        <Text className="text-xl font-bold text-white">Clients</Text>
        <TouchableOpacity
          onPress={() => setFilterModalVisible(true)}
          style={{ padding: 8, backgroundColor: '#24262B', borderRadius: 8 }}>
          <Ionicons name="filter" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Filter Modal */}
      <ClientFilterModal
        visible={filterModalVisible}
        onClose={() => setFilterModalVisible(false)}
        trainerNames={trainerNames}
        selectedTrainer={selectedTrainer}
        setSelectedTrainer={setSelectedTrainer}
        selectedPlan={selectedPlan}
        setSelectedPlan={setSelectedPlan}
        PLAN_TYPES={PLAN_TYPES}
      />
      <FlatList
        className="mt-2"
        data={filteredClients}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => {
              navigation.navigate('ClientProfile', {
                clientId: item.id,
                clientData: item,
              });
            }}
            className="mx-4 my-1 rounded-3xl bg-gray-90/70">
            <View className="flex-row items-center px-4 py-6">
              <Image
                source={{
                  uri: item?.profilePicture,
                }}
                className="mr-3 h-20 w-20 rounded-xl"
              />
              <View className="flex-1 flex-row items-center justify-between pr-4">
                <View className="flex-1 justify-between gap-2">
                  <Text className="text-xl font-semibold text-white">{item.name}</Text>
                  {/* <Text className="text-sm text-gray-400">ID: {item.id}</Text> */}
                  <Text className="text-sm font-bold text-gray-400">
                    <Phone fill={'yellow'} size={12} /> {''} {item.phone}
                  </Text>
                </View>
                {item.feeDetails && (
                  <View className="mt-1 flex">
                    <Text className="text-lg font-semibold text-emerald-400">
                      {item.feeDetails.plan.charAt(0).toUpperCase() + item.feeDetails.plan.slice(1)}{' '}
                      Plan
                    </Text>
                    <Text className="text-sm font-medium text-gray-400">
                      Last paid: {new Date(item.feeDetails.lastFeeDate).toLocaleDateString()}
                    </Text>
                    {item.trainerName && (
                      <Text className="mt-1 text-sm font-medium text-gray-400">
                        Trainer: {item.trainerName}
                      </Text>
                    )}
                  </View>
                )}
              </View>
            </View>
          </TouchableOpacity>
        )}
        contentContainerStyle={{ paddingBottom: 20 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <Text className="mt-8 text-center text-white">
            No clients found for selected filters.
          </Text>
        }
      />
    </SafeAreaView>
  );
};

export default ManageClient;
