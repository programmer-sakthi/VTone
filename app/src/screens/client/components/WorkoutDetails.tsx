import React from 'react';
import {
  View,
  Text,
  Animated,
  Image,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Linking,
} from 'react-native';
import { LineChart } from 'react-native-chart-kit';

const SCREEN_WIDTH = Dimensions.get('window').width;
const weightData = {
  labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
  datasets: [{ data: [72, 73.5, 72.8, 74, 75.5, 74.8] }],
};

const WorkoutDetails = ({ translateY, hideModelPanel, workoutData }) => {
  const { workoutName, workoutPicture, workoutVideo, description, sets, targetMuscles } =
    workoutData;

  return (
    <Animated.View
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        transform: [{ translateY }],
        backgroundColor: '#111214',
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        overflow: 'hidden',
        zIndex: 10,
      }}>
      <ScrollView
        contentContainerStyle={{ padding: 16, paddingTop: 48, paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}>
        <Text
          style={{
            marginBottom: 24,
            textAlign: 'center',
            fontSize: 24,
            fontWeight: '700',
            color: '#fff',
          }}>
          {workoutName}
        </Text>

        <View style={{ alignItems: 'center', marginBottom: 24 }}>
          <Image
            source={{ uri: workoutPicture }}
            style={{ width: 200, height: 200 }}
            resizeMode="contain"
          />
        </View>

        <Text style={{ marginBottom: 8, fontSize: 18, fontWeight: '600', color: '#fff' }}>
          Description
        </Text>
        <Text style={{ marginBottom: 16, fontSize: 16, color: '#ccc' }}>{description}</Text>

        <View style={{ marginBottom: 16 }}>
          <Text style={{ marginBottom: 8, fontSize: 18, fontWeight: '600', color: '#fff' }}>
            Details
          </Text>
          {sets.map((set, idx) => (
            <View
              key={idx}
              style={{
                marginVertical: 4,
                flexDirection: 'row',
                justifyContent: 'space-between',
              }}>
              <Text style={{ color: '#ccc', fontSize: 16 }}>
                Set {idx + 1}: {set.reps} reps
              </Text>
              <Text style={{ color: '#ccc', fontSize: 16 }}>{set.weight} kg</Text>
            </View>
          ))}
        </View>

        <Text style={{ marginBottom: 8, fontSize: 18, fontWeight: '600', color: '#fff' }}>
          Target Muscles
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 24 }}>
          {targetMuscles.map((muscle, i) => (
            <View
              key={i}
              style={{
                margin: 4,
                paddingVertical: 6,
                paddingHorizontal: 12,
                backgroundColor: '#333',
                borderRadius: 16,
              }}>
              <Text style={{ color: '#fff', fontSize: 14 }}>{muscle}</Text>
            </View>
          ))}
        </View>

        <Text style={{ marginBottom: 8, fontSize: 18, fontWeight: '600', color: '#fff' }}>
          Video
        </Text>
        <TouchableOpacity
          onPress={() => Linking.openURL(workoutVideo)}
          style={{
            marginBottom: 24,
            padding: 12,
            backgroundColor: '#222',
            borderRadius: 8,
          }}>
          <Text style={{ color: '#e33', textAlign: 'center', fontSize: 16 }}>
            Watch on Internet
          </Text>
        </TouchableOpacity>

        <Text style={{ marginBottom: 8, fontSize: 18, fontWeight: '600', color: '#fff' }}>
          Progressive Overload
        </Text>
        <View style={{ marginBottom: 32, backgroundColor: '#222', borderRadius: 12, padding: 16 }}>
          <LineChart
            data={weightData}
            width={SCREEN_WIDTH - 64}
            height={200}
            chartConfig={{
              backgroundColor: '#1f1f1f',
              backgroundGradientFrom: '#1f1f1f',
              backgroundGradientTo: '#1f1f1f',
              decimalPlaces: 1,
              color: () => 'red',
              labelColor: () => '#ccc',
              style: { borderRadius: 10 },
              propsForDots: { r: '4', strokeWidth: '2', stroke: '#fff' },
            }}
            style={{ borderRadius: 10 }}
            bezier
          />
        </View>
      </ScrollView>

      <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: 16 }}>
        <TouchableOpacity
          style={{ backgroundColor: '#e33', paddingVertical: 14, borderRadius: 28 }}
          onPress={hideModelPanel}>
          <Text style={{ color: '#fff', fontSize: 18, textAlign: 'center', fontWeight: '600' }}>
            Close
          </Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
};

export default WorkoutDetails;
