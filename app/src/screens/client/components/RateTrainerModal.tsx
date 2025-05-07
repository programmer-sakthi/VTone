import { AntDesign } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Dimensions,
  Modal,
  PanResponder,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { updateTrainerRating } from '~/api/client/updateTrainerRating';

interface RateTrainerModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (rating: number) => void;
  trainerName: string;
  trainerId: string;
}

const { width } = Dimensions.get('window');
const STAR_SIZE = 40;
const STAR_SPACING = 10;

const RateTrainerModal: React.FC<RateTrainerModalProps> = ({
  visible,
  onClose,
  onSubmit,
  trainerName,
  trainerId,
}) => {
  const [rating, setRating] = useState(0);
  const [tempRating, setTempRating] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRateTrainer = async () => {
    try {
      setIsSubmitting(true);
      await updateTrainerRating(trainerId, rating);
      onSubmit(rating);
      onClose();
    } catch (error) {
      console.error('Error rating trainer:', error);
      // You might want to show an error message to the user here
    } finally {
      setIsSubmitting(false);
    }
  };

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderMove: (_, gestureState) => {
      const { moveX } = gestureState;
      const starContainerWidth = STAR_SIZE * 5 + STAR_SPACING * 4;
      const startX = (width - starContainerWidth) / 2;
      const relativeX = moveX - startX;

      if (relativeX >= 0) {
        // Calculate the exact position within the star container
        const starWidth = STAR_SIZE + STAR_SPACING;
        const exactRating = relativeX / starWidth;

        // Round to nearest 0.1
        const roundedRating = Math.min(Math.max(Math.round(exactRating * 10) / 10, 0), 5);
        setTempRating(roundedRating);
      }
    },
    onPanResponderRelease: () => {
      setRating(tempRating);
    },
  });

  const handleSubmit = () => {
    handleRateTrainer();
  };

  const renderStars = () => {
    const stars = [];
    const currentRating = tempRating || rating;

    for (let i = 1; i <= 5; i++) {
      const starValue = Math.min(Math.max(currentRating - (i - 1), 0), 1);

      if (starValue === 0) {
        // Empty star
        stars.push(
          <AntDesign key={i} name="staro" size={STAR_SIZE} color="#666" style={styles.star} />
        );
      } else if (starValue === 1) {
        // Full star
        stars.push(
          <AntDesign key={i} name="star" size={STAR_SIZE} color="#FFD700" style={styles.star} />
        );
      } else {
        // Partial star - we need to overlay an empty and filled star
        stars.push(
          <View key={i} style={styles.starContainer}>
            {/* Base empty star */}
            <AntDesign name="staro" size={STAR_SIZE} color="#666" style={StyleSheet.absoluteFill} />
            {/* Partial filled star with clipping */}
            <View style={[styles.partialStarWrapper, { width: `${starValue * 100}%` }]}>
              <AntDesign name="star" size={STAR_SIZE} color="#FFD700" />
            </View>
          </View>
        );
      }
    }
    return stars;
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.title}>Rate {trainerName}</Text>
          <Text style={styles.subtitle}>Drag across stars to rate</Text>

          <View style={styles.starsContainer} {...panResponder.panHandlers}>
            {renderStars()}
          </View>

          <Text style={styles.ratingText}>{(tempRating || rating).toFixed(1)} out of 5 stars</Text>

          <View style={styles.buttonContainer}>
            <TouchableOpacity style={[styles.button, styles.cancelButton]} onPress={onClose}>
              <Text style={styles.buttonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.submitButton]}
              onPress={handleSubmit}
              disabled={!rating || isSubmitting}>
              <Text style={styles.buttonText}>{isSubmitting ? 'Submitting...' : 'Submit'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#1A1A1A',
    borderRadius: 20,
    padding: 24,
    width: width * 0.85,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#999',
    marginBottom: 24,
  },
  starsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  star: {
    marginHorizontal: STAR_SPACING / 2,
  },
  starContainer: {
    width: STAR_SIZE,
    height: STAR_SIZE,
    marginHorizontal: STAR_SPACING / 2,
    position: 'relative',
    overflow: 'hidden',
  },
  partialStarWrapper: {
    position: 'absolute',
    top: 0,
    left: 0,
    height: '100%',
    overflow: 'hidden',
  },
  ratingText: {
    fontSize: 18,
    color: 'white',
    marginBottom: 24,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    marginHorizontal: 8,
  },
  cancelButton: {
    backgroundColor: '#333',
  },
  submitButton: {
    backgroundColor: '#FD5555',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

export default RateTrainerModal;
