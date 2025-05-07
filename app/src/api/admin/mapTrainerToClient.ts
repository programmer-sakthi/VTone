import { doc, increment, updateDoc } from "firebase/firestore";
import { db } from "~/firebase/firebaseConfig";

export const mapTrainerToClient = async (trainerId: string, clientId: string): Promise<void> => {
    try {
        // Create a reference to the trainer document
        const trainerRef = doc(db, "Trainers", trainerId);

        // Update client document with trainer reference
        const clientRef = doc(db, "Clients", clientId);
        await updateDoc(clientRef, {
            trainer: trainerRef
        });

        // Update trainer's active clients count
        await updateDoc(trainerRef, {
            activeClients: increment(1)
        });
    } catch (error) {
        console.error("Error mapping trainer to client:", error);
        throw error;
    }
}