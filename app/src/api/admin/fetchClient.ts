import { collection, getDocs, getDoc, DocumentReference } from "firebase/firestore";
import { db } from "~/firebase/firebaseConfig";

export interface Client {
  id: string;
  name: string;
  phone: string;
  gender: string;
  weight: number;
  height: number;
  profilePicture?: string;
  trainerName?: string; // Just the trainer's name as a string
  feeDetails?: any;     // Add feeDetails
  attendance?: any;     // Add attendance
}

const handleFetchClient = async (): Promise<Client[]> => {
  try {
    // Reference the "Clients" collection in Firestore
    const clientsCollection = collection(db, "Clients");
    
    // Fetch all documents from the "Clients" collection
    const querySnapshot = await getDocs(clientsCollection);
    
    // Map the documents and fetch trainer data
    const clients: Client[] = await Promise.all(
      querySnapshot.docs.map(async (doc) => {
        const data = doc.data();
        
        // Handle trainer reference - fetch only the trainer name
        let trainerName: string | undefined;
        if (data.trainer && data.trainer instanceof DocumentReference) {
          try {
            const trainerDoc = await getDoc(data.trainer);
            if (trainerDoc.exists()) {
              const trainerData = trainerDoc.data();
              trainerName = trainerData.trainerName || trainerData.name || '';
            }
          } catch (trainerError) {
            console.error("Error fetching trainer:", trainerError);
          }
        }
        
        return {
          id: doc.id,
          name: data.name || '',
          phone: data.phone || '',
          gender: data.gender || '',
          weight: data.weight || 0,
          height: data.height || 0,
          profilePicture: data.profileImage || '',
          trainerName: trainerName,
          feeDetails: data.feeDetails || {},    // Fetch feeDetails
          attendance: data.attendance || {},    // Fetch attendance
        };
      })
    );
    
    return clients;
  } catch (error) {
    console.error("Error fetching clients:", error);
    throw error;
  }
};

export { handleFetchClient };