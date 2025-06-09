import AsyncStorage from '@react-native-async-storage/async-storage';
import { ResizeMode, Video } from 'expo-av';
import { useContext, useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, GestureResponderEvent, StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { fetchAssignedWorkouts } from '~/api/client/fetchAssignedWorkouts';
import { fetchWorkoutPanDetails } from '~/api/client/fetchWorkoutPlan';
import { logWorkoutProgress } from '~/api/client/logWorkoutProgress';
import LoaderSpinner from '~/components/LoaderSpinner';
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
  const [isVideoLoading, setIsVideoLoading] = useState(false);
  const videoRef = useRef<Video>(null);
  const webViewRef = useRef<WebView>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [videoError, setVideoError] = useState(false);

  useEffect(() => {
    const fetchWorkoutData = async () => {
      setIsLoading(true);
      const clientId = await AsyncStorage.getItem('userId');
      if (!clientId) {
        setIsLoading(false);
        return;
      }

      const today = getToday();
      const workoutData = await fetchAssignedWorkouts(clientId, today);
      setTodayWorkout(workoutData);

      if (workoutData?.workoutPlanId) {
        const details = await fetchWorkoutPanDetails(workoutData.workoutPlanId);
        setWorkoutPlanDetails(details);
      }
      setIsLoading(false);
    };

    fetchWorkoutData();
  }, []);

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
      setIsRunning(false);
      setVideoError(false);
    }
  }, [currentWorkoutIndex, currentSetIndex, workoutPlanDetails]);

  if (isLoading) {
    return <LoaderSpinner />;
  }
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

  const handleLogAndAdvance = async (units: { reps?: number; time?: number; weight?: number }) => {
    if (isVideoPlaying) {
      await stopVideo();
    }

    const clientId = await AsyncStorage.getItem('userId');
    if (!clientId) return;

    const today = getToday();
    await logWorkoutProgress({
      clientId,
      date: today,
      exerciseId: workout.exerciseId,
      setNumber: currentSetIndex + 1,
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

    // Control video playback based on timer state
    if (workoutVideo && workoutVideo.trim() !== '' && isValidVideoUrl(workoutVideo)) {
      if (newRunningState) {
        await playVideo();
      } else {
        await pauseVideo();
      }
    }
  };

  const playVideo = async () => {
    if (!workoutVideo || workoutVideo.trim() === '' || videoError) {
      return;
    }

    try {
      setIsVideoLoading(true);

      if (isYouTubeUrl(workoutVideo)) {
        // For YouTube, we reload the WebView with autoplay
        if (webViewRef.current) {
          const embedUrl = getYouTubeEmbedUrl(workoutVideo, true);
          webViewRef.current.reload();
          // Inject JavaScript to play the video
          setTimeout(() => {
            webViewRef.current?.postMessage('play');
          }, 1000);
        }
        setIsVideoPlaying(true);
      } else if (videoRef.current) {
        // For direct video files
        await videoRef.current.loadAsync(
          { uri: workoutVideo },
          {
            isLooping: true,
            shouldPlay: true,
          },
          false
        );
        await videoRef.current.setIsLoopingAsync(true);
        await videoRef.current.playAsync();
        setIsVideoPlaying(true);
      }
    } catch (error) {
      console.error('Error playing video:', error);
      setVideoError(true);
      setIsVideoPlaying(false);
    } finally {
      setIsVideoLoading(false);
    }
  };

  const pauseVideo = async () => {
    try {
      if (isYouTubeUrl(workoutVideo)) {
        // For YouTube, inject pause command
        if (webViewRef.current) {
          webViewRef.current.postMessage('pause');
        }
      } else if (videoRef.current) {
        await videoRef.current.pauseAsync();
      }
      setIsVideoPlaying(false);
    } catch (error) {
      console.error('Error pausing video:', error);
    }
  };

  const stopVideo = async () => {
    try {
      setIsRunning(false);
      if (isYouTubeUrl(workoutVideo)) {
        if (webViewRef.current) {
          webViewRef.current.postMessage('pause');
        }
      } else if (videoRef.current) {
        await videoRef.current.pauseAsync();
      }
      setIsVideoPlaying(false);
    } catch (error) {
      console.error('Error stopping video:', error);
    }
  };

  const prevSetOrWorkout = async () => {
    await stopVideo();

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
    }
    setSeconds(0);
  };

  const nextSetOrWorkout = async () => {
    const currentWorkoutSets =
      todayWorkout.exercises?.find((e: any) => e.workoutName === workout.workoutName)?.sets || [];
    const isLastSet = currentSetIndex === currentWorkoutSets.length - 1;
    const isLastWorkout = currentWorkoutIndex === workoutPlanDetails.excercies.length - 1;

    await stopVideo();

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

  const handleVideoLoad = () => {
    setIsVideoLoading(false);
    setVideoError(false);
  };

  const handleVideoError = (error: any) => {
    console.error('Video error:', error);
    console.log('Failed video URL:', workoutVideo);
    setIsVideoPlaying(false);
    setIsVideoLoading(false);
    setVideoError(true);
  };

  const isValidVideoUrl = (url: string) => {
    if (!url || url.trim() === '') return false;

    // Check for common video formats
    const videoExtensions = ['.mp4', '.mov', '.avi', '.mkv', '.webm', '.m4v'];
    const hasValidExtension = videoExtensions.some((ext) => url.toLowerCase().includes(ext));

    // Check for common video hosting platforms
    const videoHosts = ['youtube.com', 'vimeo.com', 'amazonaws.com', 'googleapis.com', 'youtu.be'];
    const hasValidHost = videoHosts.some((host) => url.toLowerCase().includes(host));

    // Basic URL validation
    const urlPattern = /^https?:\/\/.+/;

    return urlPattern.test(url) && (hasValidExtension || hasValidHost);
  };

  const isYouTubeUrl = (url: string) => {
    return url.includes('youtube.com') || url.includes('youtu.be');
  };

  const getYouTubeEmbedUrl = (url: string, autoplay: boolean = false) => {
    let videoId = '';

    if (url.includes('youtube.com/watch?v=')) {
      videoId = url.split('v=')[1]?.split('&')[0];
    } else if (url.includes('youtu.be/')) {
      videoId = url.split('youtu.be/')[1]?.split('?')[0];
    } else if (url.includes('youtube.com/embed/')) {
      videoId = url.split('embed/')[1]?.split('?')[0];
    }

    if (videoId) {
      const autoplayParam = autoplay ? '1' : '0';
      return `https://www.youtube.com/embed/${videoId}?autoplay=${autoplayParam}&loop=1&playlist=${videoId}&controls=1&showinfo=0&rel=0&modestbranding=1&enablejsapi=1`;
    }

    return url;
  };

  // JavaScript code to inject into YouTube WebView for better control
  const youtubeControlScript = `
    (function() {
      let player;
      
      window.addEventListener('message', function(event) {
        if (event.data === 'play') {
          if (player && player.playVideo) {
            player.playVideo();
          } else {
            // Fallback: try to click play button
            const playButton = document.querySelector('[aria-label="Play"]') || document.querySelector('.ytp-play-button');
            if (playButton) playButton.click();
          }
        } else if (event.data === 'pause') {
          if (player && player.pauseVideo) {
            player.pauseVideo();
          } else {
            // Fallback: try to click pause button
            const pauseButton = document.querySelector('[aria-label="Pause"]') || document.querySelector('.ytp-pause-button');
            if (pauseButton) pauseButton.click();
          }
        }
      });

      // Try to get YouTube player instance
      function checkForPlayer() {
        if (window.YT && window.YT.get) {
          const iframe = document.querySelector('iframe');
          if (iframe) {
            try {
              player = window.YT.get(iframe.id);
            } catch(e) {
              console.log('Could not get YT player');
            }
          }
        }
        
        if (!player) {
          setTimeout(checkForPlayer, 1000);
        }
      }
      
      setTimeout(checkForPlayer, 2000);
    })();
    true;
  `;

  return (
    <View style={styles.container}>
      {/* Background container for image and video - only upper half */}
      <View style={styles.mediaContainer}>
        {/* Always render the image as background */}
        <WorkoutImage imageUrl={workoutImage} fallbackImage={workoutImage} />

        {/* Video overlay - only show when video should be playing or when video is valid */}
        {workoutVideo &&
          workoutVideo.trim() !== '' &&
          isValidVideoUrl(workoutVideo) &&
          !videoError && (
            <View style={[styles.videoOverlay, { opacity: isVideoPlaying ? 1 : 0 }]}>
              {isYouTubeUrl(workoutVideo) ? (
                <WebView
                  ref={webViewRef}
                  source={{ uri: getYouTubeEmbedUrl(workoutVideo, isVideoPlaying) }}
                  style={StyleSheet.absoluteFill}
                  javaScriptEnabled={true}
                  domStorageEnabled={true}
                  startInLoadingState={true}
                  scalesPageToFit={true}
                  scrollEnabled={false}
                  onLoadStart={() => setIsVideoLoading(true)}
                  onLoadEnd={() => setIsVideoLoading(false)}
                  onError={handleVideoError}
                  allowsInlineMediaPlayback={true}
                  mediaPlaybackRequiresUserAction={false}
                  injectedJavaScript={youtubeControlScript}
                  onMessage={(event) => {
                    // Handle messages from WebView if needed
                  }}
                />
              ) : (
                <Video
                  ref={videoRef}
                  source={{
                    uri: workoutVideo,
                    headers: {
                      'User-Agent': 'Mozilla/5.0 (compatible; ExpoApp)',
                    },
                  }}
                  style={StyleSheet.absoluteFill}
                  resizeMode={ResizeMode.COVER}
                  isLooping={true}
                  shouldPlay={false} // Control playback manually
                  useNativeControls={false}
                  onLoad={handleVideoLoad}
                  onError={handleVideoError}
                  onLoadStart={() => setIsVideoLoading(true)}
                  onReadyForDisplay={() => setIsVideoLoading(false)}
                />
              )}
            </View>
          )}
      </View>

      {/* Loading indicator for video - only in media area */}
      {isVideoLoading && (
        <View style={[styles.mediaContainer, styles.loadingContainer]}>
          <Text style={styles.loadingText}>Loading video...</Text>
        </View>
      )}

      {/* Error indicator for video */}
      {videoError && workoutVideo && (
        <View style={[styles.mediaContainer, styles.errorContainer]}>
          <Text style={styles.errorText}>Video unavailable</Text>
        </View>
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
          await stopVideo();
          setIsModalVisible(true);
        }}
      />

      <WorkoutSwipeHint />

      {isModalVisible && (
        <LogWorkoutPopup
          onClose={() => {
            setIsModalVisible(false);
          }}
          onAdd={handleLogAndAdvance}
          availableUnits={
            todayWorkout?.exercises?.find((e: any) => e.exerciseId === workout.exerciseId)?.sets[
              currentSetIndex
            ] || {}
          }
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
  mediaContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '60%', // Upper 60% of screen - above controls
    overflow: 'hidden',
  },
  videoOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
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
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
    zIndex: 5,
  },
  loadingText: {
    color: 'white',
    fontSize: 16,
  },
  errorContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    zIndex: 5,
  },
  errorText: {
    color: '#ff6b6b',
    fontSize: 14,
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
