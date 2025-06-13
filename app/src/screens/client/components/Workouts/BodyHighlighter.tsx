import { StyleSheet, View } from 'react-native';
import Body from 'react-native-body-highlighter';

const BodyHighlighter = ({ scale = 1, border = '#dfdfdf' }) => {
  return (
    <View
      className="flex-row items-center justify-center p-4"
      style={{ backgroundColor: '#111214' }}>
      {/* front body */}
      <View style={styles.container}>
        <Body
          data={[
            { slug: 'chest', intensity: 1 },
            { slug: 'biceps', intensity: 2 },
          ]}
          gender="male"
          side="front"
          colors={['#ff5757', '#ffadad']} // chest: red, biceps: light red
          scale={scale}
          border={border}
        />
      </View>

      {/* back body */}
      <View style={styles.container}>
        <Body
          data={[
            { slug: 'chest', intensity: 1 },
            { slug: 'biceps', intensity: 0.5 },
          ]}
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
