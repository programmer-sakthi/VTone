import { Video } from 'expo-av';
import { useContext, useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, GestureResponderEvent, StyleSheet, Text, View } from 'react-native';
import { addWorkoutProgress } from '~/api/client/addWorkoutProgress';
import { fetchWorkoutPanDetails } from '~/api/client/fetchWorkoutPlan';
import { UserContext } from '~/context/ClientContext';
import LogWorkoutPopup from '../components/LogWorkoutPopup';
import WorkoutDetails from '../components/WorkoutDetails';
import WorkoutCompletionOverlay from '../components/Workouts/WorkoutCompletionOverlay';
import WorkoutFlowControls from '../components/Workouts/WorkoutFlowControls';
import WorkoutImage from '../components/Workouts/WorkoutImage';
import WorkoutInfoPanel from '../components/Workouts/WorkoutInfoPanel';
import WorkoutSwipeHint from '../components/Workouts/WorkoutSwipeHint';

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
  const [workoutPlanDetails, setWorkoutPlanDetails] = useState<any>(null);
  const [seconds, setSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const videoRef = useRef<Video>(null);

  useEffect(() => {
    const fetchWorkoutData = async () => {
      if (user?.workoutPlanIdList) {
        const today = getToday();
        const todayEntry = user.workoutPlanIdList.find((entry: any) => entry.date === today);
        setTodayWorkout(todayEntry || null);

        if (todayEntry?.workoutPlanId) {
          const details = await fetchWorkoutPanDetails(todayEntry.workoutPlanId);
          setWorkoutPlanDetails(details);
        }
      }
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
    if (workoutPlanDetails?.excercies?.[currentWorkoutIndex]) {
      setSeconds(0);
      setIsVideoPlaying(false);
    }
  }, [currentWorkoutIndex, currentSetIndex, workoutPlanDetails]);

  if (!workoutPlanDetails?.excercies?.length) {
    return (
      <View className="flex-1 items-center justify-center bg-[#111214]">
        <Text className="text-xl text-white">No workout plan available for today</Text>
      </View>
    );
  }

  const workout = workoutPlanDetails.excercies[currentWorkoutIndex] || {};
  const setReps =
    todayWorkout.exercises?.find((e: any) => e.workoutName === workout.workoutName)?.sets?.[
      currentSetIndex
    ]?.reps || '0';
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
    if (deltaY < -80) {
      showDetails();
    }
  };

  const handleLogAndAdvance = async (data: { weight: string; reps: string }) => {
    await videoRef.current?.pauseAsync();
    const weightNum = Number(data.weight);
    const repsNum = Number(data.reps);

    await addWorkoutProgress({
      clientId: user?.id || '',
      workoutName: workout.workoutName,
      setNumber: currentSetIndex + 1,
      weight: weightNum,
      reps: repsNum,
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

  const toggleTimer = () => {
    setIsRunning((prev) => !prev);
    toggleVideo();
  };

  const prevSetOrWorkout = async () => {
    toggleTimer();
    await videoRef.current?.pauseAsync();
    if (currentSetIndex > 0) {
      setCurrentSetIndex(currentSetIndex - 1);
    } else {
      const prevWorkout =
        (currentWorkoutIndex - 1 + workoutPlanDetails.excercies.length) %
        workoutPlanDetails.excercies.length;
      setCurrentWorkoutIndex(prevWorkout);
      const prevWorkoutSets =
        todayWorkout.exercises?.find(
          (e: any) => e.workoutName === workoutPlanDetails.excercies[prevWorkout].workoutName
        )?.sets || [];
      setCurrentSetIndex(prevWorkoutSets.length - 1);
      setSeconds(0);
    }
    setIsVideoPlaying(false);
  };

  const nextSetOrWorkout = async () => {
    const currentWorkoutSets =
      todayWorkout.exercises?.find((e: any) => e.workoutName === workout.workoutName)?.sets || [];
    const isLastSet = currentSetIndex === currentWorkoutSets.length - 1;
    const isLastWorkout = currentWorkoutIndex === workoutPlanDetails.excercies.length - 1;

    if (isLastSet && isLastWorkout) {
      await videoRef.current?.pauseAsync();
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
    if (isVideoPlaying) {
      await videoRef.current?.pauseAsync();
    } else {
      await videoRef.current?.playAsync();
    }
    setIsVideoPlaying((v) => !v);
  };

  return (
    <View style={styles.container}>
      {isVideoPlaying ? (
        <View style={StyleSheet.absoluteFill}>
          <Video
            ref={videoRef}
            source={{ uri: workoutVideo }}
            style={StyleSheet.absoluteFill}
            resizeMode="cover"
            isLooping
            shouldPlay={isVideoPlaying}
            useNativeControls={false}
          />
        </View>
      ) : (
        <WorkoutImage imageUrl={workoutImage} fallbackImage={workoutImage} />
      )}

      <View style={styles.content} onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
        <WorkoutInfoPanel
          workoutName={workout.workoutName}
          timer={formatTime(seconds)}
          currentSet={currentSetIndex + 1}
          restTime="5-10 min"
          reps={setReps}
        />
      </View>

      <WorkoutFlowControls
        isRunning={isRunning}
        onPlayPause={toggleTimer}
        onPrevious={prevSetOrWorkout}
        onNext={async () => {
          if (isVideoPlaying) {
            toggleTimer();
          }
          await videoRef.current?.pauseAsync();
          setIsModalVisible(true);
        }}
      />

      <WorkoutSwipeHint />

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
            workoutData={workout}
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
  container: { flex: 1, backgroundColor: '#111214' },
  content: { flex: 1 },
  detailsContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#111214',
    zIndex: 10,
  },
  backBtn: {
    position: 'absolute',
    left: 20,
    top: 40,
    zIndex: 10,
    padding: 8,
    backgroundColor: 'rgba(100,100,100,0.6)',
    borderRadius: 10,
  },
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
