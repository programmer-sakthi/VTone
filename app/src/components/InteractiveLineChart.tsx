import { useRef, useState } from 'react';
import { Dimensions, PanResponder, View } from 'react-native';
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

const InteractiveLineChart = ({
  data,
  height = 220,
  strokeColor = '#ff5757',
  fillGradientColors = ['#ff5757', '#ff5757', '#24262B'],
  fillOpacities = [0.5, 0.05, 0],
  unit = 'kg',
  showEveryNthLabel = 5,
}) => {
  const [selectedIndex, setSelectedIndex] = useState(0);

  const { labels, values } = data;

  // Chart dimensions
  const chartWidth = screenWidth - 48;
  const chartHeight = height;
  const paddingHorizontal = 20;
  const paddingBottom = 30;
  const paddingTop = 20;

  // Find min and max values for scaling
  const minValue = Math.min(...values) - 2;
  const maxValue = Math.max(...values) + 2;
  const valueRange = maxValue - minValue || 1; // Prevent division by zero

  // Calculate point positions
  const points = values.map((value, index) => {
    const x =
      labels.length === 1
        ? chartWidth / 2 // Center single point
        : paddingHorizontal + (index * (chartWidth - 2 * paddingHorizontal)) / (labels.length - 1);
    const y =
      paddingTop + ((maxValue - value) / valueRange) * (chartHeight - paddingTop - paddingBottom);
    return { x, y, value };
  });

  // Calculate bezier curve path for the line
  const linePath = points.reduce((path, point, i) => {
    if (i === 0) {
      return `M ${point.x} ${point.y}`;
    } else if (labels.length === 2) {
      // Simple line for two points
      return `${path} L ${point.x} ${point.y}`;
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
  const fillPath =
    labels.length === 1
      ? `M ${points[0].x - 10} ${chartHeight - paddingBottom} L ${points[0].x - 10} ${points[0].y} L ${points[0].x + 10} ${points[0].y} L ${points[0].x + 10} ${chartHeight - paddingBottom} Z`
      : `${linePath} L ${points[points.length - 1].x} ${chartHeight - paddingBottom} L ${points[0].x} ${chartHeight - paddingBottom} Z`;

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
    if (labels.length === 1) {
      setSelectedIndex(0);
      return;
    }

    // Calculate which point is closest to the touch
    const effectiveWidth = chartWidth - 2 * paddingHorizontal;
    const pointDistance = effectiveWidth / (labels.length - 1);

    // Convert touch position to index
    let index = Math.round((x - paddingHorizontal) / pointDistance);
    index = Math.max(0, Math.min(index, labels.length - 1));

    setSelectedIndex(index);
  };

  // Selected point
  const selectedPoint = points[selectedIndex];

  return (
    <View className="my-4 -ml-2" style={{ height: chartHeight }} {...panResponder.panHandlers}>
      <Svg width={chartWidth} height={chartHeight}>
        <Defs>
          <LinearGradient id="fillGradient" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={fillGradientColors[0]} stopOpacity={fillOpacities[0]} />
            <Stop offset="0.7" stopColor={fillGradientColors[1]} stopOpacity={fillOpacities[1]} />
            <Stop offset="1" stopColor={fillGradientColors[2]} stopOpacity={fillOpacities[2]} />
          </LinearGradient>
        </Defs>

        {/* Fill under the curve */}
        <Path d={fillPath} fill="url(#fillGradient)" />

        {/* Line chart - only show line if more than one point */}
        {labels.length > 1 && (
          <Path d={linePath} stroke={strokeColor} strokeWidth={3} fill="none" />
        )}

        {/* Labels - show only every nth label to avoid overcrowding */}
        {labels.map((label, i) => {
          // For single point, always show the label
          // For multiple points, only display certain labels to avoid overcrowding
          if (labels.length === 1 || i % showEveryNthLabel === 0 || i === labels.length - 1) {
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
            fill={strokeColor}
            stroke="white"
            strokeWidth="2"
          />
        )}

        {/* Value label for selected point */}
        {selectedPoint && (
          <SvgText
            x={selectedPoint.x}
            y={selectedPoint.y - 15}
            textAnchor="middle"
            fontSize="12"
            fontWeight="bold"
            fill="white">
            {selectedPoint.value.toFixed(1)}
            {unit}
          </SvgText>
        )}
      </Svg>
    </View>
  );
};

export default InteractiveLineChart;
