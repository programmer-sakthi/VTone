import { Image, ScrollView, Text, View } from 'react-native';
import BodyHighlighter from './BodyHighlighter';

const WorkoutDetailsClient = ({ route, workout: propWorkout }: any) => {
  // Accept workout from prop or navigation
  const workout = propWorkout || route?.params?.workout || {};

  return (
    <View style={{ flex: 1, backgroundColor: 'black' }}>
      <View
        style={{

          height: 16,
          borderBottomLeftRadius: 24,
          borderBottomRightRadius: 24,
          backgroundColor: '#1a1a1a',
        }}
      />
      <ScrollView
        contentContainerStyle={{ paddingBottom: 40 }}
        style={{ paddingHorizontal: 16,paddingTop:20 }}>
        <View className='flex-1 w-full flex-wrap items-center flex-row'>
          {workout.workoutPicture && (
            <Image
              source={{ uri: workout.workoutPicture }}
              style={{
                width: 100,
                height: 100,
                borderRadius: 24,
                marginBottom: 16,
                backgroundColor: '#222',
              }}
              resizeMode="cover"
            />
          )}
          <View className='flex items-start '>
          <Text style={{ fontSize: 24, fontWeight: 'bold', color: 'white', textAlign: 'center' }}>
            {workout.workoutName}
          </Text>
          {workout.description && (
            <Text style={{ marginTop: 8, fontSize: 16, color: '#aaa' }}>
              {workout.description}
            </Text>
          )}
          </View>
        </View>
        <View style={{ marginTop: 24, backgroundColor: '#111214', borderRadius: 16, padding: 20 }}>
          <Text style={{ fontSize: 18, fontWeight: 'bold', color: 'white', marginBottom: 12 }}>
            Target Muscles
          </Text>
          <BodyHighlighter
            primaryMuscle={workout.primaryMuscle}
            secondaryMuscle={workout.secondaryMuscle}
            scale={0.5}
          />
          <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginTop: 16 }}>
            <View style={{ alignItems: 'center' }}>
              <Text style={{ color: '#ff5757', fontWeight: 'bold', fontSize: 16 }}>Primary</Text>
              <Text style={{ color: 'white', fontSize: 16 }}>{workout.primaryMuscle || '-'}</Text>
            </View>
            <View style={{ alignItems: 'center' }}>
              <Text style={{ color: '#ffadad', fontWeight: 'bold', fontSize: 16 }}>Secondary</Text>
              <Text style={{ color: 'white', fontSize: 16 }}>{workout.secondaryMuscle || '-'}</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default WorkoutDetailsClient;
