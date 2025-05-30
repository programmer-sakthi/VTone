import { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';

const DumbbellToCircleLoader = ({
  size = 120,
  primaryColor = '#FF6B35',
  secondaryColor = '#333',
}) => {
  const [animationPhase, setAnimationPhase] = useState('line');
  const [showCircle, setShowCircle] = useState(false);

  const lineWidthAnim = useRef(new Animated.Value(0)).current;
  const leftWeightScaleAnim = useRef(new Animated.Value(0)).current;
  const rightWeightScaleAnim = useRef(new Animated.Value(0)).current;
  const dumbbellOpacityAnim = useRef(new Animated.Value(1)).current;
  const circleRotationAnim = useRef(new Animated.Value(0)).current;
  const innerCircleRotationAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const runAnimation = () => {
      // Reset all animations
      lineWidthAnim.setValue(0);
      leftWeightScaleAnim.setValue(0);
      rightWeightScaleAnim.setValue(0);
      dumbbellOpacityAnim.setValue(1);
      circleRotationAnim.setValue(0);
      innerCircleRotationAnim.setValue(0);
      setShowCircle(false);
      setAnimationPhase('line');

      // Phase 1: Line appears (800ms)
      Animated.timing(lineWidthAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: false,
      }).start(() => {
        setAnimationPhase('weights');

        // Phase 2: Left weight appears (400ms)
        Animated.timing(leftWeightScaleAnim, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }).start(() => {
          // Phase 3: Right weight appears (400ms)
          Animated.timing(rightWeightScaleAnim, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true,
          }).start(() => {
            setAnimationPhase('dumbbell');

            // Phase 4: Hold dumbbell (1000ms)
            setTimeout(() => {
              setAnimationPhase('circle');

              // Phase 5: Fade to circle loader (500ms)
              Animated.timing(dumbbellOpacityAnim, {
                toValue: 0,
                duration: 500,
                useNativeDriver: true,
              }).start(() => {
                setShowCircle(true);

                // Phase 6: Circle loader rotation
                const outerRotation = Animated.loop(
                  Animated.timing(circleRotationAnim, {
                    toValue: 1,
                    duration: 1000,
                    useNativeDriver: true,
                  })
                );

                const innerRotation = Animated.loop(
                  Animated.timing(innerCircleRotationAnim, {
                    toValue: 1,
                    duration: 1500,
                    useNativeDriver: true,
                  })
                );

                outerRotation.start();
                innerRotation.start();

                // Stop after 2 seconds for cycle
                setTimeout(() => {
                  outerRotation.stop();
                  innerRotation.stop();
                }, 2000);
              });
            }, 1000);
          });
        });
      });
    };

    runAnimation();
    const interval = setInterval(runAnimation, 5000);

    return () => clearInterval(interval);
  }, []);

  const lineWidth = lineWidthAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, size * 0.5],
  });

  const circleRotation = circleRotationAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const innerCircleRotation = innerCircleRotationAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '-360deg'],
  });

  const getStatusText = () => {
    switch (animationPhase) {
      case 'line':
        return 'Building...';
      case 'weights':
        return 'Adding Weight...';
      case 'dumbbell':
        return 'Ready to Lift!';
      case 'circle':
        return 'Loading...';
      default:
        return 'Loading...';
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.loaderContainer}>
        {/* Dumbbell Construction */}
        {!showCircle && (
          <Animated.View style={[styles.dumbbellContainer, { opacity: dumbbellOpacityAnim }]}>
            {/* Left Weight */}
            <Animated.View
              style={[
                styles.weight,
                styles.leftWeight,
                {
                  backgroundColor: primaryColor,
                  width: size * 0.25,
                  height: size * 0.4,
                  transform: [{ scale: leftWeightScaleAnim }],
                },
              ]}
            />

            {/* Bar */}
            <Animated.View
              style={[
                styles.bar,
                {
                  backgroundColor: secondaryColor,
                  width: lineWidth,
                  height: size * 0.08,
                },
              ]}
            />

            {/* Right Weight */}
            <Animated.View
              style={[
                styles.weight,
                styles.rightWeight,
                {
                  backgroundColor: primaryColor,
                  width: size * 0.25,
                  height: size * 0.4,
                  transform: [{ scale: rightWeightScaleAnim }],
                },
              ]}
            />
          </Animated.View>
        )}

        {/* Circle Loader */}
        {showCircle && (
          <View style={styles.circleContainer}>
            {/* Outer circle */}
            <Animated.View
              style={[
                styles.outerCircle,
                {
                  width: size * 0.8,
                  height: size * 0.8,
                  borderColor: primaryColor + '30',
                  borderTopColor: primaryColor,
                  transform: [{ rotate: circleRotation }],
                },
              ]}
            />
            {/* Inner circle */}
            <Animated.View
              style={[
                styles.innerCircle,
                {
                  width: size * 0.6,
                  height: size * 0.6,
                  borderColor: secondaryColor + '20',
                  borderTopColor: secondaryColor,
                  transform: [{ rotate: innerCircleRotation }],
                },
              ]}
            />
          </View>
        )}
      </View>

      <View style={styles.textContainer}>
        <Text style={[styles.statusText, { color: primaryColor }]}>{getStatusText()}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
    height: 250,
  },
  loaderContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
    height: 120,
  },
  dumbbellContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  weight: {
    borderRadius: 8,
  },
  leftWeight: {
    marginRight: 5,
  },
  rightWeight: {
    marginLeft: 5,
  },
  bar: {
    borderRadius: 4,
  },
  circleContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  outerCircle: {
    borderWidth: 4,
    borderRadius: 1000,
  },
  innerCircle: {
    position: 'absolute',
    borderWidth: 2,
    borderRadius: 1000,
  },
  textContainer: {
    alignItems: 'center',
  },
  statusText: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

export default DumbbellToCircleLoader;
