import { db } from "./firebaseConfig";
import { collection, addDoc, getDocs, DocumentData } from "firebase/firestore";

export const addUser = async (userData: { name: string; email: string }) => {
  try {
    const docRef = await addDoc(collection(db, "users"), userData);
    return docRef.id;
  } catch (error) {
    console.error("Error adding document:", error);
    return null;
  }
};

export const getUsers = async (): Promise<DocumentData[]> => {
  try {
    const querySnapshot = await getDocs(collection(db, "users"));
    return querySnapshot.docs.map(doc => doc.data());
  } catch (error) {
    console.error("Error fetching users:", error);
    return [];
  }
};
