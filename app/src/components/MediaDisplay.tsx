// components/MediaDisplay.tsx
import { Video } from 'expo-av';
import React, { forwardRef, useEffect, useImperativeHandle, useState } from 'react';
import { ActivityIndicator, Image, StyleSheet, View } from 'react-native';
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
  if (!url) return '';
  const fileIdMatch = url.match(/\/d\/([^/]+)/) || url.match(/id=([^&]+)/);
  if (fileIdMatch) {
    const id = fileIdMatch[1];
    return `https://drive.google.com/uc?export=download&id=${id}`;
  }
  return url;
};

const MediaDisplay = forwardRef<MediaDisplayHandle, MediaDisplayProps>(
  ({ uri, fallbackImage }, ref) => {
    const normalized = uri ? toDirectDriveUrl(uri) : '';
    const available = useVideoAvailability(normalized);
    const [error, setError] = useState(false);
    const [currentUri, setCurrentUri] = useState(normalized);
    const videoRef = React.useRef<Video>(null);

    // Expose play/pause/reload methods to parent
    useImperativeHandle(ref, () => ({
      play: () => videoRef.current?.playAsync() ?? Promise.resolve(),
      pause: () => videoRef.current?.pauseAsync() ?? Promise.resolve(),
      reload: (newUri: string) => setCurrentUri(toDirectDriveUrl(newUri || '')),
    }));

    // Whenever parent tells us to load a new URI, reset error & availability
    useEffect(() => {
      setError(false);
    }, [currentUri]);

    if (!uri && !fallbackImage) {
      return <View style={styles.media} />;
    }

    if (available === null) {
      return <ActivityIndicator style={styles.media} size="large" />;
    }

    if (available && !error && currentUri) {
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

    return <Image source={{ uri: fallbackImage || '' }} style={styles.media} resizeMode="cover" />;
  }
);

const styles = StyleSheet.create({
  media: { position: 'absolute', width: '100%', height: '45%' },
});

export default MediaDisplay;
