import { StyleSheet, Text, View } from 'react-native';

interface WorkoutInfoPanelProps {
  workoutName: string;
  timer: string;
  currentSet: number;
  restTime: string;
  reps: string;
}

const WorkoutInfoPanel = ({
  workoutName,
  timer,
  currentSet,
  restTime,
  reps,
}: WorkoutInfoPanelProps) => {
  return (
    <View style={styles.infoPanel}>
      <Text style={styles.title}>{workoutName}</Text>
      <Text style={styles.timer}>{timer}</Text>
      <View style={styles.statsBox}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{currentSet}</Text>
          <Text style={styles.statLabel}>Set</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{restTime}</Text>
          <Text style={styles.statLabel}>Rest</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{reps}</Text>
          <Text style={styles.statLabel}>Reps</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  infoPanel: {
    position: 'absolute',
    top: '40%',
    height: '60%',
    width: '100%',
    backgroundColor: '#111214',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 16,
    paddingTop: 32,
  },
  title: { textAlign: 'center', fontSize: 28, fontWeight: 'bold', color: 'white' },
  timer: { textAlign: 'center', marginTop: 16, fontSize: 48, fontWeight: 'bold', color: 'white' },
  statsBox: {
    marginTop: 24,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#222',
    borderRadius: 16,
    padding: 16,
  },
  statItem: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 20, fontWeight: 'bold', color: 'white' },
  statLabel: { marginTop: 4, fontSize: 12, color: 'gray' },
  divider: { width: 1, height: '100%', backgroundColor: 'white' },
});

export default WorkoutInfoPanel;
