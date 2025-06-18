import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';

export const updateTrainerRating = async (trainerId: string, newRating: number): Promise<void> => {
  try {
    const trainerRef = doc(db, 'Trainers', trainerId);
    const trainerDoc = await getDoc(trainerRef);

    if (!trainerDoc.exists()) {
      throw new Error('Trainer not found');
    }

    const trainerData = trainerDoc.data();
    const currentRating = trainerData.rating || 0;

    // If current rating is 0, use the new rating directly
    // Otherwise, calculate the average
    const updatedRating = currentRating === 0 ? newRating : (currentRating + newRating) / 2;

    await updateDoc(trainerRef, {
      rating: updatedRating,
    });
  } catch (error) {
    console.error('Error updating trainer rating:', error);
    throw error;
  }
};
