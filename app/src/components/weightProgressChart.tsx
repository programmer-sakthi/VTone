import { useState } from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity, ScrollView } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import Colors from '~/constants/colors';
import textStyle from './textStyle';

const screenWidth = Dimensions.get('window').width;

const monthlyLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'July', 'Aug'];
const monthlyData = [70, 72, 70, 73, 75.5, 72, 72, 73];

const weeklyLabels = ['Week1', 'Week2', 'Week3', 'Week4'];
const weeklyData = [75.0, 74.5, 74.0, 73.5];

// Adjust these to your needs
const WEIGHT_LOSS_GOAL = 60;
const CURRENT_WEIGHT = 75.5;

const ProgressChart = () => {
  const [view, setView] = useState<'weekly' | 'monthly'>('monthly');
  const [selectedYear, setSelectedYear] = useState(2025);

  // Choose data based on current view
  const labels = view === 'monthly' ? monthlyLabels : weeklyLabels;
  const data = view === 'monthly' ? monthlyData : weeklyData;

  // Find the maximum data point for a highlight or custom use
  const maxDataPoint = Math.max(...data);
  const maxIndex = data.indexOf(maxDataPoint);

  return (
    <View style={styles.container}>
      {/* Toggle Buttons */}
      <View
        className="mb-2 flex-row items-center justify-between"
        style={{
          width: screenWidth * 0.8,
          borderBottomWidth: 0.25,
          borderBottomColor: Colors.whiteShade,
          marginBottom: 20,
        }}>
        <Text style={textStyle(14, '400', Colors.whiteShade)}>Weight Loss</Text>
        <View style={styles.toggleContainer}>
          <TouchableOpacity
            style={[styles.toggleButton, view === 'weekly' && styles.activeButton]}
            onPress={() => setView('weekly')}>
            <Text style={[styles.toggleButtonText, view === 'weekly' && styles.activeButtonText]}>
              Weekly
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.toggleButton, view === 'monthly' && styles.activeButton]}
            onPress={() => setView('monthly')}>
            <Text style={[styles.toggleButtonText, view === 'monthly' && styles.activeButtonText]}>
              Monthly
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Year display (dummy) */}
      <View style={styles.yearContainer}>
        <TouchableOpacity
          onPress={() => setSelectedYear((prev) => prev - 1)}
          style={{ backgroundColor: Colors.gray, borderRadius: 6 }}>
          <Text style={styles.navButton}>{'<'}</Text>
        </TouchableOpacity>

        <Text style={styles.yearText}>{selectedYear}</Text>

        <TouchableOpacity
          onPress={() => setSelectedYear((prev) => prev + 1)}
          style={{ backgroundColor: Colors.gray, borderRadius: 6 }}>
          <Text style={styles.navButton}>{'>'}</Text>
        </TouchableOpacity>
      </View>

      <View
        style={{
          width: screenWidth * 0.9,
          overflow: 'hidden',
          height: 220,
        }}>
        <ScrollView
          horizontal={true}
          showsHorizontalScrollIndicator={false}
          style={{ width: '100%' }}
          contentContainerStyle={{
            width: screenWidth * 2, // Adjust multiplier based on data length
            paddingRight: 0,
          }}>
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
            width={screenWidth * 2} // Should match contentContainerStyle width
            height={220}
            chartConfig={{
              backgroundColor: 'transparent',
              backgroundGradientFrom: 'transparent',
              backgroundGradientTo: '#FF4A4A',
              decimalPlaces: 1,
              color: () => '#FF4A4A',
              labelColor: () => '#999',
              propsForBackgroundLines: { strokeWidth: 0 },
              paddingRight: 0, // Remove right padding

              propsForDots: { r: '0' }, // Remove data point dots if needed
            }}
            bezier
            withHorizontalLabels={true}
            withVerticalLabels={true}
            transparent={true}
            style={{ marginLeft: -10 }} // Adjust negative margin to remove residual padding
          />
        </ScrollView>
      </View>

      {/* Footer Info */}
      <View style={styles.footerContainer}>
        <View style={styles.footerBox}>
          <Text style={styles.footerLabel}>Weight Loss Goal:</Text>
          <Text style={styles.footerValue}>{WEIGHT_LOSS_GOAL}kg</Text>
        </View>
        <View style={styles.footerBox}>
          <Text style={styles.footerLabel}>Current Weight:</Text>
          <Text style={styles.footerValue}>{CURRENT_WEIGHT}kg</Text>
        </View>
      </View>
    </View>
  );
};

export default ProgressChart;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
  },
  title: {
    color: '#FFF',
    fontSize: 24,
    fontWeight: '600',
    marginBottom: 20,
  },
  toggleContainer: {
    flexDirection: 'row',
    marginBottom: 10,

    overflow: 'hidden',
    gap: 5,
  },
  toggleButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: Colors.darkbackground,
    borderRadius: 10,
  },
  toggleButtonText: {
    color: '#999',
    fontSize: 14,
  },
  activeButton: {
    backgroundColor: '#FF4A4A',
    borderRadius: 10,
  },
  activeButtonText: {
    color: '#FFF',
    fontWeight: '600',
  },

  chartStyle: {
    marginVertical: 8,
  },
  footerContainer: {
    flexDirection: 'row',
    marginTop: 20,
    justifyContent: 'space-around',
    width: '90%',
  },
  footerBox: {
    alignItems: 'center',
  },
  footerLabel: {
    color: '#888',
    fontSize: 14,
    marginBottom: 4,
  },
  footerValue: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  yearContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    gap: 16,
    width: '80%',
  },
  yearButton: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    backgroundColor: '#393C43',
    borderRadius: 10,
  },
  yearButtonText: {
    color: Colors.whiteShade,
    fontSize: 16,
    fontWeight: '500',
  },
  yearText: {
    color: Colors.whiteShade,
    fontSize: 18,
    minWidth: 60,
    textAlign: 'center',
  },
  navButton: {
    color: Colors.white,
    fontSize: 20,
    fontWeight: '600',
    paddingHorizontal: 8,
  },
});
