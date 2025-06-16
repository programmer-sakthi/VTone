import { Ionicons } from '@expo/vector-icons';
import { useContext } from 'react';
import { FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Colors from '~/constants/colors';
import { TrainerContext } from '~/navigation/trainer/TrainerStack';

export default function ExerciseList({ navigation }: any) {
  const { workoutData } = useContext(TrainerContext);

  const renderItem = ({ item }: any) => (
    <Pressable
      style={styles.card}
      onPress={() => navigation.navigate('ExerciseDetails', { exerciseData: item })}>
      <Image source={{ uri: item.workoutPicture }} style={styles.image} resizeMode="cover" />
      <View style={styles.info}>
        <Text style={styles.title}>{item.workoutName}</Text>
        <Text style={styles.desc} numberOfLines={2}>
          {item.description}
        </Text>
        <View style={styles.muscleRow}>
          <Ionicons name="barbell" size={16} color={Colors.whiteShade} />
          <Text style={styles.muscles} numberOfLines={1}>
            {item.primaryMuscle}
            {item.secondaryMuscle ? `, ${item.secondaryMuscle}` : ''}
          </Text>
        </View>
      </View>
      <Ionicons name="chevron-forward" size={22} color={Colors.whiteShade} />
    </Pressable>
  );

  return (
    <View style={{ flex: 1, backgroundColor: Colors.black, padding: 16 }}>
      <Text
        style={{ color: Colors.whiteShade, fontSize: 22, fontWeight: 'bold', marginBottom: 16 }}>
        All Exercises
      </Text>
      <FlatList
        data={workoutData}
        keyExtractor={(item) => item.workoutId}
        renderItem={renderItem}
        contentContainerStyle={{ paddingBottom: 24 }}
        ListEmptyComponent={
          <Text style={{ color: Colors.gray, textAlign: 'center', marginTop: 40 }}>
            No exercises found.
          </Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#24262BB2',
    borderRadius: 18,
    padding: 12,
    marginBottom: 14,
  },
  image: {
    width: 64,
    height: 64,
    borderRadius: 14,
    backgroundColor: '#333',
    marginRight: 14,
  },
  info: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    color: Colors.whiteShade,
    fontSize: 18,
    fontWeight: 'bold',
  },
  desc: {
    color: Colors.gray,
    fontSize: 13,
    marginTop: 2,
    marginBottom: 4,
  },
  muscleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  muscles: {
    color: Colors.whiteShade,
    fontSize: 12,
    marginLeft: 6,
    flexShrink: 1,
  },
});
