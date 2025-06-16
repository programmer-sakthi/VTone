import { ResizeMode, Video } from 'expo-av';
import { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';

interface VideoPreviewerProps {
  videoUrl: string;
  isPlaying?: boolean;
  onLoadStart?: () => void;
  onLoadEnd?: () => void;
  onError?: (error: any) => void;
}

const VideoPreviewer = ({
  videoUrl,
  isPlaying = false,
  onLoadStart,
  onLoadEnd,
  onError,
}: VideoPreviewerProps) => {
  const videoRef = useRef<Video>(null);
  const webViewRef = useRef<WebView>(null);
  const [isVideoLoading, setIsVideoLoading] = useState(false);
  const [videoError, setVideoError] = useState(false);

  // Helper functions for video handling
  const isValidVideoUrl = (url: string) => {
    if (!url || url.trim() === '') {
      return false;
    }
    const urlPattern = /^https?:\/\/.+/;
    return urlPattern.test(url);
  };

  const isYouTubeUrl = (url: string) => {
    return url.includes('youtube.com') || url.includes('youtu.be');
  };

  const isGoogleDriveUrl = (url: string) => {
    return url.includes('drive.google.com');
  };

  const isLibraryVideo = (url: string) => {
    return url.startsWith('file://') || url.startsWith('content://');
  };

  const getGoogleDriveEmbedUrl = (url: string) => {
    const fileId = url.match(/\/d\/(.*?)\/view/)?.[1];
    if (fileId) {
      return `https://drive.google.com/file/d/${fileId}/preview`;
    }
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

  // JavaScript code to inject into YouTube WebView for better control
  const youtubeControlScript = `
    (function() {
      let player;
      
      window.addEventListener('message', function(event) {
        if (event.data === 'play') {
          if (player && player.playVideo) {
            player.playVideo();
          } else {
            const playButton = document.querySelector('[aria-label="Play"]') || document.querySelector('.ytp-play-button');
            if (playButton) playButton.click();
          }
        } else if (event.data === 'pause') {
          if (player && player.pauseVideo) {
            player.pauseVideo();
          } else {
            const pauseButton = document.querySelector('[aria-label="Pause"]') || document.querySelector('.ytp-pause-button');
            if (pauseButton) pauseButton.click();
          }
        }
      });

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

  const handleVideoLoad = () => {
    setIsVideoLoading(false);
    setVideoError(false);
    onLoadEnd?.();
  };

  const handleVideoError = (error: any) => {
    console.error('Video error:', {
      error: error?.message || 'Unknown error',
      videoUrl,
    });
    setIsVideoLoading(false);
    setVideoError(true);
    onError?.(error);
  };

  if (!videoUrl) {
    return null;
  }

  // Handle library videos with original Video component
  if (isLibraryVideo(videoUrl)) {
    return (
      <View style={styles.container}>
        <Video
          ref={videoRef}
          source={{ uri: videoUrl }}
          style={StyleSheet.absoluteFill}
          resizeMode={ResizeMode.CONTAIN}
          useNativeControls
          shouldPlay={isPlaying}
          isLooping={true}
          onLoad={handleVideoLoad}
          onError={handleVideoError}
          onLoadStart={() => {
            setIsVideoLoading(true);
            onLoadStart?.();
          }}
          onReadyForDisplay={() => {
            setIsVideoLoading(false);
            onLoadEnd?.();
          }}
        />
        {isVideoLoading && (
          <View style={[styles.overlay, styles.loadingContainer]}>
            <Text style={styles.loadingText}>Loading video...</Text>
          </View>
        )}
        {videoError && (
          <View style={[styles.overlay, styles.errorContainer]}>
            <Text style={styles.errorText}>Video unavailable</Text>
          </View>
        )}
      </View>
    );
  }

  // Handle web videos (YouTube, Google Drive, etc.)
  if (!isValidVideoUrl(videoUrl)) {
    return null;
  }

  return (
    <View style={styles.container}>
      {isYouTubeUrl(videoUrl) ? (
        <WebView
          ref={webViewRef}
          source={{ uri: getYouTubeEmbedUrl(videoUrl, isPlaying) }}
          style={StyleSheet.absoluteFill}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          startInLoadingState={true}
          scalesPageToFit={true}
          scrollEnabled={false}
          onLoadStart={() => {
            setIsVideoLoading(true);
            onLoadStart?.();
          }}
          onLoadEnd={() => {
            setIsVideoLoading(false);
            onLoadEnd?.();
          }}
          onError={handleVideoError}
          allowsInlineMediaPlayback={true}
          mediaPlaybackRequiresUserAction={false}
          injectedJavaScript={youtubeControlScript}
        />
      ) : isGoogleDriveUrl(videoUrl) ? (
        <WebView
          ref={webViewRef}
          source={{ uri: getGoogleDriveEmbedUrl(videoUrl) }}
          style={StyleSheet.absoluteFill}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          startInLoadingState={true}
          scalesPageToFit={true}
          scrollEnabled={false}
          onLoadStart={() => {
            setIsVideoLoading(true);
            onLoadStart?.();
          }}
          onLoadEnd={() => {
            setIsVideoLoading(false);
            onLoadEnd?.();
          }}
          onError={handleVideoError}
          allowsInlineMediaPlayback={true}
          mediaPlaybackRequiresUserAction={false}
        />
      ) : (
        <Video
          ref={videoRef}
          source={{
            uri: videoUrl,
            headers: {
              'User-Agent': 'Mozilla/5.0 (compatible; ExpoApp)',
            },
          }}
          style={StyleSheet.absoluteFill}
          resizeMode={ResizeMode.COVER}
          isLooping={true}
          shouldPlay={isPlaying}
          useNativeControls={false}
          onLoad={handleVideoLoad}
          onError={handleVideoError}
          onLoadStart={() => {
            setIsVideoLoading(true);
            onLoadStart?.();
          }}
          onReadyForDisplay={() => {
            setIsVideoLoading(false);
            onLoadEnd?.();
          }}
        />
      )}

      {isVideoLoading && (
        <View style={[styles.overlay, styles.loadingContainer]}>
          <Text style={styles.loadingText}>Loading video...</Text>
        </View>
      )}

      {videoError && (
        <View style={[styles.overlay, styles.errorContainer]}>
          <Text style={styles.errorText}>Video unavailable</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContainer: {
    backgroundColor: 'rgba(0,0,0,0.7)',
  },
  loadingText: {
    color: 'white',
    fontSize: 16,
  },
  errorContainer: {
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  errorText: {
    color: '#ff6b6b',
    fontSize: 14,
  },
});

export default VideoPreviewer;
