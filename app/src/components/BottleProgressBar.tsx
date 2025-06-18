import React from 'react';
import { View } from 'react-native';
import Svg, { Path, Rect, ClipPath, Defs } from 'react-native-svg';

const BottleProgressBar = ({ progress }: { progress: number }) => {
  const clampedProgress = Math.min(Math.max(progress, 0), 100);

  const bottleHeight = 200;
  const fillHeight = (clampedProgress / 100) * bottleHeight;

  return (
    <View className="items-center justify-center">
      <Svg width={100} height={100} viewBox="0 0 100 200">
        <Defs>
          {/* Clip path for the bottle shape */}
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
        </Defs>

        {/* Fill rectangle inside the bottle */}
        <Rect
          x="0"
          y={200 - fillHeight}
          width="100"
          height={fillHeight}
          fill="#73A6EE"
          clipPath="url(#bottleClip)"
        />

        {/* Outline of the bottle */}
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
