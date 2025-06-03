import { collection, getDocs } from "firebase/firestore";
import { db } from "~/firebase/firebaseConfig";

export interface Trainer {
  id: string;
  trainerId?: string;
  name: string;
  rating: number;
  activeClients: number;
  email?: string;
  phone?: string;
  profilePicture?: string;
  password?: string;
}

const handleTrainerFetch = async (): Promise<Trainer[]> => {
  try {
    const trainersCollection = collection(db, "Trainers");
    const querySnapshot = await getDocs(trainersCollection);

    const trainers: Trainer[] = querySnapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        trainerId: data.trainerId || "",
        name: data.trainerName || "",
        rating: data.rating || 0,
        activeClients: data.activeClients || 0,
        email: data.email || "",
        phone: data.phone || "",
        profilePicture: data.profilePicture || "https://res.cloudinary.com/defxi9pxp/image/upload/v1747158189/defaultprofile_lalunz.jpg",
        password: data.password || "",
      };
    });

    return trainers;
  } catch (error) {
    console.error("Error fetching trainers:", error);
    throw error;
  }
};

export { handleTrainerFetch };
