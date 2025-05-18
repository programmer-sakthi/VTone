import { StyleSheet, View } from 'react-native';

export const WaterGlassIcon = () => (
  <View style={styles.glassIcon}>
    <View style={styles.waterLevel} />
  </View>
);

const styles = StyleSheet.create({
  glassIcon: {
    width: 24,
    height: 30,
    borderWidth: 2,
    borderColor: '#0099ff',
    borderTopWidth: 0,
    borderRadius: 3,
    overflow: 'hidden',
  },
  waterLevel: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '60%',
    backgroundColor: '#0099ff',
  },
});
