import { deleteField, doc, updateDoc } from "firebase/firestore";
import { db } from "~/firebase/firebaseConfig";

export const unMapTrainerToClient = async (clientId: string) => {
    const clientDoc = doc(db, "Clients", clientId);
    await updateDoc(clientDoc, {
        trainer: deleteField()
    });
}