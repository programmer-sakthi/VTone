// components/MediaDisplay.tsx
import React, { forwardRef, useImperativeHandle, useEffect, useState } from 'react';
import { View, Image, ActivityIndicator, StyleSheet } from 'react-native';
import { Video, VideoProps, AVPlaybackStatus } from 'expo-av';
import useVideoAvailability from './useVideoAvability';

interface MediaDisplayProps {
  uri: string;
  fallbackImage: string;
}

export interface MediaDisplayHandle {
  play: () => Promise<void>;
  pause: () => Promise<void>;
  reload: (newUri: string) => void;
}
const toDirectDriveUrl = (url: string): string => {
  const fileIdMatch = url.match(/\/d\/([^/]+)/) || url.match(/id=([^&]+)/);
  if (fileIdMatch) {
    const id = fileIdMatch[1];
    return `https://drive.google.com/uc?export=download&id=${id}`;
  }
  return url;
};

const MediaDisplay = forwardRef<MediaDisplayHandle, MediaDisplayProps>(
  ({ uri, fallbackImage }, ref) => {
    const normalized = toDirectDriveUrl(uri);
    const available = useVideoAvailability(normalized);
    const [error, setError] = useState(false);
    const [currentUri, setCurrentUri] = useState(normalized);
    const videoRef = React.useRef<Video>(null);

    // Expose play/pause/reload methods to parent
    useImperativeHandle(ref, () => ({
      play: () => videoRef.current?.playAsync() ?? Promise.resolve(),
      pause: () => videoRef.current?.pauseAsync() ?? Promise.resolve(),
      reload: (newUri: string) => setCurrentUri(toDirectDriveUrl(newUri)),
    }));

    // Whenever parent tells us to load a new URI, reset error & availability
    useEffect(() => {
      setError(false);
    }, [currentUri]);

    if (available === null) {
      return <ActivityIndicator style={styles.media} size="large" />;
    }

    if (available && !error) {
      return (
        <Video
          ref={videoRef}
          source={{ uri: currentUri }}
          style={styles.media}
          resizeMode="cover"
          shouldPlay={false}
          useNativeControls={false}
          onError={() => setError(true)}
          isLooping={true}
        />
      );
    }

    return <Image source={{ uri: fallbackImage }} style={styles.media} resizeMode="cover" />;
  }
);

const styles = StyleSheet.create({
  media: { position: 'absolute', width: '100%', height: '45%' },
});

export default MediaDisplay;
