import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface WorkoutCompletionOverlayProps {
  onContinue: () => void;
}

const WorkoutCompletionOverlay = ({ onContinue }: WorkoutCompletionOverlayProps) => {
  return (
    <View style={styles.congratsOverlay}>
      <View style={styles.congratsBox}>
        <Text style={styles.congratsTitle}>🎉 Congratulations!</Text>
        <Text style={styles.congratsMessage}>You've completed your entire workout session.</Text>
        <TouchableOpacity style={styles.congratsButton} onPress={onContinue}>
          <Text style={styles.congratsButtonText}>Continue</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  congratsOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 20,
  },
  congratsBox: {
    backgroundColor: '#222',
    padding: 32,
    borderRadius: 24,
    alignItems: 'center',
    width: '80%',
  },
  congratsTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
  },
  congratsMessage: {
    fontSize: 16,
    color: '#aaa',
    textAlign: 'center',
    marginBottom: 24,
  },
  congratsButton: {
    backgroundColor: '#FD5555',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  congratsButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default WorkoutCompletionOverlay;
