import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Text,
  View,
  Dimensions,
  StyleSheet,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

const StartupScreen = () => {
  const logoScale = useRef(new Animated.Value(0)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const rotation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Logo + text animation
    Animated.sequence([
      Animated.timing(logoScale, {
        toValue: 1,
        duration: 1000,
        easing: Easing.out(Easing.exp),
        useNativeDriver: true,
      }),
      Animated.timing(textOpacity, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();

    // Rotate gradient background infinitely
    Animated.loop(
      Animated.timing(rotation, {
        toValue: 1,
        duration: 8000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  const rotateInterpolate = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={styles.container}>
      {/* Rotating gradient background */}
      <Animated.View
        style={[
          styles.rotatingGradientWrapper,
          {
            transform: [{ rotate: rotateInterpolate }],
          },
        ]}
      >
        <LinearGradient
          colors={['red', '#302025', 'red']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradientCircle}
        />
      </Animated.View>

      {/* Overlay logo + text */}
      <View style={styles.content}>
        <Animated.Image
          source={require('~/constants/images/logo.png')}
          style={[
            styles.logo,
            { transform: [{ scale: logoScale }] },
          ]}
        />
        <Animated.Text style={[styles.text, { opacity: textOpacity }]}>
          Elevate your fitness journey
        </Animated.Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000', // fallback background
    alignItems: 'center',
    justifyContent: 'center',
  },
  rotatingGradientWrapper: {
    position: 'absolute',
    width: width * 2, // oversize to cover all corners while rotating
    height: height * 2,
    borderRadius: Math.max(width, height),
    alignItems: 'center',
    justifyContent: 'center',
  },
  gradientCircle: {
    width: '200%',
    height: '200%',
    borderRadius: Math.max(width, height),
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 250,
    height: 250,
    resizeMode: 'contain',
    marginBottom: 20,
  },
  text: {
    fontSize: 20,
    color: 'white',
    textAlign: 'center',
    fontWeight: '600',
  },
});

export default StartupScreen;
