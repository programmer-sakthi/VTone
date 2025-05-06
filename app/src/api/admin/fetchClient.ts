import { collection, getDocs } from "firebase/firestore";
import { db } from "~/firebase/firebaseConfig";

interface Client {
  id: string;
  name: string;
  phone: string;
}

const handleFetchClient = async (): Promise<Client[]> => {
  try {
    // Reference the "Clients" collection in Firestore
    const clientsCollection = collection(db, "Clients");

    // Fetch all documents from the "Clients" collection
    const querySnapshot = await getDocs(clientsCollection);

    // Map the documents to extract only the required fields
    const clients: Client[] = querySnapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id, 
        name: data.name || "", 
        phone: data.phone || "",
         
      };
    });

    return clients;
  } catch (error) {
    console.error("Error fetching clients:", error);
    throw error;
  }
};

export { handleFetchClient };