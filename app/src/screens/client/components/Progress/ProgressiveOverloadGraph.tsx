import { useEffect, useState } from 'react';
import { Dimensions, Text, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Stop, Text as SvgText } from 'react-native-svg';
import { fetchWorkoutProgress } from '~/api/client/fetchWorkoutProgress';

const screenWidth = Dimensions.get('window').width;

interface ProgressiveOverloadGraphProps {
  clientId: string;
  workoutName: string;
  type: 'weight' | 'reps';
}

const ProgressiveOverloadGraph = ({
  clientId,
  workoutName,
  type,
}: ProgressiveOverloadGraphProps) => {
  const [progressData, setProgressData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProgress = async () => {
      try {
        const data = await fetchWorkoutProgress(clientId, workoutName);
        setProgressData(data);
      } catch (error) {
        console.error('Error loading progress:', error);
      } finally {
        setLoading(false);
      }
    };

    loadProgress();
  }, [clientId, workoutName]);

  if (loading) {
    return <Text className="text-white">Loading...</Text>;
  }

  // Return early if there's not enough data to render a meaningful graph
  if (!progressData || progressData.length < 2) {
    return (
      <View className="my-4">
        <Text className="mb-2 text-xl font-bold text-white">
          {type === 'weight' ? 'Weight Progress' : 'Reps Progress'}
        </Text>
        <Text className="text-gray-400">Not enough data to display progress graph</Text>
      </View>
    );
  }

  // Chart dimensions
  const chartWidth = screenWidth - 48;
  const chartHeight = 220;
  const paddingHorizontal = 10;
  const paddingBottom = 30;
  const paddingTop = 20;

  // Process data for the graph
  const values = progressData.map((item) => (type === 'weight' ? item.weight : item.reps));
  const dates = progressData.map((item) => new Date(item.timestamp.toDate()).toLocaleDateString());

  // Find min and max values for scaling
  const minValue = Math.min(...values) - 2;
  const maxValue = Math.max(...values) + 2;
  const valueRange = maxValue - minValue;

  // Calculate point positions
  const points = values.map((value, index) => {
    const x =
      paddingHorizontal + (index * (chartWidth - 2 * paddingHorizontal)) / (values.length - 1);
    const y =
      paddingTop + ((maxValue - value) / valueRange) * (chartHeight - paddingTop - paddingBottom);
    return { x, y, value };
  });

  // Calculate bezier curve path
  const linePath = points.reduce((path, point, i) => {
    if (i === 0) return `M ${point.x} ${point.y}`;
    const prev = points[i - 1];
    const cpx1 = prev.x + (point.x - prev.x) / 3;
    const cpy1 = prev.y;
    const cpx2 = point.x - (point.x - prev.x) / 3;
    const cpy2 = point.y;
    return `${path} C ${cpx1} ${cpy1}, ${cpx2} ${cpy2}, ${point.x} ${point.y}`;
  }, '');

  // Calculate fill path
  const fillPath = `${linePath} L ${points[points.length - 1].x} ${chartHeight - paddingBottom} L ${points[0].x} ${chartHeight - paddingBottom} Z`;

  return (
    <View className="my-4" style={{ height: chartHeight }}>
      <Text className="mb-2 text-xl font-bold text-white">
        {type === 'weight' ? 'Weight Progress' : 'Reps Progress'}
      </Text>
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

        {/* Date labels */}
        {dates.map((date, i) => (
          <SvgText
            key={i}
            x={points[i].x}
            y={chartHeight - 10}
            textAnchor="middle"
            fontSize="12"
            fill="#6b6b6b">
            {date}
          </SvgText>
        ))}

        {/* Data points */}
        {points.map((point, i) => (
          <Circle
            key={i}
            cx={point.x}
            cy={point.y}
            r="4"
            fill="#ff5757"
            stroke="white"
            strokeWidth="2"
          />
        ))}

        {/* Value labels */}
        {points.map((point, i) => (
          <SvgText
            key={i}
            x={point.x}
            y={point.y - 10}
            textAnchor="middle"
            fontSize="12"
            fontWeight="bold"
            fill="white">
            {point.value}
          </SvgText>
        ))}
      </Svg>
    </View>
  );
};

export default ProgressiveOverloadGraph;
