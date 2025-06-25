import { StyleSheet, View } from 'react-native';

interface ProgressBarProps {
  progressPercentage: number;
}

export const ProgressBar = ({ progressPercentage }: ProgressBarProps) => (
  <View style={styles.progressBarContainer}>
    <View style={[styles.progressBar, { width: `${progressPercentage}%` }]} />
  </View>
);

const styles = StyleSheet.create({
  progressBarContainer: {
    display:"none",
    height: 8,
    backgroundColor: '#eee',
    borderRadius: 10,
    marginBottom: 36,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#0099ff',
    borderRadius: 10,
  },
});
