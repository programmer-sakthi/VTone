import AsyncStorage from "@react-native-async-storage/async-storage";
import { collection, doc, setDoc } from "firebase/firestore";
import { db } from '../../firebase/firebaseConfig';

interface WeightProgress {
    weight: string
}

export const addWeightProgress = async (date: string, weight: number) : Promise<void> => {
    try{

        const clientId = await AsyncStorage.getItem('userId')
        if (!clientId) {
            throw new Error('Client ID not found');
        }
        const clientRef = doc(db, 'Clients', clientId);
        const weightProgressRef = collection(clientRef, 'WeightProgress');
        
        const weightProgressDoc = doc(weightProgressRef, date);
        
        await setDoc(weightProgressDoc, {
            weight: weight,
        });
    }
    catch (error){
        console.error('Error adding weight progress:', error);
        throw error;
    }

}