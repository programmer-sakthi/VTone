// App.tsx
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  FlatList,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  Platform,
  Keyboard,
} from 'react-native';
import { NavigationContainer, NavigationProp } from '@react-navigation/native';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { Picker } from '@react-native-picker/picker';
import * as ImagePicker from 'expo-image-picker';
import CustomTabBar from '~/screens/admin/components/CustomTabBar';
import Colors from '~/constants/colors';
import { Ionicons } from '@expo/vector-icons';
import useDebounce from '~/service/useDebounceHook';
import textStyle from '~/components/textStyle';

/////////////////////
// Types & Sample Data
/////////////////////
interface Exercise {
  id: string;
  name: string;
  imageUri: string;
  sets: number;
  reps: number;
}

interface WorkoutPlan {
  id: string;
  name: string;
  imageUri: string;
}

interface AllPlanProps {
  plans: WorkoutPlan[];
}

const samplePlans: WorkoutPlan[] = [
  {
    id: '1',
    name: 'Push-Pull-Legs',
    imageUri:
      'https://img.freepik.com/free-vector/training-home-concept-with-man-weights_23-2148487013.jpg?t=st=1745407533~exp=1745411133~hmac=378b633da3de7b659be7e4402eaed632a3ae70eed245def88147fed8124f4edb&w=826',
  },
  {
    id: '2',
    name: 'Cardio',
    imageUri:
      'https://images.pexels.com/photos/1552242/pexels-photo-1552242.jpeg?auto=compress&cs=tinysrgb&w=600',
  },
  {
    id: '3',
    name: 'Cardio',
    imageUri:
      'https://images.pexels.com/photos/1552242/pexels-photo-1552242.jpeg?auto=compress&cs=tinysrgb&w=600',
  },
  {
    id: '4',
    name: 'Cardio',
    imageUri:
      'https://images.pexels.com/photos/1552242/pexels-photo-1552242.jpeg?auto=compress&cs=tinysrgb&w=600',
  },
];

/////////////////////
// “All Plan” Screen
/////////////////////
const AllPlan: React.FC<AllPlanProps> = ({ plans }) => {
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 300);
  const [isFocused, setIsFocused] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<WorkoutPlan | undefined>(undefined);

  // Filter plans by name
  const filteredPlans = useMemo(
    () => plans.filter((p) => p.name.toLowerCase().includes(debouncedQuery.toLowerCase())),
    [plans, debouncedQuery]
  );

  // Clear search and dismiss keyboard
  const handleClear = () => {
    setQuery('');
    Keyboard.dismiss();
    setIsFocused(false);
  };

  return (
    <SafeAreaView style={styles.flex}>
      <View style={styles.searchBar}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search Plans…"
          placeholderTextColor={Colors.whiteShade}
          value={query}
          onChangeText={setQuery}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
        />

        <TouchableOpacity
          style={styles.iconButton}
          activeOpacity={0.7}
          onPress={isFocused && query ? handleClear : undefined}>
          <Ionicons name={isFocused ? 'close' : 'search'} size={20} color={Colors.whiteShade} />
        </TouchableOpacity>
      </View>

      <Text style={[textStyle(15, '500', Colors.whiteShade), { marginLeft: 5, marginBottom: 10 }]}>
        Workout Plans
      </Text>

      <FlatList
        data={filteredPlans}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[selectedPlan?.id === item.id ? styles.selectedCard : styles.card]}
            onPress={() => setSelectedPlan(item)}>
            <Image source={{ uri: item.imageUri }} style={styles.cardImage} />
            <View style={styles.cardOverlay}>
              <Text style={styles.cardText}>{item.name}</Text>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={<Text style={textStyle(12, '400', 'red')}>No plans found.</Text>}
      />

      <TouchableOpacity style={styles.assignButton}>
        <Text style={styles.assignButtonText}>Assign Plan</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};
