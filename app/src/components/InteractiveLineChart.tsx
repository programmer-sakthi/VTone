import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Dimensions, PanResponder, ScrollView, View } from 'react-native';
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
  const scrollViewRef = useRef(null);

  // Early return if data is not provided or invalid
  if (!data || !data.labels || !data.values) {
    return null;
  }

  const { labels, values } = data;

  // Early return if arrays are empty or mismatched
  if (!labels.length || !values.length || labels.length !== values.length) {
    return null;
  }

  // Memoize chart calculations to prevent recalculation on every render
  const chartData = useMemo(() => {
    // Chart dimensions
    const maxVisiblePoints = 6;
    const minChartWidth = screenWidth - 48;
    const pointSpacing = 80;
    const chartWidth = Math.max(minChartWidth, labels.length * pointSpacing);
    const visibleWidth = Math.min(chartWidth, maxVisiblePoints * pointSpacing);

    const chartHeight = height;
    const paddingHorizontal = 20;
    const paddingBottom = 30;
    const paddingTop = 20;
    const paddingLeft = 50;

    // Find min and max values for scaling
    const minValue = Math.min(...values) - 2;
    const maxValue = Math.max(...values) + 2;
    const valueRange = maxValue - minValue || 1;

    // Calculate point positions
    const points = values.map((value, index) => {
      const x =
        labels.length === 1
          ? chartWidth / 2
          : paddingLeft +
            (index * (chartWidth - paddingLeft - paddingHorizontal)) / (labels.length - 1);
      const y =
        paddingTop + ((maxValue - value) / valueRange) * (chartHeight - paddingTop - paddingBottom);
      return { x, y, value };
    });

    // Generate Y-axis values
    const yAxisSteps = 5;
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
        return `${path} L ${point.x} ${point.y}`;
      } else {
        const prev = points[i - 1];
        const cpx1 = prev.x + (point.x - prev.x) / 3;
        const cpy1 = prev.y;
        const cpx2 = point.x - (point.x - prev.x) / 3;
        const cpy2 = point.y;
        return `${path} C ${cpx1} ${cpy1}, ${cpx2} ${cpy2}, ${point.x} ${point.y}`;
      }
    }, '');

    // Calculate fill path
    const fillPath =
      labels.length === 1
        ? `M ${points[0].x - 10} ${chartHeight - paddingBottom} L ${points[0].x - 10} ${points[0].y} L ${points[0].x + 10} ${points[0].y} L ${points[0].x + 10} ${chartHeight - paddingBottom} Z`
        : `${linePath} L ${points[points.length - 1].x} ${chartHeight - paddingBottom} L ${points[0].x} ${chartHeight - paddingBottom} Z`;

    const shouldScroll = labels.length > maxVisiblePoints;

    return {
      chartWidth,
      chartHeight,
      paddingHorizontal,
      paddingBottom,
      paddingTop,
      paddingLeft,
      points,
      yAxisValues,
      linePath,
      fillPath,
      shouldScroll,
      minValue,
      maxValue,
      valueRange,
    };
  }, [data, labels, values, height]);

  // Calculate distance from point to line segment
  const distanceFromPointToLine = useCallback((px, py, x1, y1, x2, y2) => {
    const A = px - x1;
    const B = py - y1;
    const C = x2 - x1;
    const D = y2 - y1;

    const dot = A * C + B * D;
    const lenSq = C * C + D * D;
    let param = -1;

    if (lenSq !== 0) {
      param = dot / lenSq;
    }

    let xx, yy;

    if (param < 0) {
      xx = x1;
      yy = y1;
    } else if (param > 1) {
      xx = x2;
      yy = y2;
    } else {
      xx = x1 + param * C;
      yy = y1 + param * D;
    }

    const dx = px - xx;
    const dy = py - yy;
    return Math.sqrt(dx * dx + dy * dy);
  }, []);

  // Check if touch is near the curve line
  const isNearCurve = useCallback(
    (touchX, touchY) => {
      const touchThreshold = 30;
      const { points } = chartData;

      // Check if touch is near any point on the curve
      for (let i = 0; i < points.length; i++) {
        const point = points[i];
        const distance = Math.sqrt(Math.pow(touchX - point.x, 2) + Math.pow(touchY - point.y, 2));

        if (distance <= touchThreshold) {
          return true;
        }
      }

      // Check if touch is near the line segments between points
      if (points.length > 1) {
        for (let i = 0; i < points.length - 1; i++) {
          const point1 = points[i];
          const point2 = points[i + 1];

          const distanceToLine = distanceFromPointToLine(
            touchX,
            touchY,
            point1.x,
            point1.y,
            point2.x,
            point2.y
          );

          if (distanceToLine <= touchThreshold) {
            return true;
          }
        }
      }

      return false;
    },
    [chartData, distanceFromPointToLine]
  );

  // Handle touch on the chart
  const handleTouch = useCallback(
    (x) => {
      if (labels.length === 1) {
        setSelectedIndex(0);
        return;
      }

      const { chartWidth, paddingLeft, paddingHorizontal } = chartData;
      const effectiveWidth = chartWidth - paddingLeft - paddingHorizontal;
      const pointDistance = effectiveWidth / (labels.length - 1);

      let index = Math.round((x - paddingLeft) / pointDistance);
      index = Math.max(0, Math.min(index, labels.length - 1));

      setSelectedIndex(index);
    },
    [labels.length, chartData]
  );

  // PanResponder for touch interaction
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: (evt) => {
        const { locationX, locationY } = evt.nativeEvent;
        return isNearCurve(locationX, locationY);
      },
      onMoveShouldSetPanResponder: (evt) => {
        const { locationX, locationY } = evt.nativeEvent;
        return isNearCurve(locationX, locationY);
      },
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

  // Selected point
  const selectedPoint = chartData.points[selectedIndex];

  const ChartContent = () => (
    <View style={{ height: chartData.chartHeight }}>
      <Svg width={chartData.chartWidth} height={chartData.chartHeight}>
        <Defs>
          <LinearGradient id="fillGradient" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={fillGradientColors[0]} stopOpacity={fillOpacities[0]} />
            <Stop offset="0.7" stopColor={fillGradientColors[1]} stopOpacity={fillOpacities[1]} />
            <Stop offset="1" stopColor={fillGradientColors[2]} stopOpacity={fillOpacities[2]} />
          </LinearGradient>
        </Defs>

        {/* Y-axis line */}
        <Line
          x1={chartData.paddingLeft}
          y1={chartData.paddingTop}
          x2={chartData.paddingLeft}
          y2={chartData.chartHeight - chartData.paddingBottom}
          stroke="#444"
          strokeWidth="1"
        />

        {/* Y-axis labels and grid lines */}
        {chartData.yAxisValues.map((item, index) => (
          <React.Fragment key={index}>
            {/* Grid line */}
            <Line
              x1={chartData.paddingLeft}
              y1={item.y}
              x2={chartData.chartWidth - chartData.paddingHorizontal}
              y2={item.y}
              stroke="#333"
              strokeWidth="0.5"
              strokeDasharray="2,2"
            />
            {/* Y-axis label */}
            <SvgText
              x={chartData.paddingLeft - 10}
              y={item.y + 4}
              textAnchor="end"
              fontSize="11"
              fill="#6b6b6b">
              {item.value}
            </SvgText>
          </React.Fragment>
        ))}

        {/* Fill under the curve */}
        <Path d={chartData.fillPath} fill="url(#fillGradient)" />

        {/* Line chart - only show line if more than one point */}
        {labels.length > 1 && (
          <Path d={chartData.linePath} stroke={strokeColor} strokeWidth={3} fill="none" />
        )}

        {/* X-axis labels - show all labels */}
        {labels.map((label, i) => (
          <SvgText
            key={i}
            x={chartData.points[i].x}
            y={chartData.chartHeight - 10}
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
            y1={chartData.paddingTop}
            x2={selectedPoint.x}
            y2={chartData.chartHeight - chartData.paddingBottom}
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

      {/* Transparent overlay for touch detection */}
      <View
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
        }}
        {...panResponder.panHandlers}
      />
    </View>
  );

  return (
    <View className="my-4 -ml-2">
      {chartData.shouldScroll ? (
        <ScrollView
          ref={scrollViewRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingRight: 20 }}
          style={{ width: screenWidth - 48 }}>
          <ChartContent />
        </ScrollView>
      ) : (
        <ChartContent />
      )}
    </View>
  );
};

export default InteractiveLineChart;
