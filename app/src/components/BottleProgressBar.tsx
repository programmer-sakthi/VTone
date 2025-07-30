import React from 'react';
import { View, Dimensions } from 'react-native';
import Svg, { Path, Rect, ClipPath, Defs, LinearGradient, Stop } from 'react-native-svg';

const BottleProgressBar = ({ progress }: { progress: number }) => {
  const clampedProgress = Math.min(Math.max(progress, 0), 100);
  const screenWidth = Dimensions.get('window').width;
  const bottleWidth = screenWidth * 0.25;
  const bottleHeight = bottleWidth * 1.8; // Reduced from 2 to 1.8

  const fillHeight = (clampedProgress / 100) * bottleHeight;

  return (
    <View className="items-center justify-center">
      <Svg width={bottleWidth} height={bottleHeight} viewBox="0 0 100 200">
        <Defs>
          <ClipPath id="bottleClip">
            <Path
              d="M50 0
                 C65 0, 65 10, 65 20
                 L65 60
                 C80 90, 80 160, 80 170
                 Q80 190, 60 190
                 L40 190
                 Q20 190, 20 170
                 C20 160, 20 90, 35 60
                 L35 20
                 C35 10, 35 0, 50 0
                 Z"
            />
          </ClipPath>

          <LinearGradient id="waterGradient" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor="#5DADE2" stopOpacity="0.9" />
            <Stop offset="100%" stopColor="#2E86C1" stopOpacity="1" />
          </LinearGradient>
        </Defs>

        <Rect
          x="0"
          y={200 - fillHeight}
          width="100"
          height={fillHeight}
          fill="url(#waterGradient)"
          clipPath="url(#bottleClip)"
        />

        <Path
          d="M50 0
             C65 0, 65 10, 65 20
             L65 60
             C80 90, 80 160, 80 170
             Q80 190, 60 190
             L40 190
             Q20 190, 20 170
             C20 160, 20 90, 35 60
             L35 20
             C35 10, 35 0, 50 0
             Z"
          fill="none"
          stroke="#ffffff"
          strokeWidth={2}
        />
      </Svg>
    </View>
  );
};


export default BottleProgressBar;
