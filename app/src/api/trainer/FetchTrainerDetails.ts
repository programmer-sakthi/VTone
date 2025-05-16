import { doc, getDoc } from "firebase/firestore";
import { db } from "~/firebase/firebaseConfig";

interface TrainerDetails {
  trainerId: string;
  trainerName: string;
  email: string;
  phone: string;
  rating: number;
  activeClients: number;
  profilePicture: string; 
}

const fetchTrainerDetails = async (trainerId: string): Promise<TrainerDetails | null> => {
  try {
    // Create a reference to the trainer document
    const trainerDocRef = doc(db, "Trainers", trainerId);

    // Fetch the trainer document
    const trainerDocSnap = await getDoc(trainerDocRef);

    if (!trainerDocSnap.exists()) {
      console.error(`Trainer with ID ${trainerId} not found.`);
      return null;
    }

    // Extract data from the document, excluding the password field
    const data = trainerDocSnap.data();
    const trainerDetails: TrainerDetails = {
      trainerId: data.trainerId,
      trainerName: data.trainerName,
      email: data.email,
      phone: data.phone,
      rating: data.rating,
      activeClients: data.activeClients,
      profilePicture: data.profilePicture || `https://res.cloudinary.com/defxi9pxp/image/upload/v1747158189/defaultprofile_lalunz.jpg`
    };

    return trainerDetails;
  } catch (error) {
    console.error("Error fetching trainer details:", error);
    throw error;
  }
};

export { fetchTrainerDetails };