/////////////////////
// “Create Plan” Screen
/////////////////////
const CreatePlan = () => {
  const [name, setName] = useState('');
  const [hours, setHours] = useState<string>('0');
  const [minutes, setMinutes] = useState<string>('30');
  const [thumb, setThumb] = useState<string | null>(null);
  const [exercises, setExercises] = useState<Exercise[]>([]);

  // ask permission on mount
  useEffect(() => {
    (async () => {
      if (Platform.OS !== 'web') {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
          console.log('Permission denied');
        }
      }
    })();
  }, []);

  const pickImage = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
    });
    if (!res.cancelled) setThumb(res.uri);
  };

  return (
    <ScrollView style={styles.flex} contentContainerStyle={{ padding: 16 }}>
      <Text style={styles.label}>Enter Workout Name</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g. Cardio"
        value={name}
        placeholderTextColor={Colors.whiteShade}
        onChangeText={setName}
      />

      <Text style={styles.label}>Minimum Time to Complete</Text>
      <View style={styles.pickerRow}>
        <Picker selectedValue={hours} style={styles.picker} onValueChange={setHours}>
          {Array.from({ length: 6 }).map((_, i) => (
            <Picker.Item key={i} label={`${i}h`} value={`${i}`} />
          ))}
        </Picker>
        <Picker
          selectedValue={minutes}
          style={[styles.picker, { marginLeft: 8 }]}
          onValueChange={setMinutes}>
          {[0, 15, 30, 45].map((m) => (
            <Picker.Item key={m} label={`${m}m`} value={`${m}`} />
          ))}
        </Picker>
      </View>

      <Text style={styles.label}>Choose Thumbnail</Text>
      <TouchableOpacity style={styles.thumbPicker} onPress={pickImage}>
        {thumb ? (
          <Image source={{ uri: thumb }} style={styles.thumbImage} />
        ) : (
          <Text>Select Image</Text>
        )}
      </TouchableOpacity>

      <Text style={styles.label}>Exercises ({exercises.length})</Text>
      <FlatList
        data={exercises}
        keyExtractor={(e) => e.id}
        renderItem={({ item }) => (
          <View style={styles.exerciseRow}>
            <Image source={{ uri: item.imageUri }} style={styles.exerciseImg} />
            <View style={{ marginLeft: 12, flex: 1 }}>
              <Text style={{ fontWeight: '600' }}>{item.name}</Text>
              <Text>
                {item.sets} sets • {item.reps} reps
              </Text>
            </View>
          </View>
        )}
        ListEmptyComponent={<Text style={{ color: '#666' }}>No exercises yet.</Text>}
      />

      <TouchableOpacity style={styles.addExerciseBtn}>
        <Text style={{ textAlign: 'center' }}>Add Exercise +</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.doneBtn}>
        <Text style={styles.doneBtnText}>Done</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

/////////////////////
// Main App & Navigator
/////////////////////
type RootStackParamList = {
  'All Plan': undefined;
  'Create Plan': undefined;
};

const Tab = createMaterialTopTabNavigator<RootStackParamList>();

export default function App() {
  const [plans] = useState(samplePlans);

  return (
    <Tab.Navigator
      tabBar={(props) => <CustomTabBar type={''} {...props} />}
      screenOptions={{ swipeEnabled: true }}>
      <Tab.Screen name="All Plan">{() => <AllPlan plans={plans} />}</Tab.Screen>
      <Tab.Screen name="Create Plan" component={CreatePlan} />
    </Tab.Navigator>
  );
}

/////////////////////
// Styles
/////////////////////
const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.black },
  tabBarContainer: {
    flexDirection: 'row',
    margin: 16,
    backgroundColor: '#eee',
    borderRadius: 12,
    overflow: 'hidden',
  },
  tabItem: { flex: 1, paddingVertical: 8, alignItems: 'center' },
  tabItemActive: { backgroundColor: '#000' },
  tabText: { color: '#333' },
  tabTextActive: { color: '#fff' },

  searchInput: { flex: 1, color: Colors.whiteShade },

  card: {
    marginBottom: 16,
    borderRadius: 12,
    overflow: 'hidden',
    height: 150,
    marginHorizontal: 20,

    // add a transparent border by default so layout doesn’t jump
    borderWidth: 1,
    borderColor: 'transparent',
  },
  selectedCard: {
    marginBottom: 16,
    borderRadius: 12,
    overflow: 'hidden',
    height: 150,
    marginHorizontal: 15,
    // when selected, override to a red, thicker border
    borderWidth: 2,
    borderColor: '#FD5555',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    elevation: 4,
  },

  cardImage: { width: '100%', height: '100%' },
  cardOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#0008',
    padding: 12,
  },
  cardText: { color: '#fff', fontSize: 18 },

  assignButton: {
    backgroundColor: '#e53935',
    margin: 16,
    padding: 14,
    borderRadius: 8,
  },
  assignButtonText: { color: '#fff', textAlign: 'center', fontSize: 16 },

  label: {
    marginTop: 12,
    marginBottom: 6,
    fontSize: 15,
    color: Colors.whiteShade,
    fontWeight: '400',
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    backgroundColor: Colors.anothergray,
  },
  pickerRow: { flexDirection: 'row', marginBottom: 12 },
  picker: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
  },
  thumbPicker: {
    height: 140,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#aaa',
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  thumbImage: { width: '100%', height: '100%', borderRadius: 6 },
  exerciseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  exerciseImg: { width: 60, height: 60, borderRadius: 6 },
  addExerciseBtn: {
    backgroundColor: '#f2f2f2',
    padding: 12,
    borderRadius: 6,
    marginBottom: 20,
  },
  doneBtn: {
    backgroundColor: '#e53935',
    padding: 14,
    borderRadius: 6,
    marginBottom: 40,
  },
  doneBtnText: { color: '#fff', textAlign: 'center', fontSize: 16 },
  searchBar: {
    flexDirection: 'row',
    backgroundColor: Colors.gray,
    margin: 10,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignItems: 'center', // center TextInput + icon
    position: 'relative',
  },
  iconButton: {
    position: 'absolute',
    right: 20, // adjust to align inside padding
    top: '50%',
    transform: [{ translateY: -10 }],
    zIndex: 1,
    alignSelf: 'center',
  },
});
