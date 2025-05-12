import { collection, query, where, getDocs, doc } from "firebase/firestore";
import { db } from "~/firebase/firebaseConfig";

interface Client {
  id: string;
  name: string;
  email: string;
  gender: string;
  height: number;
  phone: string;
  trainer: string; // Trainer reference as a string
  weight: number;
  profilePicture: string; // URL for the profile picture
}

const fetchClientsByTrainer = async (trainerId: string): Promise<Client[]> => {
  try {
    // Create a reference to the trainer document
    const trainerRef = doc(db, "Trainers", trainerId);

    // Query the Clients collection where the trainer reference matches the given trainer ID
    const clientsQuery = query(collection(db, "Clients"), where("trainer", "==", trainerRef));
    const querySnapshot = await getDocs(clientsQuery);

    // Map the query results to an array of Client objects
    const clients: Client[] = querySnapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        name: data.name,
        email: data.email,
        gender: data.gender,
        height: data.height,
        phone: data.phone,
        trainer: data.trainer.path, // Convert the trainer reference to a string path
        weight: data.weight,
        profilePicture: data.profilePicture || `https://randomuser.me/api/portraits/men/${Math.floor(Math.random() * 10)}.jpg`, // Use placeholder if no profile picture
      };
    });

    return clients;
  } catch (error) {
    console.error("Error fetching clients by trainer:", error);
    throw error;
  }
};

export { fetchClientsByTrainer };