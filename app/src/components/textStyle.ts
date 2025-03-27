import { TextStyle } from 'react-native';

const textStyle = (size: number, weight: TextStyle['fontWeight'], color: string): TextStyle => ({
  fontSize: size,
  fontWeight: weight,
  color: color,
});

export default textStyle;
