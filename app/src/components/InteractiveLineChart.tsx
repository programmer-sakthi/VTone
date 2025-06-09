import React, { useRef, useState } from 'react';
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
  const paddingLeft = 50; // Extra space for Y-axis labels

  // Find min and max values for scaling
  const minValue = Math.min(...values) - 2;
  const maxValue = Math.max(...values) + 2;
  const valueRange = maxValue - minValue || 1; // Prevent division by zero

  // Calculate point positions
  const points = values.map((value, index) => {
    const x =
      labels.length === 1
        ? chartWidth / 2 // Center single point
        : paddingLeft +
          (index * (chartWidth - paddingLeft - paddingHorizontal)) / (labels.length - 1);
    const y =
      paddingTop + ((maxValue - value) / valueRange) * (chartHeight - paddingTop - paddingBottom);
    return { x, y, value };
  });

  // Generate Y-axis values
  const yAxisSteps = 5; // Number of Y-axis labels
  const yAxisValues = [];
  for (let i = 0; i <= yAxisSteps; i++) {
    const value = minValue + (valueRange * i) / yAxisSteps;
    const y =
      paddingTop + ((maxValue - value) / valueRange) * (chartHeight - paddingTop - paddingBottom);
    yAxisValues.push({ value: value.toFixed(1), y });
  }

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
    const effectiveWidth = chartWidth - paddingLeft - paddingHorizontal;
    const pointDistance = effectiveWidth / (labels.length - 1);

    // Convert touch position to index
    let index = Math.round((x - paddingLeft) / pointDistance);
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

        {/* Y-axis line */}
        <Line
          x1={paddingLeft}
          y1={paddingTop}
          x2={paddingLeft}
          y2={chartHeight - paddingBottom}
          stroke="#444"
          strokeWidth="1"
        />

        {/* Y-axis labels and grid lines */}
        {yAxisValues.map((item, index) => (
          <React.Fragment key={index}>
            {/* Grid line */}
            <Line
              x1={paddingLeft}
              y1={item.y}
              x2={chartWidth - paddingHorizontal}
              y2={item.y}
              stroke="#333"
              strokeWidth="0.5"
              strokeDasharray="2,2"
            />
            {/* Y-axis label */}
            <SvgText
              x={paddingLeft - 10}
              y={item.y + 4}
              textAnchor="end"
              fontSize="11"
              fill="#6b6b6b">
              {item.value}
            </SvgText>
          </React.Fragment>
        ))}

        {/* Fill under the curve */}
        <Path d={fillPath} fill="url(#fillGradient)" />

        {/* Line chart - only show line if more than one point */}
        {labels.length > 1 && (
          <Path d={linePath} stroke={strokeColor} strokeWidth={3} fill="none" />
        )}

        {/* X-axis labels - show all labels */}
        {labels.map((label, i) => (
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

        {/* Vertical dotted line for selected point */}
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
