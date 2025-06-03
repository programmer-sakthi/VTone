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
  trainerId?: string;   // Add trainerId
  feeDetails?: any;
  attendance?: any;
}

const handleFetchClient = async (): Promise<Client[]> => {
  try {
    const clientsCollection = collection(db, "Clients");
    const querySnapshot = await getDocs(clientsCollection);

    const clients: Client[] = await Promise.all(
      querySnapshot.docs.map(async (doc) => {
        const data = doc.data();

        let trainerName: string | undefined;
        let trainerId: string | undefined;
        if (data.trainer && data.trainer instanceof DocumentReference) {
          try {
            const trainerDoc = await getDoc(data.trainer);
            if (trainerDoc.exists()) {
              const trainerData = trainerDoc.data();
              trainerName = trainerData.trainerName || trainerData.name || '';
              trainerId = trainerData.trainerId || trainerDoc.id || '';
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
          profilePicture: data.profileImage || 'https://res.cloudinary.com/defxi9pxp/image/upload/v1747158189/defaultprofile_lalunz.jpg',
          trainerName,
          trainerId, // Add trainerId to returned object
          feeDetails: data.feeDetails || {},
          attendance: data.attendance || {},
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