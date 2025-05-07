import { collection, getDocs } from "firebase/firestore";
import { db } from "~/firebase/firebaseConfig";

interface Trainer {
  id: string;
  name: string;
  rating: number;
  activeClients: number;
  image?: string;
}

const handleTrainerFetch = async (): Promise<Trainer[]> => {
  try {
    const trainersCollection = collection(db, "Trainers");
    const querySnapshot = await getDocs(trainersCollection);

    const trainers: Trainer[] = querySnapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        name: data.trainerName || "",
        rating: data.rating || 0,
        activeClients: data.activeClients || 0,
        image: data.image || null,
      };
    });

    return trainers;
  } catch (error) {
    console.error("Error fetching trainers:", error);
    throw error;
  }
};

export { handleTrainerFetch };
