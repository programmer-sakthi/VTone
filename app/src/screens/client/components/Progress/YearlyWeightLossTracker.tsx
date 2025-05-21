import { Entypo } from '@expo/vector-icons';
import { useRef, useState } from 'react';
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

const screenWidth = Dimensions.get('window').width;

const YearlyWeightLossTracker = () => {
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [selectedIndex, setSelectedIndex] = useState(4); // Default to May for 2025

  // Chart dimensions
  const chartWidth = screenWidth - 48;
  const chartHeight = 220;
  const paddingHorizontal = 10;
  const paddingBottom = 30;
  const paddingTop = 20;

  // Static yearly data (12 months)
  const yearlyData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    values: [80.2, 79.5, 78.3, 77.0, 75.8, 74.9, 74.1, 73.5, 73.0, 72.5, 72.0, 71.5],
  };

  // Find min and max values for scaling
  const minValue = Math.min(...yearlyData.values) - 2;
  const maxValue = Math.max(...yearlyData.values) + 2;
  const valueRange = maxValue - minValue;

  // Calculate point positions
  const points = yearlyData.values.map((value, index) => {
    const x =
      paddingHorizontal +
      (index * (chartWidth - 2 * paddingHorizontal)) / (yearlyData.labels.length - 1);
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
  const handleTouch = (x) => {
    // Calculate which point is closest to the touch
    const effectiveWidth = chartWidth - 2 * paddingHorizontal;
    const segmentWidth = effectiveWidth / (yearlyData.labels.length - 1);

    // Find nearest label position
    let index = Math.round((x - paddingHorizontal) / segmentWidth);
    index = Math.max(0, Math.min(index, yearlyData.labels.length - 1));

    setSelectedIndex(index);
  };

  const prevYear = () => {
    setCurrentYear(currentYear - 1);
  };

  const nextYear = () => {
    setCurrentYear(currentYear + 1);
  };

  // Selected point
  const selectedPoint = points[selectedIndex];

  return (
    <>
      <View className="mb-0 mt-4 flex-row items-center justify-between">
        <TouchableOpacity className="rounded-lg bg-black/50 p-2" onPress={prevYear}>
          <Entypo name="chevron-left" size={24} color="white" />
        </TouchableOpacity>

        <Text className="text-xl font-bold text-white">{currentYear}</Text>

        <TouchableOpacity className="rounded-lg bg-black/50 p-2" onPress={nextYear}>
          <Entypo name="chevron-right" size={24} color="white" />
        </TouchableOpacity>
      </View>

      <View className="my-4" style={{ height: chartHeight }} {...panResponder.panHandlers}>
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

          {/* Month labels */}
          {yearlyData.labels.map((label, i) => (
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

export default YearlyWeightLossTracker;
