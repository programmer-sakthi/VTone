import { View, Text, Image, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { NavigationProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Bar as ProgressBar } from 'react-native-progress';
import Colors from '~/constants/colors';
import textStyle from '~/components/textStyle';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '~/context/AuthContext';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';
import StartupScreen from '~/components/StartUpScreen';

type HomeScreenProps = {
  navigation: NavigationProp<any>;
};

interface FeeStats {
  totalClients: number;
  paidClients: number;
  overdueClients: number;
  upcomingDueClients: number;
}

const HomeScreen = ({ navigation }: HomeScreenProps) => {
  const { logout } = useContext(AuthContext);
  const [currentDate, setCurrentDate] = useState<string>('');
  const [totalTrainers, setTotalTrainers] = useState<number>(0);
  const [totalClients, setTotalClients] = useState<number>(0);
  const [feeStats, setFeeStats] = useState<FeeStats>({
    totalClients: 0,
    paidClients: 0,
    overdueClients: 0,
    upcomingDueClients: 0
  });
  const [loading, setLoading] = useState<boolean>(true);

  const calculateFeeStatus = (lastFeeDate: string, plan: string) => {
    const planDurations: { [key: string]: number } = {
      monthly: 30,
      quarterly: 90,
      'half-yearly': 180,
      yearly: 365,
    };

    const lastDate = new Date(lastFeeDate);
    const durationInDays = planDurations[plan];
    const dueDate = new Date(lastDate.getTime() + durationInDays * 24 * 60 * 60 * 1000);
    const today = new Date();
    const remainingDays = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    if (remainingDays < 0) return 'overdue';
    if (remainingDays <= 10) return 'upcoming';
    return 'active';
  };

  useEffect(() => {
    // Set the current date
    const date = new Date();
    const formattedDate = date.toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    });
    setCurrentDate(formattedDate);

    // Fetch the number of trainers and clients
    const fetchCounts = async () => {
      try {
        const trainersSnapshot = await getDocs(collection(db, 'Trainers'));
        const clientsSnapshot = await getDocs(collection(db, 'Clients'));
        
        const stats: FeeStats = {
          totalClients: clientsSnapshot.size,
          paidClients: 0,
          overdueClients: 0,
          upcomingDueClients: 0
        };

        clientsSnapshot.docs.forEach(doc => {
          const clientData = doc.data();
          if (clientData.feeDetails) {
            const status = calculateFeeStatus(
              clientData.feeDetails.lastFeeDate,
              clientData.feeDetails.plan
            );
            
            if (status === 'active') stats.paidClients++;
            else if (status === 'overdue') stats.overdueClients++;
            else if (status === 'upcoming') stats.upcomingDueClients++;
          }
        });

        setTotalTrainers(trainersSnapshot.size);
        setTotalClients(clientsSnapshot.size);
        setFeeStats(stats);
      } catch (error) {
        console.error('Error fetching counts:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCounts();
  }, []);

  const paidPercentage = feeStats.totalClients > 0 
    ? (feeStats.paidClients / feeStats.totalClients) 
    : 0;

  if (loading) {
    return <StartupScreen />;
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.black }}>
      {/* Header Section */}
      <View style={{ height: '20%', backgroundColor: Colors.background }}>
        <View
          className="flex-1 flex-col p-4 pt-6"
          style={{
            backgroundColor: Colors.gray,
            borderBottomLeftRadius: 24,
            borderBottomRightRadius: 24,
          }}>
          <View className="flex-row items-center justify-between">
            {/* Display the current date */}
            <Text style={textStyle(20, '400', Colors.whiteShade)}>{currentDate}</Text>
            <TouchableOpacity style={{ padding: 8 }} onPress={logout}>
              <Ionicons name="log-out-outline" size={26} color={Colors.whiteShade} />
            </TouchableOpacity>
          </View>

          <View className="mt-4 flex-row items-center">
            <Image
              source={{ uri: 'https://api.samplefaces.com/face?width=150&n=1' }}
              style={{ width: 80, height: 80, borderRadius: 10, marginRight: 8 }}
            />
            <View>
              <Text style={textStyle(38, '600', Colors.whiteShade)}>Hello, Admin</Text>
              {/* Display the total trainers and clients */}
              <Text style={textStyle(14, '300', Colors.whiteShade)}>
                <Text className='font-bold'>{totalClients}</Text> Clients, <Text className='font-bold'>{totalTrainers} </Text>Trainers
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Main Content */}
      <ScrollView className="p-4" style={{ flex: 1, backgroundColor: Colors.black }}>
        {/* Dashboard Section */}
        <Text style={textStyle(16, '600', Colors.whiteShade)}>Dashboard</Text>
        <View className="mt-3 flex-row justify-between">
          <TouchableOpacity
            className="w-1/2 items-start rounded-xl  p-3"
            style={{ backgroundColor: Colors.darkbackground }}
            onPress={() => navigation.navigate('Trainer')}>
            <Text style={textStyle(20, '700', Colors.whiteShade)}>{totalTrainers}</Text>
            <Text style={textStyle(14, '300', Colors.whiteShade)}>Total Trainers</Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="ml-2 w-1/2 items-start rounded-xl p-3"
            style={{ backgroundColor: Colors.darkbackground }}
            onPress={() => navigation.navigate('Clients')}>
            <Text style={textStyle(20, '700', Colors.whiteShade)}>{totalClients}</Text>
            <Text style={textStyle(14, '300', Colors.whiteShade)}>Total Clients</Text>
          </TouchableOpacity>
        </View>

        {/* Fees Management */}
        <View className="mt-4 rounded-xl  p-4" style={{ backgroundColor: Colors.darkbackground }}>
          <View className="flex-row justify-between items-center">
            <Text style={textStyle(13, '400', Colors.whiteShade)}>Fees Management</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Fees Management')}>
              <Text style={textStyle(13, '400', '#FD5555')}>View Details</Text>
            </TouchableOpacity>
          </View>
          
          <ProgressBar
            progress={paidPercentage}
            width={null}
            height={8}
            color="#FD5555"
            unfilledColor={Colors.gray}
            borderRadius={5}
            style={{ marginTop: 10, width: '100%' }}
          />
          
          <View className="mt-2 flex-row justify-between items-center">
            <Text style={textStyle(14, '600', Colors.whiteShade)}>
              {Math.round(paidPercentage * 100)}% Clients Paid
            </Text>
            <View className="flex-row items-center">
              <View className="flex-row items-center mr-4">
                <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#FD5555', marginRight: 4 }} />
                <Text style={textStyle(12, '400', Colors.whiteShade)}>
                  {feeStats.overdueClients} Overdue
                </Text>
              </View>
              <View className="flex-row items-center">
                <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#FFB84C', marginRight: 4 }} />
                <Text style={textStyle(12, '400', Colors.whiteShade)}>
                  {feeStats.upcomingDueClients} Due Soon
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Quick Actions */}
        <Text style={[textStyle(16, '600', Colors.whiteShade), { marginTop: 16 }]}>
          Quick Actions
        </Text>
        {[
          { title: 'Add Trainer', nav: 'Trainer' },
          { title: 'Add Clients', nav: 'Clients' },
          { title: 'Allocate Trainer to Client', nav: 'Trainer' },
          { title: 'Fees Management', nav: 'Fees Management' },
        ].map((item, index) => (
          <TouchableOpacity
            key={index}
            className="mt-3 flex-row justify-between rounded-xl  px-3 py-5"
            style={{ backgroundColor: Colors.darkbackground }}
            onPress={() => navigation.navigate(item.nav)}>
            <Text style={[textStyle(18, '600', Colors.whiteShade), { marginTop: 0 }]}>
              {item.title}
            </Text>
            <View style={{ padding: 4, backgroundColor: Colors.background, borderRadius: 7 }}>
              <Ionicons name="chevron-forward" size={18} color={Colors.whiteShade} />
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};

export default HomeScreen;
