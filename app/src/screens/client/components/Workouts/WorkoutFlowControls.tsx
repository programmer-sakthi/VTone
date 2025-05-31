import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, TouchableOpacity, View } from 'react-native';

interface WorkoutFlowControlsProps {
  isRunning: boolean;
  onPlayPause: () => void;
  onPrevious: () => void;
  onNext: () => void;
}

const WorkoutFlowControls = ({
  isRunning,
  onPlayPause,
  onPrevious,
  onNext,
}: WorkoutFlowControlsProps) => {
  return (
    <View style={styles.controls}>
      <TouchableOpacity style={styles.arrowBtn} onPress={onPrevious}>
        <Ionicons name="chevron-back" size={24} color="white" />
      </TouchableOpacity>
      <TouchableOpacity style={styles.playBtn} onPress={onPlayPause}>
        <Ionicons name={isRunning ? 'pause' : 'play'} size={30} color="white" />
      </TouchableOpacity>
      <TouchableOpacity style={styles.arrowBtn} onPress={onNext}>
        <Ionicons name="chevron-forward" size={24} color="white" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  controls: {
    position: 'absolute',
    bottom: 80,
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 32,
  },
  arrowBtn: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: 'rgba(100,100,100,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playBtn: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'red',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default WorkoutFlowControls;
