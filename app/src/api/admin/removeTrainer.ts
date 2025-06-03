import { collection, deleteDoc, deleteField, doc, getDoc, getDocs, query, updateDoc, where } from "firebase/firestore";
import { db } from "~/firebase/firebaseConfig";
import axios from 'axios';
import { getAuth, signInWithEmailAndPassword, deleteUser } from 'firebase/auth';

const DEFAULT_PROFILE_IMAGE = 'https://res.cloudinary.com/defxi9pxp/image/upload/v1747158189/defaultprofile_lalunz.jpg';
const API_URL = `${process.env.BACKEND_URL}/api`;

export const removeTrainer = async (
  trainerId: string
): Promise<{ success: boolean; message: string }> => {
  try {
    // Fetch trainer details from Firestore
    const trainerRef = doc(db, "Trainers", trainerId);
    const trainerSnap = await getDoc(trainerRef);
    if (!trainerSnap.exists()) {
      return { success: false, message: "Trainer not found" };
    }
    const trainerData = trainerSnap.data();
    const profilePicture = trainerData?.profilePicture || '';
    const email = trainerData?.email || '';
    const password = trainerData?.password || '';

    // Remove trainer reference from all clients
    const clientsRef = collection(db, "Clients");
    const q = query(clientsRef, where("trainer", "==", trainerRef));
    const querySnapshot = await getDocs(q);

    const updatePromises = querySnapshot.docs.map(clientDoc =>
      updateDoc(clientDoc.ref, {
        trainer: deleteField()
      })
    );
    await Promise.all(updatePromises);

    // Delete trainer profile picture from Cloudinary if needed
    if (profilePicture && profilePicture !== DEFAULT_PROFILE_IMAGE) {
      try {
        const endpoint = `${API_URL}/cloudinary/deleteProfilePicture`;
        await axios.post(endpoint, { userId: trainerId });
      } catch (error: any) {
        console.error('Error deleting trainer profile picture:', error);
        // Not throwing, continue with deletion
      }
    }

    // Delete the main trainer document
    await deleteDoc(trainerRef);

    // Delete trainer from Firebase Authentication (must sign in as the trainer)
    if (email && password) {
      try {
        const auth = getAuth();
        await signInWithEmailAndPassword(auth, email, password);
        if (auth.currentUser) {
          await deleteUser(auth.currentUser);
        }
        await signInWithEmailAndPassword(auth, process.env.adminEmail, process.env.admin_password);
      } catch (authError: any) {
        console.error('Error deleting trainer from authentication:', authError);
        // Don't throw here, just log, as doc and data are already deleted
      }
    }

    return {
      success: true,
      message: 'Trainer, authentication, and all associated data deleted successfully'
    };
  } catch (error: any) {
    console.error("Error removing trainer:", error);
    return {
      success: false,
      message: error.message || 'Failed to delete trainer'
    };
  }
};