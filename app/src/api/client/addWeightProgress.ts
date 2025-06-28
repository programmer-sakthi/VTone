import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { db } from '../../firebase/firebaseConfig';
import { addPoints } from './pointsService';

interface WeightProgress {
  weight: number;
}

export const addWeightProgress = async (
  clientId: string,
  date: string,
  weight: number
): Promise<void> => {
  if (!clientId) throw new Error('Client ID not found');

  // 1) Fetch or initialize prevWeight from the client's root doc
  const clientDocRef = doc(db, 'Clients', clientId);
  const clientSnap = await getDoc(clientDocRef);
  if (!clientSnap.exists()) {
    throw new Error(`Client ${clientId} does not exist`);
  }
  const clientData = clientSnap.data() as any;
  // if prevWeight isn't set yet, fall back to their 'weight' field
  const prevWeight: number = clientData.prevWeight ?? clientData.weight;

  // 2) If they've lost at least 0.5 kg, award 50 points and update prevWeight
  if (prevWeight - weight >= 0.5) {
    await addPoints(clientId, 50);
    await setDoc(clientDocRef, { prevWeight: weight }, { merge: true });
  } else if (clientData.prevWeight === undefined) {
    // first time only: set prevWeight so we don't re‐award next time
    await setDoc(clientDocRef, { prevWeight: clientData.weight }, { merge: true });
  }

  // 3) Now continue with your original month‐doc write
  const dateObj = new Date(date);
  const monthYear = dateObj
    .toLocaleString('default', { month: 'long', year: 'numeric' })
    .toLowerCase();
  const day = dateObj.getDate().toString();
  const monthDocRef = doc(db, 'Clients', clientId, 'WeightProgress', monthYear);

  // fetch existing month data
  const monthSnap = await getDoc(monthDocRef);
  const monthData = monthSnap.exists() ? monthSnap.data()! : {};

  // add/update today's weight
  const updatedMonthData = { ...monthData, [day]: weight };

  // recompute average
  const weights = Object.entries(updatedMonthData)
    .filter(([k, v]) => k !== 'average' && typeof v === 'number')
    .map(([, v]) => v as number);
  const average = weights.reduce((sum, v) => sum + v, 0) / weights.length;

  // write back with merge
  await setDoc(monthDocRef, { ...updatedMonthData, average }, { merge: true });

  // 4) Check if current date is later than weightLastUpdated and update client weight
  const weightLastUpdated = clientData.weightLastUpdated;
  const currentDate = new Date(date);
  const lastUpdatedDate = weightLastUpdated ? new Date(weightLastUpdated) : null;
  
  const shouldUpdateWeight = !lastUpdatedDate || currentDate >= lastUpdatedDate;
  
  if (shouldUpdateWeight) {
    await updateDoc(clientDocRef, { 
      weight: weight,
      weightLastUpdated: date 
    });
  }
};
