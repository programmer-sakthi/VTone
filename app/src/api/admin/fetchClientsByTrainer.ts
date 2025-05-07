import { collection, doc, DocumentReference, getDocs, query, where } from "firebase/firestore";
import { db } from "~/firebase/firebaseConfig";

interface Client {
    id: string;
    name: string;
    phone: string;
    trainer: DocumentReference;
}

const fetchClientsByTrainer = async (trainerId: string): Promise<Client[]> => {
    try {
        const trainerRef = doc(db, "Trainers", trainerId);
        const clientsCollection = collection(db, "Clients");
        const q = query(clientsCollection, where("trainer", "==", trainerRef));
        const querySnapshot = await getDocs(q);
        
        const clients: Client[] = [];
        querySnapshot.forEach((doc) => {
            const data = doc.data();
            clients.push({
                id: doc.id,
                name: data.name,
                phone: data.phone,
                trainer: data.trainer
            });
        });
        
        return clients;
    } catch (error) {
        console.error("Error fetching clients by trainer:", error);
        throw error;
    }
}

export { fetchClientsByTrainer };
