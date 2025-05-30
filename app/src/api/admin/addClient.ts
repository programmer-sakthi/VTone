import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "~/firebase/firebaseConfig";

interface UserData {
  name: string;
  id: string;
  password: string;
  email: string;
  phone: string;
  joiningDate?: string;
  feeDetails: {
    plan: "monthly" | "quarterly" | "half-yearly" | "yearly";
    lastFeeDate: string // ISO date string
  };
}

const handleAddClient = async (clientData: UserData): Promise<void> => {
  try {
    const clientRef = doc(db, "Clients", clientData.id); // Use clientId as document ID
    await setDoc(clientRef, {...clientData,profileImage:"https://res.cloudinary.com/defxi9pxp/image/upload/v1746973389/11539820_o9fxo4.png"});
  } catch (error) {
    console.error("Error adding client:", error);
    throw error;
  }

  try {
    await createUserWithEmailAndPassword(auth, clientData.email, clientData.password);
    console.log("Client added successfully");
  } catch (error) {
    console.error("Error creating client user:", error);
    throw error;
  }
};

export { handleAddClient };

