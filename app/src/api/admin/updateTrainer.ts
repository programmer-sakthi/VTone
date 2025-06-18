import { getAuth, updateEmail } from 'firebase/auth';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';

interface UpdateTrainerData {
  trainerName: string;
  email: string;
  phone: string;
  oldEmail: string;
}

export const updateTrainer = async (
  trainerId: string,
  trainerData: UpdateTrainerData
): Promise<void> => {
  try {
    const trainerRef = doc(db, 'Trainers', trainerId);
    await updateDoc(trainerRef, {
      trainerName: trainerData.trainerName,
      email: trainerData.email,
      phone: trainerData.phone,
    });

    // Update email in Firebase Auth if it has changed
    if (trainerData.email !== trainerData.oldEmail) {
      const auth = getAuth();
      const user = auth.currentUser;
      if (user) {
        await updateEmail(user, trainerData.email);
      }
    }
  } catch (error) {
    console.error('Error updating trainer:', error);
    throw error;
  }
};
