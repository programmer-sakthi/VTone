import { useContext, useEffect, useState } from 'react';
import { Animated, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SetReps, getWorkoutEntries } from '~/api/client/AddWorkoutLog';
import SetsProgressChart from '~/components/SetsProgress';
import { UserContext } from '~/context/ClientContext';
import BodyHighlighter from './Workouts/BodyHighlighter';
import ProgressiveOverload from './Workouts/ProgressiveOverload';

interface WorkoutSet {
  reps: string;
  weight: string;
}

interface WorkoutDetailsProps {
  translateY: Animated.Value;
  hideModelPanel: () => void;
  workoutData: {
    workoutName: string;
    workoutPicture: string;
    workoutVideo: string;
    description: string;
    sets: WorkoutSet[];
    primaryMuscle?: string;
    secondaryMuscle?: string;
  };
}

const WorkoutDetails = ({ translateY, hideModelPanel, workoutData }: WorkoutDetailsProps) => {
  const {
    workoutName,
    workoutPicture,
    workoutVideo,
    description,
    sets,
    primaryMuscle,
    secondaryMuscle,
  } = workoutData;
  const [loggedSets, setLoggedSets] = useState<SetReps[]>([]);
  const { user } = useContext(UserContext);
  const clientId = user?.id!;
  const fadeAnim = useState(new Animated.Value(0))[0];

  useEffect(() => {
    // Fade in animation when component mounts
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim]);

  useEffect(() => {
    (async () => {
      const entries = await getWorkoutEntries(clientId, workoutName);
      setLoggedSets(entries);
    })();
    console.log(loggedSets);
  }, [clientId, workoutName]);

  return (
    <Animated.View style={{ flex: 1, backgroundColor: '#111214', opacity: fadeAnim }}>
      <View
        style={{
          height: 16,
          borderBottomLeftRadius: 24,
          borderBottomRightRadius: 24,
          backgroundColor: '#1a1b1e',
        }}
      />
      <ScrollView
        contentContainerStyle={{ paddingBottom: 40 }}
        style={{ paddingHorizontal: 16, paddingTop: 16 }}
        showsVerticalScrollIndicator={false}
        bounces={false}
        scrollEventThrottle={16}
        removeClippedSubviews={true}>
        <Text className="align-center text-2xl font-bold text-white">{workoutName}</Text>
        <BodyHighlighter
          scale={0.9}
          primaryMuscle={primaryMuscle}
          secondaryMuscle={secondaryMuscle}
        />
        {/* <View style={{ marginBottom: 24, alignItems: 'center' }}>
          <Image
            source={{ uri: workoutPicture }}
            style={{ marginBottom: 16, height: 160, width: 160, borderRadius: 16 }}
            resizeMode="cover"
          />
          <Text style={{ fontSize: 24, fontWeight: 'bold', color: 'white' }}>{workoutName}</Text>
        </View> */}

        {/* {targetMuscles && targetMuscles.length > 0 && (
          <View style={{ marginBottom: 24 }}>
            <Text style={{ marginBottom: 8, fontSize: 20, fontWeight: '600', color: 'white' }}>
              Muscles Worked:
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              {targetMuscles.map((muscle: string, index: number) => (
                <View
                  key={index}
                  style={{
                    marginBottom: 8,
                    marginRight: 8,
                    backgroundColor: '#1f2937',
                    paddingHorizontal: 12,
                    paddingVertical: 4,
                    borderRadius: 20,
                  }}>
                  <Text style={{ fontSize: 14, color: '#d1d5db' }}>{muscle}</Text>
                </View>
              ))}
            </View>
          </View>
        )} */}

        {(primaryMuscle || secondaryMuscle) && (
          <>
            <Text style={{ marginBottom: 8, fontSize: 20, fontWeight: '600', color: 'white' }}>
              Muscles Worked:
            </Text>
            <View className="flex-row justify-between rounded-3xl bg-gray-90 p-5 text-white">
              <View className="p-4" style={{ width: '50%' }}>
                <Text className="text-xl font-bold text-white">Primary</Text>
                <Text className="text-white">{primaryMuscle || 'None'}</Text>
              </View>
              <View className="p-4" style={{ width: '50%' }}>
                <Text className="text-xl font-bold text-white">Secondary</Text>
                <Text className="text-white">{secondaryMuscle || 'None'}</Text>
              </View>
            </View>
          </>
        )}

        <ProgressiveOverload clientId={clientId} workoutName={workoutName} />

        {/* {description && (
          <View style={{ marginBottom: 24 }}>
            <Text
              style={{
                marginTop: 26,
                marginBottom: 8,
                fontSize: 20,
                fontWeight: '600',
                color: 'white',
              }}>
              Description:
            </Text>
            <Text style={{ fontSize: 16, color: '#9ca3af' }}>{description}</Text>
          </View>
        )} */}

        {/* <View style={{ marginBottom: 24 }}>
          <Text style={{ marginBottom: 8, fontSize: 20, fontWeight: '600', color: 'white' }}>
            Sets:
          </Text>
          {sets?.map((set: WorkoutSet, index: number) => (
            <View
              key={index}
              style={{ marginBottom: 8, backgroundColor: '#1f2937', padding: 12, borderRadius: 8 }}>
              <Text style={{ fontSize: 16, color: 'white' }}>Set {index + 1}</Text>
              {set.reps && <Text style={{ fontSize: 14, color: '#9ca3af' }}>Reps: {set.reps}</Text>}
              {set.weight && (
                <Text style={{ fontSize: 14, color: '#9ca3af' }}>Weight: {set.weight}</Text>
              )}
            </View>
          ))}
        </View> */}

        {/* <Text style={{ marginBottom: 8, fontSize: 20, fontWeight: '600', color: 'white' }}>
          Video
        </Text>
        <TouchableOpacity
          onPress={() => Linking.openURL(workoutVideo)}
          style={{
            marginBottom: 24,
            padding: 12,
            backgroundColor: '#1f2937',
            borderRadius: 8,
          }}>
          <Text style={{ color: '#ef4444', textAlign: 'center', fontSize: 16 }}>
            Watch on Internet
          </Text>
        </TouchableOpacity> */}

        {loggedSets.length > 0 && <SetsProgressChart sets={loggedSets} />}
      </ScrollView>

      <TouchableOpacity
        onPress={hideModelPanel}
        style={{
          marginHorizontal: 16,
          marginBottom: 20,
          backgroundColor: '#ff5757',
          paddingVertical: 16,
          borderRadius: 12,
          alignItems: 'center',
        }}>
        <Text style={{ color: 'white', fontSize: 18, fontWeight: 'bold' }}>Close</Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

export default WorkoutDetails;
