import { useContext, useEffect, useState } from 'react';
import { FlatList, Image, Text, View, ActivityIndicator, TouchableOpacity, Modal, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AdminContext } from '~/navigation/admin/AdminStack';
import { Ionicons } from '@expo/vector-icons';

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
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-black">
        <ActivityIndicator size="large" color="#FD5555" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-black">
      <View className="px-4 py-2 flex-row items-center justify-between">
        <Text className="text-xl font-bold text-white">Clients</Text>
        <TouchableOpacity
          onPress={() => setFilterModalVisible(true)}
          style={{ padding: 8, backgroundColor: '#24262B', borderRadius: 8 }}
        >
          <Ionicons name="filter" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Filter Modal */}
      <Modal
        visible={filterModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setFilterModalVisible(false)}
      >
        <View style={{
          flex: 1,
          backgroundColor: 'rgba(0,0,0,0.7)',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          <View style={{
            backgroundColor: '#24262B',
            padding: 24,
            borderRadius: 16,
            width: '85%',
            alignItems: 'center'
          }}>
            <Text style={{ color: '#fff', fontSize: 18, fontWeight: 'bold', marginBottom: 12 }}>Filter Clients</Text>
            {/* Trainer Filter */}
            <Text style={{ color: '#fff', fontSize: 15, marginBottom: 6 }}>By Trainer</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 12 }}>
              <Pressable
                onPress={() => setSelectedTrainer(null)}
                style={{
                  backgroundColor: selectedTrainer === null ? '#FD5555' : '#393C43',
                  paddingVertical: 6,
                  paddingHorizontal: 14,
                  borderRadius: 16,
                  margin: 4,
                }}>
                <Text style={{ color: '#fff' }}>All</Text>
              </Pressable>
              {trainerNames.map((name) => (
                <Pressable
                  key={name}
                  onPress={() => setSelectedTrainer(name)}
                  style={{
                    backgroundColor: selectedTrainer === name ? '#FD5555' : '#393C43',
                    paddingVertical: 6,
                    paddingHorizontal: 14,
                    borderRadius: 16,
                    margin: 4,
                  }}>
                  <Text style={{ color: '#fff' }}>{name}</Text>
                </Pressable>
              ))}
            </View>
            {/* Plan Filter */}
            <Text style={{ color: '#fff', fontSize: 15, marginBottom: 6 }}>By Plan</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 12 }}>
              <Pressable
                onPress={() => setSelectedPlan(null)}
                style={{
                  backgroundColor: selectedPlan === null ? '#FD5555' : '#393C43',
                  paddingVertical: 6,
                  paddingHorizontal: 14,
                  borderRadius: 16,
                  margin: 4,
                }}>
                <Text style={{ color: '#fff' }}>All</Text>
              </Pressable>
              {PLAN_TYPES.map((plan) => (
                <Pressable
                  key={plan}
                  onPress={() => setSelectedPlan(plan)}
                  style={{
                    backgroundColor: selectedPlan === plan ? '#FD5555' : '#393C43',
                    paddingVertical: 6,
                    paddingHorizontal: 14,
                    borderRadius: 16,
                    margin: 4,
                  }}>
                  <Text style={{ color: '#fff', textTransform: 'capitalize' }}>{plan}</Text>
                </Pressable>
              ))}
            </View>
            <Pressable
              style={{
                backgroundColor: '#FD5555',
                paddingVertical: 10,
                paddingHorizontal: 24,
                borderRadius: 8,
                marginTop: 8,
              }}
              onPress={() => setFilterModalVisible(false)}
            >
              <Text style={{ color: '#fff', fontWeight: 'bold' }}>Apply</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <FlatList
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
            className="mx-4 my-1 rounded-3xl bg-[#1D1E24]">
            <View className="flex-row items-center px-4 py-6">
              <Image
                source={{
                  uri: item?.profilePicture,
                }}
                className="mr-3 h-16 w-16 rounded-xl"
              />
              <View className="flex-1">
                <View>
                  <Text className="text-lg font-semibold text-white">{item.name}</Text>
                  <Text className="mt-1 text-sm text-gray-400">ID: {item.id}</Text>
                </View>
                <Text className="mt-1 text-sm text-gray-400">📞 {item.phone}</Text>
                {item.feeDetails && (
                  <View className="mt-1 flex-row items-center">
                    <Text className="text-sm text-emerald-400">
                      {item.feeDetails.plan.charAt(0).toUpperCase() + item.feeDetails.plan.slice(1)} Plan
                    </Text>
                    <Text className="ml-2 text-xs text-gray-400">
                      Last paid: {new Date(item.feeDetails.lastFeeDate).toLocaleDateString()}
                    </Text>
                  </View>
                )}
                {item.trainerName && (
                  <Text className="mt-1 text-xs text-gray-400">Trainer: {item.trainerName}</Text>
                )}
              </View>
            </View>
          </TouchableOpacity>
        )}
        contentContainerStyle={{ paddingBottom: 20 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <Text className="text-center text-white mt-8">No clients found for selected filters.</Text>
        }
      />
    </SafeAreaView>
  );
};

export default ManageClient;