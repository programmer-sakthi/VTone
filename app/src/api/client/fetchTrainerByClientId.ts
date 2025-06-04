import { doc, getDoc } from "firebase/firestore";
import { db } from "~/firebase/firebaseConfig";

interface Trainer {
  id: string;
  name: string;
  rating: number;
  activeClients: number;
  image?: string;
  email: string;
  phone: string;
}

interface TrainerData {
  trainerName: string;
  rating: number;
  activeClients: number;
  profilePicture?: string;
  email: string;
  phone: string;
}

const fetchTrainerByClientId = async (clientId: string): Promise<Trainer | null> => {
  try {
    // Get the client document
    const clientRef = doc(db, "Clients", clientId);
    const clientDoc = await getDoc(clientRef);

    if (!clientDoc.exists()) {
      throw new Error("Client not found");
    }

    const clientData = clientDoc.data();
    const trainerRef = clientData.trainer;

    if (!trainerRef) {
      return null; // Client has no trainer assigned
    }

    // Get the trainer document
    const trainerDoc = await getDoc(trainerRef);
    
    if (!trainerDoc.exists()) {
      throw new Error("Trainer not found");
    }

    const trainerData = trainerDoc.data() as TrainerData;
    return {
      id: trainerDoc.id,
      name: trainerData.trainerName || "",
      rating: trainerData.rating || 0,
      activeClients: trainerData.activeClients || 0,
      image: trainerData?.profilePicture || process.env.PUBLIC_DEFAULT_PROFILE_PIC,
      email: trainerData.email || "",
      phone: trainerData.phone || ""
    };
  } catch (error) {
    console.error("Error fetching trainer by client ID:", error);
    throw error;
  }
};

export { fetchTrainerByClientId };