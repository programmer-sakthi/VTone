import { doc, getDoc } from "firebase/firestore";
import { db } from '../../firebase/firebaseConfig';

interface WeightProgressData {
    [key: string]: number;
    average: number;
}


// monthkey example - may 2025 ( incl. space and case sensitive)
export const fetchWeightProgress = async (clientId: string, monthKey: string): Promise<WeightProgressData | null> => {
    try {
        if (!clientId) {
            throw new Error('Client ID not found');
        }

        if (!monthKey) {
            throw new Error('Month key is required');
        }

        
        const monthDocRef = doc(db, 'Clients', clientId, 'WeightProgress', monthKey.toLowerCase());
        
        const docSnap = await getDoc(monthDocRef);
        
        if (!docSnap.exists()) {
            return null;
        }

        return docSnap.data() as WeightProgressData;
    }
    catch (error) {
        console.error('Error fetching weight progress:', error);
        throw error;
    }
}
