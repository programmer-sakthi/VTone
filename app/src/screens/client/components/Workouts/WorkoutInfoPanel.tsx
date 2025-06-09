import { StyleSheet, Text, View } from 'react-native';

interface WorkoutInfoPanelProps {
  workoutName: string;
  timer: string;
  currentSet: number;
  totalSets: number;
  restTime: string;
  reps: string;
  weight?: string;
  time?: string;
}

const WorkoutInfoPanel = ({
  workoutName,
  timer,
  currentSet,
  totalSets,
  restTime,
  reps,
  weight,
  time,
}: WorkoutInfoPanelProps) => {
  return (
    <View style={styles.infoPanel}>
      <Text style={styles.title}>{workoutName}</Text>
      <Text style={styles.timer}>{timer}</Text>
      <View style={styles.statsBox}>
        {/* Sets Field */}
        <View style={styles.statItem}>
          <View style={styles.setContainer}>
            <Text style={styles.currentSet}>{currentSet}</Text>
            <Text style={styles.totalSets}>/ {totalSets}</Text>
          </View>
          <Text style={styles.statLabel}>Set</Text>
        </View>
        <View style={styles.divider} />

        {/* Weight Field */}
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{weight || '-'}</Text>
          <Text style={styles.statLabel}>Weight</Text>
        </View>
        <View style={styles.divider} />

        {/* Time/Reps Field */}
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{time || reps}</Text>
          <Text style={styles.statLabel}>{time ? 'Time' : 'Reps'}</Text>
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
  setContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
  },
  currentSet: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginRight: 4,
  },
  totalSets: {
    fontSize: 16,
    color: 'gray',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  statLabel: {
    marginTop: 4,
    fontSize: 12,
    color: 'gray',
  },
  divider: {
    width: 1,
    height: '100%',
    backgroundColor: 'white',
  },
});

export default WorkoutInfoPanel;
