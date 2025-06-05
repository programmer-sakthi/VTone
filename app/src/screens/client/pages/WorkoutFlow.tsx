import { ResizeMode, Video } from 'expo-av';
import { useContext, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Dimensions,
  GestureResponderEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { handleAddWorkoutProgress } from '~/api/client/addWorkoutProgress';
import { fetchWorkoutPanDetails } from '~/api/client/fetchWorkoutPlan';
import { UserContext } from '~/context/ClientContext';
import LogWorkoutPopup from '../components/LogWorkoutPopup';
import WorkoutDetails from '../components/WorkoutDetails';
import WorkoutCompletionOverlay from '../components/Workouts/WorkoutCompletionOverlay';
import WorkoutFlowControls from '../components/Workouts/WorkoutFlowControls';
import WorkoutSwipeHint from '../components/Workouts/WorkoutSwipeHint';

const SCREEN_HEIGHT = Dimensions.get('window').height;
const HALF_SCREEN = SCREEN_HEIGHT / 2;

const getToday = () => {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
};

interface WorkoutUnit {
  [key: string]: number;
}

interface Workout {
  workoutId: string;
  workoutName: string;
  description: string;
  targetMuscles: string[];
  workoutPicture: string;
  workoutVideo: string;
  exerciseType: 'reps' | 'repsAndWeight' | 'time';
  units: string[];
  assignedUnits: WorkoutUnit;
}

interface WorkoutPlan {
  id: string;
  name: string;
  workouts: Workout[];
  startDate: string;
  endDate: string;
}

const WorkoutFlow = ({ route, navigation }: any) => {
  const { workoutPlanId } = route.params;
  const { user } = useContext(UserContext);
  const [workoutPlan, setWorkoutPlan] = useState<WorkoutPlan | null>(null);
  const [currentWorkoutIndex, setCurrentWorkoutIndex] = useState(0);
  const [currentSetIndex, setCurrentSetIndex] = useState(0);
  const [showWorkoutDetails, setShowWorkoutDetails] = useState(false);
  const translateY = useRef(new Animated.Value(HALF_SCREEN)).current;
  const touchStartY = useRef(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [todayWorkout, setTodayWorkout] = useState<any>(null);
  const [workoutProgress, setWorkoutProgress] = useState<{ [key: string]: WorkoutUnit }>({});
  const [loading, setLoading] = useState(true);
  const [isRunning, setIsRunning] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [isVideoLoading, setIsVideoLoading] = useState(false);
  const videoRef = useRef<Video>(null);

  useEffect(() => {
    const fetchWorkoutData = async () => {
      setLoading(true);
      if (user?.workoutPlanIdList) {
        const today = getToday();
        const todayEntry = user.workoutPlanIdList.find((entry: any) => entry.date === today);
        setTodayWorkout(todayEntry || null);

        if (todayEntry?.workoutPlanId) {
          const details = await fetchWorkoutPanDetails(todayEntry.workoutPlanId);
          setWorkoutPlan(details);
        }
      }
      setLoading(false);
    };

    fetchWorkoutData();
  }, [user]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRunning) {
      interval = setInterval(() => setSeconds((prev) => prev + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning]);

  useEffect(() => {
    if (workoutPlan?.workouts?.[currentWorkoutIndex]) {
      setSeconds(0);
      setIsVideoPlaying(false);
      setIsRunning(false);
    }
  }, [currentWorkoutIndex, currentSetIndex, workoutPlan]);

  if (loading || !workoutPlan) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Loading workout plan...</Text>
      </View>
    );
  }

  const currentWorkout = workoutPlan.workouts[currentWorkoutIndex];
  const setReps =
    todayWorkout.exercises?.find((e: any) => e.workoutName === currentWorkout.workoutName)?.sets?.[
      currentSetIndex
    ]?.reps || '0';
  const workoutImage = currentWorkout.workoutPicture || '';
  const workoutVideo = currentWorkout.workoutVideo || '';

  const formatTime = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handleTouchStart = (e: GestureResponderEvent) => {
    touchStartY.current = e.nativeEvent.pageY;
  };

  const handleTouchEnd = (e: GestureResponderEvent) => {
    const deltaY = e.nativeEvent.pageY - touchStartY.current;
    if (deltaY < -80) {
      showDetails();
    }
  };

  const handleLogAndAdvance = async (data: { weight: string; reps: string }) => {
    if (isVideoPlaying && videoRef.current) {
      await videoRef.current.pauseAsync();
    }

    const currentWorkout = workoutPlan.workouts[currentWorkoutIndex];
    const units: { [key: string]: number } = {};

    // Handle different exercise types
    switch (currentWorkout.exerciseType) {
      case 'reps':
        units.reps = Number(data.reps);
        break;
      case 'repsAndWeight':
        units.reps = Number(data.reps);
        units.weight = Number(data.weight);
        break;
      case 'time':
        units.time = Number(data.reps); // Using reps field for time in minutes
        break;
      default:
        // Fallback to old logic
        units.reps = Number(data.reps);
        if (data.weight) {
          units.weight = Number(data.weight);
        }
    }

    await handleAddWorkoutProgress({
      workoutPlanId,
      workoutId: currentWorkout.workoutId,
      units,
    });

    setIsModalVisible(false);
    nextSetOrWorkout();
  };

  const showDetails = () => {
    setShowWorkoutDetails(true);
    Animated.timing(translateY, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };

  const hideDetails = () => {
    Animated.timing(translateY, {
      toValue: HALF_SCREEN,
      duration: 300,
      useNativeDriver: true,
    }).start(() => setShowWorkoutDetails(false));
  };

  const toggleTimer = async () => {
    const newRunningState = !isRunning;
    setIsRunning(newRunningState);

    // Only try to play video if it's a valid video URL
    if (workoutVideo && workoutVideo.trim() !== '' && isValidVideoUrl(workoutVideo)) {
      await toggleVideo(newRunningState);
    }
  };

  const prevSetOrWorkout = async () => {
    // Stop timer and video
    setIsRunning(false);
    if (isVideoPlaying && videoRef.current) {
      await videoRef.current.pauseAsync();
      setIsVideoPlaying(false);
    }

    if (currentSetIndex > 0) {
      setCurrentSetIndex(currentSetIndex - 1);
    } else {
      const prevWorkout =
        (currentWorkoutIndex - 1 + workoutPlan.workouts.length) % workoutPlan.workouts.length;
      setCurrentWorkoutIndex(prevWorkout);
      const prevWorkoutSets =
        todayWorkout.exercises?.find(
          (e: any) => e.workoutName === workoutPlan.workouts[prevWorkout].workoutName
        )?.sets || [];
      setCurrentSetIndex(prevWorkoutSets.length - 1);
    }
    setSeconds(0);
  };

  const nextSetOrWorkout = async () => {
    const currentWorkoutSets =
      todayWorkout.exercises?.find((e: any) => e.workoutName === currentWorkout.workoutName)
        ?.sets || [];
    const isLastSet = currentSetIndex === currentWorkoutSets.length - 1;
    const isLastWorkout = currentWorkoutIndex === workoutPlan.workouts.length - 1;

    // Stop timer and video
    setIsRunning(false);
    if (isVideoPlaying && videoRef.current) {
      await videoRef.current.pauseAsync();
      setIsVideoPlaying(false);
    }

    if (isLastSet && isLastWorkout) {
      setIsCompleted(true);
    } else if (isLastSet) {
      const nextWorkout = currentWorkoutIndex + 1;
      setCurrentWorkoutIndex(nextWorkout);
      setCurrentSetIndex(0);
      setSeconds(0);
    } else {
      setCurrentSetIndex(currentSetIndex + 1);
    }
  };

  const toggleVideo = async (shouldPlay?: boolean) => {
    if (!workoutVideo || workoutVideo.trim() === '') {
      return;
    }

    try {
      setIsVideoLoading(true);
      const playVideo = shouldPlay !== undefined ? shouldPlay : !isVideoPlaying;

      if (isYouTubeUrl(workoutVideo)) {
        // For YouTube videos, we just control opacity since WebView handles playback
        setIsVideoPlaying(playVideo);
      } else if (videoRef.current) {
        // For direct video files
        if (playVideo) {
          // Load the video first if not already loaded
          await videoRef.current.loadAsync(
            { uri: workoutVideo },
            {
              isLooping: true,
              shouldPlay: false,
            },
            false
          );
          await videoRef.current.setIsLoopingAsync(true);
          await videoRef.current.playAsync();
          setIsVideoPlaying(true);
        } else {
          await videoRef.current.pauseAsync();
          setIsVideoPlaying(false);
        }
      }
    } catch (error) {
      console.error('Error toggling video:', error);
      setIsVideoPlaying(false);
    } finally {
      setIsVideoLoading(false);
    }
  };

  const handleVideoLoad = () => {
    setIsVideoLoading(false);
  };

  const handleVideoError = (error: any) => {
    console.error('Video error:', error);
    console.log('Failed video URL:', workoutVideo);
    setIsVideoPlaying(false);
    setIsVideoLoading(false);
    // Optionally show a fallback message or disable video for this workout
  };

  const isValidVideoUrl = (url: string) => {
    if (!url || url.trim() === '') return false;

    // Check for common video formats
    const videoExtensions = ['.mp4', '.mov', '.avi', '.mkv', '.webm', '.m4v'];
    const hasValidExtension = videoExtensions.some((ext) => url.toLowerCase().includes(ext));

    // Check for common video hosting platforms
    const videoHosts = ['youtube.com', 'vimeo.com', 'amazonaws.com', 'googleapis.com'];
    const hasValidHost = videoHosts.some((host) => url.toLowerCase().includes(host));

    // Basic URL validation
    const urlPattern = /^https?:\/\/.+/;

    return urlPattern.test(url) && (hasValidExtension || hasValidHost);
  };

  const isYouTubeUrl = (url: string) => {
    return url.includes('youtube.com') || url.includes('youtu.be');
  };

  const getYouTubeEmbedUrl = (url: string) => {
    let videoId = '';

    if (url.includes('youtube.com/watch?v=')) {
      videoId = url.split('v=')[1]?.split('&')[0];
    } else if (url.includes('youtu.be/')) {
      videoId = url.split('youtu.be/')[1]?.split('?')[0];
    } else if (url.includes('youtube.com/embed/')) {
      videoId = url.split('embed/')[1]?.split('?')[0];
    }

    if (videoId) {
      return `https://www.youtube.com/embed/${videoId}?autoplay=1&loop=1&playlist=${videoId}&controls=0&showinfo=0&rel=0&modestbranding=1`;
    }

    return url;
  };

  const handleUnitChange = (workoutId: string, unit: string, value: string) => {
    setWorkoutProgress((prev) => ({
      ...prev,
      [workoutId]: {
        ...prev[workoutId],
        [unit]: parseFloat(value) || 0,
      },
    }));
  };

  const handleNext = async () => {
    if (!workoutPlan) return;

    const currentWorkout = workoutPlan.workouts[currentWorkoutIndex];
    const progress = workoutProgress[currentWorkout.workoutId];

    // Validate that all required units are provided
    const missingUnits = currentWorkout.units.filter((unit) => !progress || !(unit in progress));

    if (missingUnits.length > 0) {
      Alert.alert('Error', `Please fill in all required units: ${missingUnits.join(', ')}`);
      return;
    }

    try {
      const result = await handleAddWorkoutProgress({
        workoutPlanId,
        workoutId: currentWorkout.workoutId,
        units: progress,
      });

      if (result.success) {
        if (currentWorkoutIndex < workoutPlan.workouts.length - 1) {
          setCurrentWorkoutIndex((prev) => prev + 1);
        } else {
          Alert.alert('Success', 'Workout plan completed!', [
            {
              text: 'OK',
              onPress: () => navigation.goBack(),
            },
          ]);
        }
      } else {
        Alert.alert('Error', result.message);
      }
    } catch (error: any) {
      Alert.alert('Error', error.message);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <Text style={styles.title}>{currentWorkout.workoutName}</Text>
        <Text style={styles.description}>{currentWorkout.description}</Text>

        <View style={styles.videoContainer}>
          <Video
            source={{ uri: currentWorkout.workoutVideo }}
            style={styles.video}
            useNativeControls
            resizeMode={ResizeMode.CONTAIN}
          />
        </View>

        <View style={styles.unitsContainer}>
          <Text style={styles.sectionTitle}>Enter Your Progress</Text>
          {currentWorkout.exerciseType === 'reps' && (
            <View style={styles.unitInputContainer}>
              <Text style={styles.unitLabel}>Reps</Text>
              <TextInput
                style={styles.unitInput}
                placeholder="Enter reps"
                keyboardType="numeric"
                value={workoutProgress[currentWorkout.workoutId]?.reps?.toString() || ''}
                onChangeText={(value) => handleUnitChange(currentWorkout.workoutId, 'reps', value)}
              />
            </View>
          )}

          {currentWorkout.exerciseType === 'repsAndWeight' && (
            <>
              <View style={styles.unitInputContainer}>
                <Text style={styles.unitLabel}>Reps</Text>
                <TextInput
                  style={styles.unitInput}
                  placeholder="Enter reps"
                  keyboardType="numeric"
                  value={workoutProgress[currentWorkout.workoutId]?.reps?.toString() || ''}
                  onChangeText={(value) =>
                    handleUnitChange(currentWorkout.workoutId, 'reps', value)
                  }
                />
              </View>
              <View style={styles.unitInputContainer}>
                <Text style={styles.unitLabel}>Weight (kg)</Text>
                <TextInput
                  style={styles.unitInput}
                  placeholder="Enter weight"
                  keyboardType="numeric"
                  value={workoutProgress[currentWorkout.workoutId]?.weight?.toString() || ''}
                  onChangeText={(value) =>
                    handleUnitChange(currentWorkout.workoutId, 'weight', value)
                  }
                />
              </View>
            </>
          )}

          {currentWorkout.exerciseType === 'time' && (
            <View style={styles.unitInputContainer}>
              <Text style={styles.unitLabel}>Time (minutes)</Text>
              <TextInput
                style={styles.unitInput}
                placeholder="Enter time"
                keyboardType="numeric"
                value={workoutProgress[currentWorkout.workoutId]?.time?.toString() || ''}
                onChangeText={(value) => handleUnitChange(currentWorkout.workoutId, 'time', value)}
              />
            </View>
          )}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Text style={styles.progressText}>
          Workout {currentWorkoutIndex + 1} of {workoutPlan.workouts.length}
        </Text>
        <Pressable style={[styles.button, styles.nextButton]} onPress={handleNext}>
          <Text style={styles.buttonText}>
            {currentWorkoutIndex < workoutPlan.workouts.length - 1
              ? 'Next Workout'
              : 'Complete Plan'}
          </Text>
        </Pressable>
      </View>

      <WorkoutFlowControls
        isRunning={isRunning}
        onPlayPause={toggleTimer}
        onPrevious={prevSetOrWorkout}
        onNext={async () => {
          if (isRunning) {
            setIsRunning(false);
          }
          if (isVideoPlaying && videoRef.current) {
            await videoRef.current.pauseAsync();
            setIsVideoPlaying(false);
          }
          setIsModalVisible(true);
        }}
      />

      <WorkoutSwipeHint />

      <LogWorkoutPopup
        visible={isModalVisible}
        onClose={() => setIsModalVisible(false)}
        onLog={handleLogAndAdvance}
        exerciseType={currentWorkout.exerciseType}
        assignedUnits={currentWorkout.assignedUnits}
      />

      {showWorkoutDetails && (
        <Animated.View
          style={[
            styles.detailsContainer,
            {
              transform: [{ translateY }],
            },
          ]}>
          <WorkoutDetails
            translateY={translateY}
            hideModelPanel={hideDetails}
            workoutData={currentWorkout}
          />
        </Animated.View>
      )}

      {isCompleted && (
        <WorkoutCompletionOverlay onContinue={() => navigation.navigate('ClientHome')} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  scrollView: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 10,
  },
  description: {
    fontSize: 16,
    color: '#ccc',
    marginBottom: 20,
  },
  videoContainer: {
    width: '100%',
    height: 200,
    marginBottom: 20,
    backgroundColor: '#1a1a1a',
    borderRadius: 10,
    overflow: 'hidden',
  },
  video: {
    width: '100%',
    height: '100%',
  },
  unitsContainer: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 15,
  },
  unitInputContainer: {
    marginBottom: 15,
  },
  unitLabel: {
    fontSize: 16,
    color: '#fff',
    marginBottom: 5,
  },
  unitInput: {
    backgroundColor: '#1a1a1a',
    borderWidth: 1,
    borderColor: '#333',
    borderRadius: 5,
    padding: 10,
    color: '#fff',
  },
  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#333',
  },
  progressText: {
    color: '#fff',
    textAlign: 'center',
    marginBottom: 10,
  },
  button: {
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  nextButton: {
    backgroundColor: '#007AFF',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loadingText: {
    color: '#fff',
    textAlign: 'center',
    marginTop: 20,
  },
  detailsContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#111214',
    zIndex: 10,
  },
});

export default WorkoutFlow;
