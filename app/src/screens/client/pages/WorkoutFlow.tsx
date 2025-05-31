import { Ionicons } from '@expo/vector-icons';
import { useContext, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  GestureResponderEvent,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { addWorkoutProgress } from '~/api/client/addWorkoutProgress';
import MediaDisplay, { MediaDisplayHandle } from '~/components/MediaDisplay';
import { UserContext } from '~/context/ClientContext';
import LogWorkoutPopup from '../components/LogWorkoutPopup';
import WorkoutDetails from '../components/WorkoutDetails';

const SCREEN_HEIGHT = Dimensions.get('window').height;
const HALF_SCREEN = SCREEN_HEIGHT / 2;

const getToday = () => {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
};

const WorkoutFlow = ({ navigation }: any) => {
  const { user } = useContext(UserContext);
  const [currentWorkoutIndex, setCurrentWorkoutIndex] = useState(0);
  const [currentSetIndex, setCurrentSetIndex] = useState(0);
  const [showWorkoutDetails, setShowWorkoutDetails] = useState(false);
  const translateY = useRef(new Animated.Value(HALF_SCREEN)).current;
  const touchStartY = useRef(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [todayWorkout, setTodayWorkout] = useState<any>(null);
  const [seconds, setSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const mediaRef = useRef<MediaDisplayHandle>(null);

  useEffect(() => {
    if (user?.workoutPlanIdList) {
      const today = getToday();
      const todayEntry = user.workoutPlanIdList.find((entry: any) => entry.date === today);
      setTodayWorkout(todayEntry || null);
    }
  }, [user]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRunning) {
      interval = setInterval(() => setSeconds((prev) => prev + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning]);

  useEffect(() => {
    if (todayWorkout?.exercises?.[currentWorkoutIndex]) {
      setSeconds(0);
      setIsVideoPlaying(false);
    }
  }, [currentWorkoutIndex, currentSetIndex, todayWorkout]);

  if (!todayWorkout?.exercises?.length) {
    return (
      <View className="flex-1 items-center justify-center bg-[#111214]">
        <Text className="text-xl text-white">No workout plan available for today</Text>
      </View>
    );
  }

  const workout = todayWorkout.exercises[currentWorkoutIndex] || {};
  const setReps = workout.sets?.[currentSetIndex]?.reps || '0';
  const workoutImage = workout.workoutPicture || '';
  const workoutVideo = workout.workoutVideo || '';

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
    if (deltaY < -80) showDetails();
  };

  const handleLogAndAdvance = async (data: { weight: string; reps: string }) => {
    await mediaRef.current?.pause();
    const weightNum = Number(data.weight);
    const repsNum = Number(data.reps);

    await addWorkoutProgress({
      clientId: user?.id || '',
      workoutName: workout.workoutName,
      date: getToday(),
      setNumber: currentSetIndex + 1,
      weight: weightNum,
      reps: repsNum,
    });

    setIsModalVisible(false);
    nextSetOrWorkout();
  };

  const showDetails = () => {
    setShowWorkoutDetails(true);
    Animated.timing(translateY, { toValue: 0, duration: 300, useNativeDriver: true }).start();
  };

  const hideDetails = () => {
    Animated.timing(translateY, {
      toValue: HALF_SCREEN,
      duration: 300,
      useNativeDriver: true,
    }).start(() => setShowWorkoutDetails(false));
  };

  const toggleTimer = () => {
    setIsRunning((prev) => !prev);
    toggleVideo();
  };

  const prevSetOrWorkout = async () => {
    toggleTimer();
    await mediaRef.current?.pause();
    if (currentSetIndex > 0) {
      setCurrentSetIndex(currentSetIndex - 1);
    } else {
      const prevWorkout =
        (currentWorkoutIndex - 1 + todayWorkout.exercises.length) % todayWorkout.exercises.length;
      setCurrentWorkoutIndex(prevWorkout);
      setCurrentSetIndex(todayWorkout.exercises[prevWorkout].sets.length - 1);
      setSeconds(0);
    }
    setIsVideoPlaying(false);
  };

  const nextSetOrWorkout = async () => {
    const isLastSet = currentSetIndex === workout.sets.length - 1;
    const isLastWorkout = currentWorkoutIndex === todayWorkout.exercises.length - 1;

    if (isLastSet && isLastWorkout) {
      await mediaRef.current?.pause();
      setIsCompleted(true);
    } else if (isLastSet) {
      const nextWorkout = currentWorkoutIndex + 1;
      setCurrentWorkoutIndex(nextWorkout);
      setCurrentSetIndex(0);
      setSeconds(0);
      setIsVideoPlaying(false);
    } else {
      setCurrentSetIndex(currentSetIndex + 1);
      setIsVideoPlaying(false);
    }
  };

  const toggleVideo = async () => {
    if (isVideoPlaying) await mediaRef.current?.pause();
    else await mediaRef.current?.play();
    setIsVideoPlaying((v) => !v);
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
        <Ionicons name="chevron-back" size={24} color="white" />
      </TouchableOpacity>

      <View style={styles.content} onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
        <MediaDisplay
          ref={mediaRef}
          uri={workoutVideo || workoutImage}
          fallbackImage={workoutImage}
        />
        <View style={styles.overlay} />
        <View style={styles.infoPanel}>
          <Text style={styles.title}>{workout.workoutName}</Text>
          <Text style={styles.timer}>{formatTime(seconds)}</Text>
          <View style={styles.statsBox}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{currentSetIndex + 1}</Text>
              <Text style={styles.statLabel}>Set</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>5-10 min</Text>
              <Text style={styles.statLabel}>Rest</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{setReps}</Text>
              <Text style={styles.statLabel}>Reps</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.controls}>
        <TouchableOpacity style={styles.arrowBtn} onPress={prevSetOrWorkout}>
          <Ionicons name="chevron-back" size={24} color="white" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.playBtn} onPress={toggleTimer}>
          <Ionicons name={isRunning ? 'pause' : 'play'} size={30} color="white" />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.arrowBtn}
          onPress={async () => {
            if (isVideoPlaying) {
              toggleTimer();
            }
            await mediaRef.current?.pause();
            setIsModalVisible(true);
          }}>
          <Ionicons name="chevron-forward" size={24} color="white" />
        </TouchableOpacity>
      </View>

      <View style={styles.swipeHint}>
        <Text style={styles.hintText}>SWIPE UP TO VIEW DETAILS</Text>
        <Ionicons name="chevron-up" size={20} color="white" />
      </View>

      {isModalVisible && (
        <LogWorkoutPopup
          onClose={() => {
            setIsModalVisible(false);
            setIsVideoPlaying(false);
          }}
          onAdd={handleLogAndAdvance}
        />
      )}
      {showWorkoutDetails && (
        <WorkoutDetails
          translateY={translateY}
          hideModelPanel={hideDetails}
          workoutData={workout}
        />
      )}
      {isCompleted && (
        <View style={styles.congratsOverlay}>
          <View style={styles.congratsBox}>
            <Text style={styles.congratsTitle}>🎉 Congratulations!</Text>
            <Text style={styles.congratsMessage}>
              You've completed your entire workout session.
            </Text>
            <TouchableOpacity
              style={styles.congratsButton}
              onPress={() => {
                navigation.navigate('ClientHome');
              }}>
              <Text style={styles.congratsButtonText}>Continue</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#111214' },
  backBtn: {
    position: 'absolute',
    left: 20,
    top: 40,
    zIndex: 10,
    padding: 8,
    backgroundColor: 'rgba(100,100,100,0.6)',
    borderRadius: 10,
  },
  content: { flex: 1 },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.4)' },
  infoPanel: {
    position: 'absolute',
    top: '40%',
    height: '60%',
    width: '100%',
    backgroundColor: '#111214',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 16,
    paddingTop: 32,
  },
  title: { textAlign: 'center', fontSize: 28, fontWeight: 'bold', color: 'white' },
  timer: { textAlign: 'center', marginTop: 16, fontSize: 48, fontWeight: 'bold', color: 'white' },
  statsBox: {
    marginTop: 24,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#222',
    borderRadius: 16,
    padding: 16,
  },
  statItem: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 20, fontWeight: 'bold', color: 'white' },
  statLabel: { marginTop: 4, fontSize: 12, color: 'gray' },
  divider: { width: 1, height: '100%', backgroundColor: 'white' },
  controls: {
    position: 'absolute',
    bottom: 80,
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 32,
  },
  arrowBtn: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: 'rgba(100,100,100,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playBtn: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'red',
    alignItems: 'center',
    justifyContent: 'center',
  },
  swipeHint: {
    position: 'absolute',
    bottom: 20,
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  hintText: { color: 'white', marginRight: 8 },
  congratsOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 20,
  },
  congratsBox: {
    backgroundColor: '#222',
    padding: 32,
    borderRadius: 24,
    alignItems: 'center',
    width: '80%',
  },
  congratsTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
  },
  congratsMessage: {
    fontSize: 16,
    color: '#aaa',
    textAlign: 'center',
    marginBottom: 24,
  },
  congratsButton: {
    backgroundColor: 'red',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  congratsButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default WorkoutFlow;
