import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from '../../firebase/firebaseConfig';

interface WeightProgress {
    weight: number;
}

export const addWeightProgress = async (clientId: string, date: string, weight: number): Promise<void> => {
    try {
        if (!clientId) {
            throw new Error('Client ID not found');
        }

        // Convert date string to Date object
        const dateObj = new Date(date);
        const monthYear = dateObj.toLocaleString('default', { month: 'long', year: 'numeric' }).toLowerCase();
        const day = dateObj.getDate().toString();

        // Get the month document reference
        const monthDocRef = doc(db, 'Clients', clientId, 'WeightProgress', monthYear);
        
        // Get existing month data
        const docSnap = await getDoc(monthDocRef);
        const monthData = docSnap.exists() ? docSnap.data() : {};
        
        // Add new weight entry
        const updatedMonthData = {
            ...monthData,
            [day]: weight
        };

        // Calculate new average
        const weights = Object.entries(updatedMonthData)
            .filter(([key, val]) => key !== 'average' && typeof val === 'number')
            .map(([_, val]) => val);
        const average = weights.reduce((sum, val) => sum + val, 0) / weights.length;

        // Create the update object with the nested structure
        const updateData = {
            ...updatedMonthData,
            average: average
        };

        // Use setDoc with merge option to create or update the document
        await setDoc(monthDocRef, updateData, { merge: true });
    }
    catch (error) {
        console.error('Error adding weight progress:', error);
        throw error;
    }
}