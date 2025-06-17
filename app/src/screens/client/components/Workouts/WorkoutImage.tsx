import { Image, StyleSheet, View } from 'react-native';

interface WorkoutImageProps {
  imageUrl: string;
  fallbackImage: any;
}

const WorkoutImage = ({ imageUrl, fallbackImage }: WorkoutImageProps) => {
  return (
    <View style={styles.imageContainer}>
      <Image
        source={imageUrl ? { uri: imageUrl } : fallbackImage}
        style={styles.image}
        resizeMode="contain"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  imageContainer: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  image: {
    width: '100%',
    height: '100%',
  },
});

export default WorkoutImage;
