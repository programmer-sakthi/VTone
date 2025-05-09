import { doc, updateDoc } from "firebase/firestore";
import { db } from "~/firebase/firebaseConfig";

interface UpdateClientDetails {
  gender: string;
  weight: number;
  height: number;
}

export const updateClientDetails = async (clientId: string, details: UpdateClientDetails): Promise<void> => {
  try {
    const clientRef = doc(db, "Clients", clientId);
    await updateDoc(clientRef, {
      gender: details.gender,
      weight: details.weight,
      height: details.height,
    });
  } catch (error) {
    console.error("Error updating client details:", error);
    throw error;
  }
}; 