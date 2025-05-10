import { Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

interface Macro {
  carbs: number;
  fat: number;
  protein: number;
}

interface DietMacroProgressProps {
  macros: Macro;
  goals: Macro;
}

const DietMacroProgress: React.FC<DietMacroProgressProps> = ({ macros, goals }) => {
  const macroData = [
    { label: 'CARBS', value: macros.carbs, goal: goals.carbs, color: '#22c55e' },
    { label: 'PROTEIN', value: macros.protein, goal: goals.protein, color: '#a855f7' },
    { label: 'FAT', value: macros.fat, goal: goals.fat, color: '#eab308' },
  ];

  const CIRCLE_RADIUS = 40;
  const CIRCLE_STROKE = 12;
  const CIRCLE_CIRCUMFERENCE = 2 * Math.PI * CIRCLE_RADIUS;

  return (
    <View className="mt-2 flex-row justify-between gap-4">
      {macroData.map((macro) => {
        const progress = macro.value >= macro.goal ? 1 : macro.value / macro.goal;
        const strokeDash = progress * CIRCLE_CIRCUMFERENCE;

        return (
          <View key={macro.label} className="flex-1 items-center rounded-2xl bg-gray-80 py-10">
            <Svg height="60" width="60" viewBox="0 0 100 100">
              <Circle
                cx="50"
                cy="50"
                r="40"
                stroke="#2e2e30"
                strokeWidth={CIRCLE_STROKE}
                fill="none"
              />
              <Circle
                cx="50"
                cy="50"
                r="40"
                stroke={macro.color}
                strokeWidth={CIRCLE_STROKE}
                strokeDasharray={`${strokeDash}, ${CIRCLE_CIRCUMFERENCE}`}
                strokeLinecap="round"
                fill="none"
                rotation="-90"
                origin="50, 50"
              />
            </Svg>
            <Text className="mt-2 text-xs text-white">{macro.label}</Text>
            <Text className="text-xs text-gray-300">
              {macro.value.toFixed(1)}g / {macro.goal}g
            </Text>
          </View>
        );
      })}
    </View>
  );
};

export default DietMacroProgress;
