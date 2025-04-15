import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "~/Firebase/FirebaseConfig";

interface TrainerData {
  trainerName: string;
  trainerId: string; // This will be used as the Firestore doc ID
  password: string;
  email: string;
}

const handleAddTrainer = async (trainerData: TrainerData): Promise<void> => {
  try {
    const trainerRef = doc(db, "Trainers", trainerData.trainerId); // Use trainerId as document ID
    await setDoc(trainerRef, trainerData);
  } catch (error) {
    console.error("Error adding trainer:", error);
    throw error;
  }
  try{
    await createUserWithEmailAndPassword(auth , trainerData.email , trainerData.password)
    console.log("success")
  }
  catch(e) {
    console.log(e);
  }
};

export { handleAddTrainer };

