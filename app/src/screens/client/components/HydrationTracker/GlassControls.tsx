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
    <View className="w-full h-[80%] bg-[#eaf6ff] rounded-[60px] items-center justify-between pt-12 pb-8 overflow-hidden">

      <View className="items-center z-10">
        <Text className="text-[48px] text-[#0077e6] font-semibold">
          {glassCount * glassSize}
        </Text>
        <Text className="-mt-2 text-[#0077e6]">ml</Text>
      </View>

      <View className="absolute bottom-0 w-full h-[60%]">
        <View className="absolute bottom-0 w-full h-1/2 bg-[#0099ff]" />
        <Svg
          height="200"
          width="100%"
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
          className="absolute top-0"
        >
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

      <View className="flex-row items-center gap-8 z-10">
        <TouchableOpacity
          onPress={onDecrease}
          disabled={glassCount === 0}
          className={`w-12 h-12 rounded-full justify-center items-center border border-gray-500 ${
            glassCount === 0 ? 'bg-gray-200' : 'bg-[#0099ff]'
          }`}
        >
          <AntDesign name="minus" size={24} color={glassCount === 0 ? '#ccc' : '#fff'} />
        </TouchableOpacity>

        <View className="w-[120px] h-[120px] rounded-full bg-[#e6f7ff] justify-center items-center overflow-hidden relative border border-[#000dce]">
          <View
            className="absolute bottom-0 left-0 right-0 bg-[#0099ff]"
            style={{ height:  `${fillPercentage}%` }}
          />
          <View className="w-[60px] h-[60px] rounded-full bg-[#f2f2f2] justify-center items-center z-10">
            <WaterGlassIcon />
          </View>
        </View>

        <TouchableOpacity
          onPress={onIncrease}
          disabled={glassCount === totalGlasses}
          className={`w-12 h-12 rounded-full justify-center items-center border border-gray-500 ${
            glassCount === totalGlasses ? 'bg-gray-200' : 'bg-[#0099ff]'
          }`}
        >
          <AntDesign name="plus" size={24} color={glassCount === totalGlasses ? '#ccc' : '#fff'} />
        </TouchableOpacity>
      </View>

            <Text className='absolute bottom-0 font-bold text-xl' >1 Glass ({glassSize} ml)</Text>
    </View>
  );
};
