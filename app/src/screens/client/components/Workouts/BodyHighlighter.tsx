import { StyleSheet, View } from 'react-native';
import Body, { Slug } from 'react-native-body-highlighter';

interface BodyHighlighterProps {
  scale?: number;
  border?: string;
  primaryMuscle?: string;
  secondaryMuscle?: string;
}

const BodyHighlighter = ({
  scale = 1,
  border = '#dfdfdf',
  primaryMuscle,
  secondaryMuscle,
}: BodyHighlighterProps) => {
  if (!primaryMuscle && !secondaryMuscle) {
    return null;
  }

  const data = [];
  if (primaryMuscle) {
    data.push({ slug: primaryMuscle.toLowerCase() as Slug, intensity: 1 });
  }
  if (secondaryMuscle) {
    data.push({ slug: secondaryMuscle.toLowerCase() as Slug, intensity: 2 });
  }

  return (
    <View
      className="flex-row items-center justify-center p-4"
      style={{ backgroundColor: '#111214' }}>
      {/* front body */}
      <View style={styles.container}>
        <Body
          data={data}
          gender="male"
          side="front"
          colors={['#ff5757', '#ffadad']} // primary: red, secondary: light red
          scale={scale}
          border={border}
        />
      </View>

      {/* back body */}
      <View style={styles.container}>
        <Body
          data={data}
          gender="male"
          side="back"
          colors={['#ff5757', '#24262B']}
          scale={scale}
          border={border}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#111214',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
  },
});

export default BodyHighlighter;
