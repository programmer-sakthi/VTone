import { TextStyle } from 'react-native';

const textStyle = (
  size: number,
  p0: string,
  whiteShade: string,
  p1: { marginTop: number },
  weight: TextStyle['fontWeight'],
  color: string
): TextStyle => ({
  fontSize: size,
  fontWeight: weight,
  color: color,
});

export default textStyle;
