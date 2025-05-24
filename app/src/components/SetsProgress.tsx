import React, { useState } from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity, ScrollView } from 'react-native';
import { LineChart } from 'react-native-chart-kit';



const screenWidth = Dimensions.get('window').width;

const ChartComponent = ({ sets }) => {
  const [view, setView] = useState<'reps' | 'weight'>('reps');

  const labels = sets.map((_, i) => `Set ${i + 1}`);
  const data = sets.map((set) => (view === 'reps' ? set.reps : set.weight));

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Workout Progress</Text>
        <View style={styles.toggleContainer}>
          <TouchableOpacity
            style={[styles.toggleButton, view === 'reps' && styles.activeButton]}
            onPress={() => setView('reps')}>
            <Text style={[styles.toggleButtonText, view === 'reps' && styles.activeButtonText]}>
              Reps
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.toggleButton, view === 'weight' && styles.activeButton]}
            onPress={() => setView('weight')}>
            <Text style={[styles.toggleButtonText, view === 'weight' && styles.activeButtonText]}>
              Weight
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ width: Math.max(screenWidth, labels.length * 60) }}>
        <LineChart
          data={{
            labels,
            datasets: [
              {
                data,
                color: () => '#FF4A4A',
                strokeWidth: 2,
              },
            ],
          }}
          width={Math.max(screenWidth, labels.length * 60)}
          height={220}
          chartConfig={{
            backgroundColor: 'transparent',
            backgroundGradientFrom: 'transparent',
            backgroundGradientTo: 'transparent',
            decimalPlaces: 0,
            color: () => '#FF4A4A',
            labelColor: () => '#999',
            propsForBackgroundLines: { strokeWidth: 0 },
            propsForDots: { r: '3', strokeWidth: '1', stroke: '#FF4A4A' },
          }}
          bezier
          withHorizontalLabels
          withVerticalLabels
          style={styles.chart}
        />
      </ScrollView>
    </View>
  );
};

export default ChartComponent;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    alignItems: 'center',
    paddingVertical: 16,
  },
  header: {
    width: '90%',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 10,
  },
  toggleContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  toggleButton: {
    paddingVertical: 6,
    paddingHorizontal: 16,
    backgroundColor: '#222',
    borderRadius: 10,
  },
  toggleButtonText: {
    color: '#999',
    fontSize: 14,
  },
  activeButton: {
    backgroundColor: '#FF4A4A',
  },
  activeButtonText: {
    color: '#FFF',
    fontWeight: '600',
  },
  chart: {
    marginLeft: -10,
  },
});
