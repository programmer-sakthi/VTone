import { Entypo } from '@expo/vector-icons';
import { addMonths, format, subMonths } from 'date-fns';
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

const MonthlyWeightLossTracker = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedIndex, setSelectedIndex] = useState(0);

  // Chart dimensions
  const chartWidth = screenWidth - 48;
  const chartHeight = 220;
  const paddingHorizontal = 10;
  const paddingBottom = 30;
  const paddingTop = 20;

  // Static monthly data (31 days max)
  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();

  // Generate static data for each day in the month
  const generateMonthlyData = () => {
    // Starting weight and small fluctuations
    const baseWeight = 75.0;
    const trend = -0.03; // small downward trend per day

    const labels = [];
    const values = [];

    for (let i = 1; i <= daysInMonth; i++) {
      labels.push(i.toString());

      // Create weight with slight daily variation and overall downward trend
      const randomVariation = Math.random() * 0.6 - 0.3; // -0.3 to +0.3 kg variation
      const weight = baseWeight + trend * i + randomVariation;
      values.push(parseFloat(weight.toFixed(1)));
    }

    return { labels, values };
  };

  const monthlyData = generateMonthlyData();

  // Display only 7 days at a time for better visibility
  const displayEveryNth = Math.ceil(daysInMonth / 7);
  const filteredLabels = monthlyData.labels.filter(
    (_, i) => i % displayEveryNth === 0 || i === daysInMonth - 1
  );

  // Find min and max values for scaling
  const minValue = Math.min(...monthlyData.values) - 1;
  const maxValue = Math.max(...monthlyData.values) + 1;
  const valueRange = maxValue - minValue;

  // Calculate point positions for all days
  const points = monthlyData.values.map((value, index) => {
    const x =
      paddingHorizontal +
      (index * (chartWidth - 2 * paddingHorizontal)) / (monthlyData.labels.length - 1);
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
    const pointDistance = effectiveWidth / (monthlyData.labels.length - 1);

    // Convert touch position to index
    let index = Math.round((x - paddingHorizontal) / pointDistance);
    index = Math.max(0, Math.min(index, monthlyData.labels.length - 1));

    setSelectedIndex(index);
  };

  const prevMonth = () => {
    setCurrentDate(subMonths(currentDate, 1));
  };

  const nextMonth = () => {
    setCurrentDate(addMonths(currentDate, 1));
  };

  // Selected point
  const selectedPoint = points[selectedIndex];

  // Format the month header
  const monthHeaderText = format(currentDate, 'MMMM yyyy');

  return (
    <>
      <View className="mb-0 mt-4 flex-row items-center justify-between">
        <TouchableOpacity className="rounded-lg bg-black/50 p-2" onPress={prevMonth}>
          <Entypo name="chevron-left" size={24} color="white" />
        </TouchableOpacity>

        <Text className="text-xl font-bold text-white">{monthHeaderText}</Text>

        <TouchableOpacity className="rounded-lg bg-black/50 p-2" onPress={nextMonth}>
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

          {/* Day labels - show only every nth label to avoid overcrowding */}
          {monthlyData.labels.map((label, i) => {
            // Only display certain labels to avoid overcrowding
            if (i % displayEveryNth === 0 || i === monthlyData.labels.length - 1) {
              return (
                <SvgText
                  key={i}
                  x={points[i].x}
                  y={chartHeight - 10}
                  textAnchor="middle"
                  fontSize="12"
                  fill="#6b6b6b">
                  {label}
                </SvgText>
              );
            }
            return null;
          })}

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

export default MonthlyWeightLossTracker;
