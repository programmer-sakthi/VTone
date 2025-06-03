import { Entypo } from '@expo/vector-icons';
import { addDays, endOfWeek, format, startOfWeek, subDays } from 'date-fns';
import { useEffect, useRef, useState } from 'react';
import { Dimensions, PanResponder, Text, TouchableOpacity, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Line,
  LinearGradient,
  Path,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import { processWeeklyData } from '../../../../utils/processWeightProgressData';
import { useWeightProgress } from './WeightLossTrackerWithDetails';

const screenWidth = Dimensions.get('window').width;

// week starts on monday and ends on sunday

const WeeklyWeightLossTracker = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedIndex, setSelectedIndex] = useState(6); // Default to today (last index)
  const { monthData, fetchMonthData } = useWeightProgress();

  // Chart dimensions
  const chartWidth = screenWidth - 48;
  const chartHeight = 220;
  const paddingHorizontal = 20;
  const paddingBottom = 30;
  const paddingTop = 20;

  // Get week range
  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 }); // Start on Monday
  const weekEnd = endOfWeek(currentDate, { weekStartsOn: 1 }); // End on Sunday

  // Fetch required month data
  useEffect(() => {
    const currentMonthKey = format(currentDate, 'MMMM yyyy').toLowerCase();
    const prevMonthKey = format(subDays(currentDate, 7), 'MMMM yyyy').toLowerCase();

    fetchMonthData(currentMonthKey);
    if (currentMonthKey !== prevMonthKey) {
      fetchMonthData(prevMonthKey);
    }
  }, [currentDate]);

  // Process weekly data
  const { labels: weeklyLabels, values: weeklyValues } = processWeeklyData(currentDate, monthData);

  // Find min and max values for scaling
  const minValue = Math.min(...weeklyValues) - 2;
  const maxValue = Math.max(...weeklyValues) + 2;
  const valueRange = maxValue - minValue;

  // Calculate point positions
  const points = weeklyValues.map((value, index) => {
    const x =
      paddingHorizontal +
      (index * (chartWidth - 2 * paddingHorizontal)) / (weeklyLabels.length - 1);
    const y =
      paddingTop + ((maxValue - value) / valueRange) * (chartHeight - paddingTop - paddingBottom);
    return { x, y, value };
  });

  // Calculate bezier curve path for the line
  const linePath = points.reduce((path, point, i) => {
    if (i === 0) {
      return `M ${point.x} ${point.y}`;
    } else {
      // Control points for a smooth curve
      const prev = points[i - 1];
      const cpx1 = prev.x + (point.x - prev.x) / 3;
      const cpy1 = prev.y;
      const cpx2 = point.x - (point.x - prev.x) / 3;
      const cpy2 = point.y;
      return `${path} C ${cpx1} ${cpy1}, ${cpx2} ${cpy2}, ${point.x} ${point.y}`;
    }
  }, '');

  // Calculate fill path (extends the line path to the bottom of the chart)
  const fillPath = `${linePath} L ${points[points.length - 1].x} ${chartHeight - paddingBottom} L ${points[0].x} ${chartHeight - paddingBottom} Z`;

  // PanResponder for touch interaction
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        const x = evt.nativeEvent.locationX;
        handleTouch(x);
      },
      onPanResponderMove: (evt) => {
        const x = evt.nativeEvent.locationX;
        handleTouch(x);
      },
    })
  ).current;

  // Handle touch on the chart
  const handleTouch = (x: number) => {
    // Calculate which point is closest to the touch
    const effectiveWidth = chartWidth - 2 * paddingHorizontal;
    const segmentWidth = effectiveWidth / (weeklyLabels.length - 1);

    // Find nearest label position
    let index = Math.round((x - paddingHorizontal) / segmentWidth);
    index = Math.max(0, Math.min(index, weeklyLabels.length - 1));

    setSelectedIndex(index);
  };

  const prevWeek = () => {
    setCurrentDate(subDays(currentDate, 7));
  };

  const nextWeek = () => {
    setCurrentDate(addDays(currentDate, 7));
  };

  // Selected point
  const selectedPoint = points[selectedIndex];

  // Format the date range display
  const dateRangeText = `${format(weekStart, 'd MMM')} - ${format(weekEnd, 'd MMM')}`;

  return (
    <>
      <View className="mb-0 mt-4 flex-row items-center justify-between">
        <TouchableOpacity className="rounded-lg bg-black/50 p-2" onPress={prevWeek}>
          <Entypo name="chevron-left" size={24} color="white" />
        </TouchableOpacity>

        <Text className="text-xl font-bold text-white">{dateRangeText}</Text>

        <TouchableOpacity className="rounded-lg bg-black/50 p-2" onPress={nextWeek}>
          <Entypo name="chevron-right" size={24} color="white" />
        </TouchableOpacity>
      </View>

      <View className="my-4 -ml-4" style={{ height: chartHeight }} {...panResponder.panHandlers}>
        <Svg width={chartWidth} height={chartHeight}>
          <Defs>
            <LinearGradient id="fillGradient" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#ff5757" stopOpacity="0.5" />
              <Stop offset="0.7" stopColor="#ff5757" stopOpacity="0.05" />
              <Stop offset="1" stopColor="#24262B" stopOpacity="0" />
            </LinearGradient>
          </Defs>

          {/* Fill under the curve */}
          <Path d={fillPath} fill="url(#fillGradient)" />

          {/* Line chart */}
          <Path d={linePath} stroke="#ff5757" strokeWidth={3} fill="none" />

          {/* Day labels */}
          {weeklyLabels.map((label, i) => (
            <SvgText
              key={i}
              x={points[i].x}
              y={chartHeight - 10}
              textAnchor="middle"
              fontSize="12"
              fill="#6b6b6b">
              {label}
            </SvgText>
          ))}

          {/* Vertical dotted line */}
          {selectedPoint && (
            <Line
              x1={selectedPoint.x}
              y1={paddingTop}
              x2={selectedPoint.x}
              y2={chartHeight - paddingBottom}
              stroke="#999"
              strokeWidth="1"
              strokeDasharray="5,5"
            />
          )}

          {/* Selected point circle */}
          {selectedPoint && (
            <Circle
              cx={selectedPoint.x}
              cy={selectedPoint.y}
              r="6"
              fill="#ff5757"
              stroke="white"
              strokeWidth="2"
            />
          )}

          {/* Weight label for selected point */}
          {selectedPoint && (
            <SvgText
              x={selectedPoint.x}
              y={selectedPoint.y - 15}
              textAnchor="middle"
              fontSize="12"
              fontWeight="bold"
              fill="white">
              {selectedPoint.value.toFixed(1)}kg
            </SvgText>
          )}
        </Svg>
      </View>
    </>
  );
};

export default WeeklyWeightLossTracker;
