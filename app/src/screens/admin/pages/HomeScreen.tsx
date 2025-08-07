import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
} from 'react-native';
import { NavigationProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Bar as ProgressBar } from 'react-native-progress';
import Colors from '~/constants/colors';
import textStyle from '~/components/textStyle';
import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '~/context/AuthContext';
import StartupScreen from '~/components/StartUpScreen';
import { AdminContext } from '~/navigation/admin/AdminStack'; // <-- import AdminContext
const logo = require("~/constants/images/logo.png")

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
  const { clients, trainers } = useContext(AdminContext); // <-- get from context
  const [currentDate, setCurrentDate] = useState<string>('');
  const [feeStats, setFeeStats] = useState<FeeStats>({
    totalClients: 0,
    paidClients: 0,
    overdueClients: 0,
    upcomingDueClients: 0,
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

    // Use context data for stats
    if (clients && Array.isArray(clients)) {
      const stats: FeeStats = {
        totalClients: clients.length,
        paidClients: 0,
        overdueClients: 0,
        upcomingDueClients: 0,
      };

      clients.forEach((client) => {
        if (client.feeDetails) {
          const status = calculateFeeStatus(client.feeDetails.lastFeeDate, client.feeDetails.plan);
          if (status === 'active') stats.paidClients++;
          else if (status === 'overdue') stats.overdueClients++;
          else if (status === 'upcoming') stats.upcomingDueClients++;
        }
      });

      setFeeStats(stats);
    }

    setLoading(false);
  }, [clients]);

  const paidPercentage =
    feeStats.totalClients > 0 ? feeStats.paidClients / feeStats.totalClients : 0;

  if (loading) {
    return <StartupScreen />;
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.black }}>
      {/* Header Section */}
      <View style={{ height: '21%', backgroundColor: Colors.background, paddingTop: 20 }}>
        <View
          className="flex-1 flex-col p-4 pt-6"
          style={{
            backgroundColor: Colors.gray,
            borderBottomLeftRadius: 24,
            borderBottomRightRadius: 24,
          }}>
          <View className="flex-row items-center p-2 justify-between">
            {/* Display the current date */}
            <Text style={textStyle(20, '400', Colors.whiteShade)}>{currentDate}</Text>
            <TouchableOpacity style={{ padding: 8 }} onPress={logout}>
              <Ionicons name="log-out-outline" size={26} color={Colors.whiteShade} />
            </TouchableOpacity>
          </View>

          <View className=" flex-row items-center m-2">
            <Image
              source={logo || {
                uri:  'https://res.cloudinary.com/defxi9pxp/image/upload/v1747158189/defaultprofile_lalunz.jpg',
              }}
              style={{ width:60, height:60, borderRadius: 10, marginRight: 8 }}
            />
            <View>
              <Text style={textStyle(24, '600', Colors.whiteShade)}>Hello, Admin</Text>
              {/* Display the total trainers and clients */}
              <Text style={textStyle(14, '300', Colors.whiteShade)}>
                <Text className="font-bold">{feeStats.totalClients}</Text> Clients,{' '}
                <Text className="font-bold">{trainers?.length || 0} </Text>Trainers
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Main Content */}
      <ScrollView className="p-4" style={{ flex: 1, backgroundColor: Colors.black }}>
        {/* Dashboard Section */}
        <Text style={textStyle(20, '600', Colors.whiteShade)}>Dashboard</Text>
        <View className="mt-3 flex-row justify-between gap-4">
          <TouchableOpacity
            className="flex-1 items-start rounded-3xl  p-5"
            style={{ backgroundColor: Colors.darkbackground }}
            onPress={() => navigation.navigate('Trainer')}>
            <Text style={textStyle(34, '700', Colors.whiteShade)}>{trainers?.length || 0}</Text>
            <Text style={textStyle(16, '300', Colors.whiteShade)}>Total Trainers</Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="flex-1 items-start rounded-3xl p-5"
            style={{ backgroundColor: Colors.darkbackground }}
            onPress={() => navigation.navigate('Clients')}>
            <Text style={textStyle(34, '700', Colors.whiteShade)}>{feeStats.totalClients}</Text>
            <Text style={textStyle(16, '300', Colors.whiteShade)}>Total Clients</Text>
          </TouchableOpacity>
        </View>

        {/* Fees Management */}
        <TouchableOpacity
          activeOpacity={0.8}
          style={{ marginTop: 16, borderRadius: 24, backgroundColor: Colors.darkbackground, padding: 20 }}
          onPress={() => navigation.navigate('Fees Management')}
        >
          <View className="flex-row items-center justify-between">
            <Text style={textStyle(16, '500', Colors.whiteShade)}>Fees Management</Text>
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

          <View className="mt-2 flex-row items-center justify-between">
            <Text style={textStyle(19, '300', Colors.whiteShade)}>
              {Math.round(paidPercentage * 100)}% Clients Paid
            </Text>
            <View className="flex-row items-center">
              <View className="mr-4 flex-row items-center">
                <View
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: '#FD5555',
                    marginRight: 4,
                  }}
                />
                <Text style={textStyle(12, '700', Colors.whiteShade)}>
                  {feeStats.overdueClients} Overdue
                </Text>
              </View>
              <View className="flex-row items-center">
                <View
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: '#FFB84C',
                    marginRight: 4,
                  }}
                />
                <Text style={textStyle(12, '400', Colors.whiteShade)}>
                  {feeStats.upcomingDueClients} Due Soon
                </Text>
              </View>
            </View>
          </View>
        </TouchableOpacity>

        {/* Quick Actions */}
        <Text style={[textStyle(20, '600', Colors.whiteShade), { marginTop: 24 }]}>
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
            className="mt-4 flex-row items-center justify-between rounded-2xl  px-4 py-3"
            style={{ backgroundColor: Colors.darkbackground }}
            onPress={() => navigation.navigate(item.nav)}>
            <Text style={[textStyle(16, '400', Colors.whiteShade), { marginTop: 0 }]}>
              {item.title}
            </Text>
            <View style={{ padding: 4, backgroundColor: Colors.background, borderRadius: 7 }}>
              <Ionicons name="chevron-forward" size={24} color={Colors.whiteShade} />
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};

export default HomeScreen;
