import { AntDesign } from '@expo/vector-icons';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { WaterGlassIcon } from './WaterGlassIcon';

interface GlassControlsProps {
  glassCount: number;
  totalGlasses: number;
  fillPercentage: number;
  onDecrease: () => void;
  onIncrease: () => void;
}

export const GlassControls = ({
  glassCount,
  totalGlasses,
  fillPercentage,
  onDecrease,
  onIncrease,
}: GlassControlsProps) => (
  <View style={styles.controlsContainer}>
    <TouchableOpacity
      style={[styles.circleButton, glassCount === 0 ? styles.disabledButton : styles.activeButton]}
      onPress={onDecrease}
      disabled={glassCount === 0}>
      <AntDesign name="minus" size={24} color={glassCount === 0 ? '#ccc' : '#fff'} />
    </TouchableOpacity>

    <View style={styles.glassCircle}>
      <View style={[styles.circleFill, { height: `${fillPercentage}%` }]} />
      <View style={styles.glassIconContainer}>
        <WaterGlassIcon />
      </View>
    </View>

    <TouchableOpacity
      style={[
        styles.circleButton,
        glassCount === totalGlasses ? styles.disabledButton : styles.activeButton,
      ]}
      onPress={onIncrease}
      disabled={glassCount === totalGlasses}>
      <AntDesign name="plus" size={24} color={glassCount === totalGlasses ? '#ccc' : '#fff'} />
    </TouchableOpacity>
  </View>
);

const styles = StyleSheet.create({
  controlsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  circleButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeButton: {
    backgroundColor: '#0099ff',
  },
  disabledButton: {
    backgroundColor: '#eee',
  },
  glassCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#e6f7ff',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  circleFill: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#0099ff',
  },
  glassIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#f2f2f2',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
});
