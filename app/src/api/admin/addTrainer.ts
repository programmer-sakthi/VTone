import { addDoc, collection } from "firebase/firestore";
import { db } from "~/Firebase/FirebaseConfig";
interface TrainerData {
  trainerName: string;
  trainerId: string;
  password: string;
}

const handleAddTrainer = async (trainerData: TrainerData): Promise<void> => {
  try {
    await addDoc(collection(db, "Trainers"), trainerData);
  } catch (error) {
    console.error("Error adding trainer:", error);
    throw error;
  }
};

export { handleAddTrainer };

