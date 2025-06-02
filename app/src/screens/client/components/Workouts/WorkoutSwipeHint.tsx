import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

const WorkoutSwipeHint = () => {
  return (
    <View style={styles.swipeHint}>
      <Text style={styles.hintText}>SWIPE UP TO VIEW DETAILS</Text>
      <Ionicons name="chevron-up" size={20} color="white" />
    </View>
  );
};

const styles = StyleSheet.create({
  swipeHint: {
    position: 'absolute',
    bottom: 20,
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  hintText: { color: 'white', marginRight: 8 },
});

export default WorkoutSwipeHint;
