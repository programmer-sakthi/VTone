import React, { useEffect, useState } from 'react';
import { View, Text, Image, FlatList, TouchableOpacity, Alert } from 'react-native';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';
import { Ionicons } from '@expo/vector-icons';
import tw from 'twrnc';
import { sendFeeReminder } from '~/services/whatsappService';
import CustomModal from '~/components/CustomModal';

interface ClientFeeDetails {
  id: string;
  name: string;
  phone: string;
  profileImage: string;
  feeDetails: {
    plan: 'monthly' | 'quarterly' | 'half-yearly' | 'yearly';
    lastFeeDate: string;
  };
}

const PLAN_DURATIONS = {
  monthly: 30,
  quarterly: 90,
  'half-yearly': 180,
  yearly: 365,
};

const FeeManagement = () => {
  const [clients, setClients] = useState<ClientFeeDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [sendingReminder, setSendingReminder] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalMessage, setModalMessage] = useState('');

  const fetchClients = async () => {
    try {
      const clientsCollection = collection(db, 'Clients');
      const clientSnapshot = await getDocs(clientsCollection);
      const clientList = clientSnapshot.docs.map((doc) => ({
        ...doc.data(),
        id: doc.id,
      })) as ClientFeeDetails[];

      setClients(clientList.filter((client) => client.feeDetails));
    } catch (error) {
      console.error('Error fetching clients:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();
  }, []);

  const calculateDaysRemaining = (lastFeeDate: string, planType: keyof typeof PLAN_DURATIONS) => {
    const lastDate = new Date(lastFeeDate);
    const durationInDays = PLAN_DURATIONS[planType];
    const dueDate = new Date(lastDate.getTime() + durationInDays * 24 * 60 * 60 * 1000);
    const today = new Date();
    const remainingDays = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return { remainingDays, dueDate };
  };

  const getFeeStatus = (daysRemaining: number) => {
    if (daysRemaining < 0) {
      return {
        text: 'OVERDUE',
        style: tw`bg-red-500/20`,
        textStyle: tw`text-red-500 font-medium text-sm`,
        containerStyle: tw`border border-red-500/30`,
      };
    } else if (daysRemaining <= 10) {
      return {
        text: `${daysRemaining} DAYS LEFT`,
        style: tw`bg-yellow-500/20`,
        textStyle: tw`text-yellow-500 font-medium text-sm`,
        containerStyle: tw`border border-yellow-500/30`,
      };
    } else {
      return {
        text: 'ACTIVE',
        style: tw`bg-emerald-500/20`,
        textStyle: tw`text-emerald-500 font-medium text-sm`,
        containerStyle: tw`border border-emerald-500/30`,
      };
    }
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const handleSendReminder = async (client: ClientFeeDetails) => {
    try {
      setSendingReminder(client.id);
      const { remainingDays, dueDate } = calculateDaysRemaining(
        client.feeDetails.lastFeeDate,
        client.feeDetails.plan
      );

      const response = await sendFeeReminder({
        phone: client.phone,
        name: client.name,
        dueDate: formatDate(dueDate),
        planType: client.feeDetails.plan,
        daysOverdue: remainingDays < 0 ? Math.abs(remainingDays) : undefined
      });

      if (response.success) {
        setModalMessage('Reminder sent successfully!');
      } else {
        setModalMessage(`Failed to send reminder: ${response.error}`);
      }
      setModalVisible(true);
    } catch (error: any) {
      console.error('Error sending reminder:', error);
      setModalMessage(`Error: ${error.message}`);
      setModalVisible(true);
    } finally {
      setSendingReminder(null);
    }
  };

  const renderItem = ({ item }: { item: ClientFeeDetails }) => {
    const { remainingDays, dueDate } = calculateDaysRemaining(
      item.feeDetails.lastFeeDate,
      item.feeDetails.plan
    );
    const status = getFeeStatus(remainingDays);
    const lastFeeDate = new Date(item.feeDetails.lastFeeDate);

    return (
      <View style={[tw`bg-[#1D1E24] rounded-xl p-4 mb-4 mx-4`, status.containerStyle]}>
        <View style={tw`flex-row items-center`}>
          <Image
            source={{
              uri: item.profileImage,
            }}
            style={tw`w-16 h-16 rounded-xl bg-gray-800`}
          />
          <View style={tw`flex-1 ml-4 flex-row justify-between`}>
            <View className='flex justify-between gap-2'>
              <Text style={tw`text-white font-semibold text-lg`}>{item.name}</Text>
              <Text style={tw`text-gray-400 text-sm mb-1`}>📞 {item.phone}</Text>
            </View>

            <View style={tw`flex gap-2`}>
              <View>
                {/* <Text style={tw`text-gray-400 text-xs`}>Plan Type</Text> */}
                <Text style={tw`text-white text-sm font-medium`}>
                  {item.feeDetails.plan.charAt(0).toUpperCase() + item.feeDetails.plan.slice(1)}
                </Text>
              </View>

              {/* <View>
                <Text style={tw`text-gray-400 text-xs`}>Last Payment</Text>
                <Text style={tw`text-white text-sm font-medium`}>{formatDate(lastFeeDate)}</Text>
              </View> */}

              <View>
                {/* <Text style={tw`text-gray-400 text-xs`}>Next Due</Text> */}
                <Text style={tw`text-white text-sm font-medium`}>{formatDate(dueDate)}</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={tw`flex-row justify-between items-center mt-3 pt-3 border-t border-gray-800`}>
          <View style={[tw`px-3 py-1.5 rounded-full`, status.style]}>
            <Text style={status.textStyle}>{status.text}</Text>
          </View>

          {(remainingDays <= 10 || remainingDays < 0) && (
            <TouchableOpacity
              onPress={() => handleSendReminder(item)}
              disabled={sendingReminder === item.id}
              style={[
                tw`bg-[#FD5555] p-2 rounded-full`,
                sendingReminder === item.id && tw`opacity-50`
              ]}>
              <Ionicons 
                name={sendingReminder === item.id ? "hourglass" : "notifications"} 
                size={18} 
                color="white" 
              />
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={tw`flex-1 justify-center items-center bg-black`}>
        <Text style={tw`text-white`}>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={tw`flex-1 bg-black pt-4`}>
      <FlatList
        data={clients}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={tw`pb-4`}
      />
      <CustomModal
        visible={modalVisible}
        message={modalMessage}
        onClose={() => setModalVisible(false)}
      />
    </View>
  );
};

export default FeeManagement;
