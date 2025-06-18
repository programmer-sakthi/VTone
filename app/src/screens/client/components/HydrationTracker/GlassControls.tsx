import { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { AntDesign } from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';
import { WaterGlassIcon } from './WaterGlassIcon';

interface GlassControlsProps {
  glassCount: number;
  totalGlasses: number;
  fillPercentage: number;
  glassSize?: number;
  onDecrease: () => void;
  onIncrease: () => void;
}

export const GlassControls = ({
  glassCount,
  totalGlasses,
  fillPercentage,
  glassSize = 250,
  onDecrease,
  onIncrease,
}: GlassControlsProps) => {
  return (
    <View className="h-[80%] w-full items-center justify-between overflow-hidden rounded-[60px] bg-[#eaf6ff] pb-8 pt-12">
      <View className="z-10 items-center">
        <Text className="text-[48px] font-semibold text-[#0077e6]">{glassCount * glassSize}</Text>
        <Text className="-mt-2 text-[#0077e6]">ml</Text>
      </View>

      <View className="absolute bottom-0 h-[60%] w-full">
        <View className="absolute bottom-0 h-1/2 w-full bg-[#0099ff]" />
        <Svg
          height="200"
          width="100%"
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
          className="absolute top-0">
          {/* Back wave (lighter, more transparent, wavy) */}
          <Path
            fill="#0099ff"
            fillOpacity="0.4"
            d="M0,192 C180,160 360,240 540,192 C720,144 900,224 1080,192 C1260,160 1440,240 1440,240 L1440,320 L0,320 Z"
          />
          {/* Front wave (darker, more visible, wavy and offset) */}
          <Path
            fill="#0099ff"
            d="M0,224 C200,272 400,176 600,224 C800,272 1000,176 1200,224 C1400,272 1440,208 1440,208 L1440,320 L0,320 Z"
          />
        </Svg>
      </View>

      <View className="z-10 flex-row items-center gap-8">
        <TouchableOpacity
          onPress={onDecrease}
          disabled={glassCount === 0}
          className={`h-12 w-12 items-center justify-center rounded-full border border-gray-500 ${
            glassCount === 0 ? 'bg-gray-200' : 'bg-[#0099ff]'
          }`}>
          <AntDesign name="minus" size={24} color={glassCount === 0 ? '#ccc' : '#fff'} />
        </TouchableOpacity>

        <View className="relative h-[120px] w-[120px] items-center justify-center overflow-hidden rounded-full border border-[#000dce] bg-[#e6f7ff]">
          <View
            className="absolute bottom-0 left-0 right-0 bg-[#0099ff]"
            style={{ height: `${fillPercentage}%` }}
          />
          <View className="z-10 h-[60px] w-[60px] items-center justify-center rounded-full bg-[#f2f2f2]">
            <WaterGlassIcon />
          </View>
        </View>

        <TouchableOpacity
          onPress={onIncrease}
          disabled={glassCount === totalGlasses}
          className={`h-12 w-12 items-center justify-center rounded-full border border-gray-500 ${
            glassCount === totalGlasses ? 'bg-gray-200' : 'bg-[#0099ff]'
          }`}>
          <AntDesign name="plus" size={24} color={glassCount === totalGlasses ? '#ccc' : '#fff'} />
        </TouchableOpacity>
      </View>

      <Text className="absolute bottom-0 text-xl font-bold">1 Glass ({glassSize} ml)</Text>
    </View>
  );
};
