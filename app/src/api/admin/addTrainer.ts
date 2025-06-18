import { createUserWithEmailAndPassword, sendEmailVerification } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '~/firebase/firebaseConfig';

interface TrainerData {
  trainerName: string;
  trainerId: string;
  password: string;
  email: string;
  phone: string;
  rating: number;
  activeClients: number;
}

const handleAddTrainer = async (
  trainerData: Omit<TrainerData, 'rating' | 'activeClients'>
): Promise<void> => {
  try {
    const trainerRef = doc(db, 'Trainers', trainerData.trainerId); // Use trainerId as document ID
    await setDoc(trainerRef, {
      ...trainerData,
      rating: 0, // Default rating
      activeClients: 0, // Default active clients
      profilePicture: process.env.PUBLIC_DEFAULT_PROFILE_PIC,
    });
  } catch (error) {
    console.error('Error adding trainer:', error);
    throw error;
  }

  try {
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      trainerData.email,
      trainerData.password
    );
    if (userCredential.user) {
      await sendEmailVerification(userCredential.user);
    }
    console.log('Trainer added successfully');
  } catch (error) {
    console.error('Error creating trainer user:', error);
    throw error;
  }
};

export { handleAddTrainer };
