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
          <Path
            fill="#0099ff"
            d="M0,64L48,69.3C96,75,192,85,288,112C384,139,480,181,576,181.3C672,181,768,139,864,133.3C960,128,1056,160,1152,181.3C1248,203,1344,213,1392,218.7L1440,224L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"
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
            style={{ height: `${fillPercentage}%` }}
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
