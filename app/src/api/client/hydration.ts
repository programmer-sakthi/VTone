import AsyncStorage from "@react-native-async-storage/async-storage";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { db } from "~/firebase/firebaseConfig";

interface HydrationData {
    glassCount: number;
    targetGlassCount: number;
    date: string;
}

export const addHydration = async (glassCount: number,targetGlassCount: number) => {
    const clientId = await AsyncStorage.getItem('userId');
    if (!clientId) throw new Error('Client ID not found');

    const clientRef = doc(db, 'Clients', clientId);
    const clientSnap = await getDoc(clientRef);

    const today = new Date().toISOString().split('T')[0];

    console.log("addHydration called with values" + today + glassCount + targetGlassCount ) 

    await updateDoc(clientRef, {
        'Hydration': {
            glassCount,
            targetGlassCount,
            date: today,
        },
    });
};


export const fetchHydration = async () : Promise<HydrationData> => {
    const clientId = await AsyncStorage.getItem('userId');
    if (!clientId) throw new Error('Client ID not found');

    const clientRef = doc(db, 'Clients', clientId);
    const clientSnap = await getDoc(clientRef);
    console.log("hello");

    const today = new Date().toISOString().split('T')[0];

    if (clientSnap.exists()) {
        const hydrationData = clientSnap.data().Hydration;
        if (hydrationData && hydrationData.date === today) {
            return hydrationData;
        } else {
            // Date doesn't match or no hydration data exists
            const newHydrationData = {
                glassCount: 0,
                targetGlassCount: hydrationData?.targetGlassCount ?? 16,
                date: today
            };

            await updateDoc(clientRef, {
                'Hydration': newHydrationData
            });

            return newHydrationData;
        }
    }

    // Document doesn't exist
    const defaultHydrationData = {
        glassCount: 0,
        targetGlassCount: 16,
        date: today
    };

    await updateDoc(clientRef, {
        'Hydration': defaultHydrationData
    });

    return defaultHydrationData;


};