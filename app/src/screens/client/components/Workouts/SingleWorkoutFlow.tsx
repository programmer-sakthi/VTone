import { FontAwesome, Ionicons } from '@expo/vector-icons';
import { ResizeMode, Video } from 'expo-av';
import { useRef, useState } from 'react';
import { Animated, Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { WebView } from 'react-native-webview';
import WorkoutDetailsClient from './WorkoutDetailsClient';

const SCREEN_HEIGHT = Dimensions.get('window').height;
const HALF_SCREEN = SCREEN_HEIGHT / 2;

const isValidVideoUrl = (url: string) => {
  if (!url || url.trim() === '') return false;
  const urlPattern = /^https?:\/\/.+/;
  return urlPattern.test(url);
};
const isYouTubeUrl = (url: string) => url.includes('youtube.com') || url.includes('youtu.be');
const isGoogleDriveUrl = (url: string) => url.includes('drive.google.com');
const getGoogleDriveEmbedUrl = (url: string) => {
  const fileId = url.match(/\/d\/(.*?)\/view/)?.[1];
  if (fileId) return `https://drive.google.com/file/d/${fileId}/preview`;
  return url;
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

const PlayPauseButton = ({ isPlaying, onPress }: { isPlaying: boolean; onPress: () => void }) => (
  <TouchableOpacity style={styles.playBtn} onPress={onPress}>
    <Ionicons name={isPlaying ? 'pause' : 'play'} size={36} color="white" />
  </TouchableOpacity>
);

const SingleWorkoutFlow = ({ route }: any) => {
  const workout = route?.params?.workout || {};
  const [showDetails, setShowDetails] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const translateY = useRef(new Animated.Value(HALF_SCREEN)).current;
  const touchStartY = useRef(0);
  const videoRef = useRef<Video>(null);

  const handleTouchStart = (e: any) => {
    touchStartY.current = e.nativeEvent.pageY;
  };
  const handleTouchEnd = (e: any) => {
    const deltaY = e.nativeEvent.pageY - touchStartY.current;
    if (deltaY < -80) {
      setShowDetails(true);
      Animated.timing(translateY, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }).start();
    }
  };
  const hideDetails = () => {
    Animated.timing(translateY, {
      toValue: HALF_SCREEN,
      duration: 500,
      useNativeDriver: true,
    }).start(() => setShowDetails(false));
  };

  const videoUrl = workout.workoutVideo || '';
  const primaryMuscle = workout.primaryMuscle || '';
  const secondaryMuscle = workout.secondaryMuscle || '';

  // Play/pause logic for native video
  const handlePlayPause = async () => {
    if (isYouTubeUrl(videoUrl) || isGoogleDriveUrl(videoUrl)) {
      setIsPlaying((prev) => !prev); // For webview, just toggle state
    } else if (videoRef.current) {
      if (isPlaying) {
        await videoRef.current.pauseAsync();
      } else {
        await videoRef.current.playAsync();
      }
      setIsPlaying((prev) => !prev);
    }
  };

  return (
    <View style={styles.container}>
      {/* <TouchableOpacity
                  className="m-4 h-10 w-10 items-center justify-center rounded-xl bg-[#2E2E2E]"
                  onPress={() => navigation.goBack()}>
                  <FontAwesome name="chevron-left" size={18} color="white" />
      </TouchableOpacity> */}
      {/* Top bar background */}
      <View style={styles.headerBg} />
      {/* Video Section */}
      <View style={styles.mediaContainer}>
        {videoUrl &&
          isValidVideoUrl(videoUrl) &&
          (isYouTubeUrl(videoUrl) ? (
            <WebView
              source={{ uri: getYouTubeEmbedUrl(videoUrl, isPlaying) }}
              style={StyleSheet.absoluteFill}
              javaScriptEnabled={true}
              domStorageEnabled={true}
              startInLoadingState={true}
              scalesPageToFit={true}
              scrollEnabled={false}
              allowsInlineMediaPlayback={true}
              mediaPlaybackRequiresUserAction={false}
            />
          ) : isGoogleDriveUrl(videoUrl) ? (
            <WebView
              source={{ uri: getGoogleDriveEmbedUrl(videoUrl) }}
              style={StyleSheet.absoluteFill}
              javaScriptEnabled={true}
              domStorageEnabled={true}
              startInLoadingState={true}
              scalesPageToFit={true}
              scrollEnabled={false}
              allowsInlineMediaPlayback={true}
              mediaPlaybackRequiresUserAction={false}
            />
          ) : (
            <Video
              ref={videoRef}
              source={{ uri: videoUrl }}
              style={StyleSheet.absoluteFill}
              resizeMode={ResizeMode.COVER}
              isLooping={true}
              shouldPlay={isPlaying}
              useNativeControls={false}
            />
          ))}
      </View>
      
      {/* Details Panel (styled like WorkoutInfoPanel) */}
      <View style={styles.infoPanel} onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
        <Text style={styles.title}>{workout.workoutName || 'Workout'}</Text>
        <View style={styles.statsBox}>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Primary Muscle</Text>
            <Text style={styles.statValue}>{primaryMuscle || '-'}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Secondary Muscle</Text>
            <Text style={styles.statValue}>{secondaryMuscle || '-'}</Text>
          </View>
        </View>
        {/* Play/Pause Button*/}
        <View style={styles.playBtnContainer}>
          <PlayPauseButton isPlaying={isPlaying} onPress={handlePlayPause} />
        </View> 
        <Text style={styles.swipeHint}>(Swipe up to view details)</Text>
      </View>
      
      {/* Details Overlay (WorkoutDetailsClient) */}
      {showDetails && (
        <Animated.View style={[styles.detailsOverlay, { transform: [{ translateY }] }]}>
          <TouchableOpacity className='' style={styles.closeBtnAbsolute} onPress={hideDetails}>
            <Ionicons name="close" size={32} color="white" />
          </TouchableOpacity>
          <View style={{ flex: 1, width: '100%' }}>
            <WorkoutDetailsClient workout={workout} />
          </View>
        </Animated.View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#111214' },
  headerBg: {
    height: 16,
    backgroundColor: '#1a1a1a',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  mediaContainer: {
    position: 'absolute',
    top: 16,
    left: 0,
    right: 0,
    height: '40%',
    overflow: 'hidden',
    backgroundColor: '#111214',
    zIndex: 1,
  },
  playBtnContainer: {
    
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 3,
  },
  playBtn: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'red',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  infoPanel: {
    display:"flex",
    justifyContent:"space-between",
    position: 'absolute',
    borderRadius:25,
    bottom: 0,
    backgroundColor: "#111214",
    height: "60%",
    width: '100%',
    
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    alignItems: 'center',
    zIndex: 2,
  },
  title: {
    textAlign: 'center',
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 24,
  },
  statsBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#222',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    width: '100%',
    justifyContent: 'space-around',
  },
  statItem: { flex: 1, alignItems: 'center' },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    marginTop: 4,
  },
  statLabel: {
    fontSize: 14,
    color: 'gray',
  },
  divider: {
    width: 1,
    height: '100%',
    backgroundColor: 'white',
    marginHorizontal: 12,
  },
  swipeHint: { color: '#888', marginTop: 16, fontSize: 14 },
  bodyMapContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#111214',
    zIndex: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bodyMapContent: {
    backgroundColor: '#222',
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    width: '90%',
  },
  bodyMapTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 16,
  },
  closeBtn: {
    color: 'red',
    fontSize: 16,
    marginTop: 12,
    fontWeight: 'bold',
  },
  detailsOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#111214',
    zIndex: 100,
    justifyContent: 'flex-start',
    alignItems: 'center',
    flex: 1,
  },
  closeBtnAbsolute: {
    position: 'absolute',
    top: 32,
    right: 24,
    zIndex: 101,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 20,
    padding: 4,
  },
});

export default SingleWorkoutFlow;
