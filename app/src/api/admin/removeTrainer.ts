import { collection, deleteDoc, deleteField, doc, getDocs, query, updateDoc, where } from "firebase/firestore";
import { db } from "~/firebase/firebaseConfig";

export const removeTrainer = async (trainerId: string): Promise<void> => {
    try {
        // Get all clients that have this trainer
        const clientsRef = collection(db, "Clients");
        const q = query(clientsRef, where("trainer", "==", doc(db, "Trainers", trainerId)));
        const querySnapshot = await getDocs(q);

        // Update all clients to remove trainer reference
        const updatePromises = querySnapshot.docs.map(clientDoc => 
            updateDoc(clientDoc.ref, {
                trainer: deleteField()
            })
        );

        // Wait for all client updates to complete
        await Promise.all(updatePromises);

        // Delete the trainer document
        const trainerRef = doc(db, "Trainers", trainerId);
        await deleteDoc(trainerRef);

    } catch (error) {
        console.error("Error removing trainer:", error);
        throw error;
    }
};