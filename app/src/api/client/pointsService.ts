import { 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  increment,
  collection,
  query,
  where,
  getDocs
} from "firebase/firestore";
import { db } from '../../firebase/firebaseConfig';

// Interfaces
interface Client {
  points: number;
}

interface LeaderboardEntry {
  name: string;
  profileImage: string;
  points: number;
}

interface Leaderboard {
  trainerName: string;
  clients: LeaderboardEntry[];
}

// 1) Initialize points on client root doc
export const initPoints = async (clientId: string): Promise<void> => {
  const clientRef = doc(db, 'Clients', clientId);
  const snap = await getDoc(clientRef);
  if (!snap.exists() || snap.data()?.points === undefined) {
    await setDoc(clientRef, { points: 0 }, { merge: true });
  }
};

// 2) Fetch current points
export const getPoints = async (clientId: string): Promise<number> => {
  const clientRef = doc(db, 'Clients', clientId);
  const snap = await getDoc(clientRef);
  if (!snap.exists()) throw new Error('Client not found');
  const data = snap.data() as Partial<Client>;
  return typeof data.points === 'number' ? data.points : 0;
};

// 3) Add (increment) points atomically
export const addPoints = async (
  clientId: string,
  amount: number
): Promise<void> => {
  if (!clientId) throw new Error('Client ID missing');

  const clientRef = doc(db, 'Clients', clientId);

  // Lazy-init points field
  await initPoints(clientId);

  // Atomic increment
  await updateDoc(clientRef, { points: increment(amount) });
};

// 4) Fetch leaderboard for a trainer
export const fetchLeaderboard = async (
  trainerId: string
): Promise<Leaderboard> => {
  if (!trainerId) throw new Error('Trainer ID missing');

  // Get trainer name
  const trainerRef = doc(db, 'Trainers', trainerId);
  const trainerSnap = await getDoc(trainerRef);
  if (!trainerSnap.exists()) throw new Error('Trainer not found');
  const trainerData = trainerSnap.data();
  const trainerName = trainerData?.trainerName || '';

  // Query clients assigned to this trainer
  const clientsCol = collection(db, 'Clients');
  // Adjust field name based on your model: 'trainer' if storing ref, or 'trainerId'
  const clientsQuery = query(
    clientsCol,
    where('trainer', '==', trainerRef)
    // or where('trainerId', '==', trainerId)
  );
  const querySnap = await getDocs(clientsQuery);

  const clients: LeaderboardEntry[] = [];
  querySnap.forEach(docSnap => {
    const data = docSnap.data() as any;
    clients.push({
      name: data.name || '',
      profileImage: data.profileImage || '',
      points: typeof data.points === 'number' ? data.points : 0,
    });
  });

  return { trainerName, clients };
};

// Usage example:
// const leaderboard = await fetchLeaderboard('T001');
// console.log(leaderboard);
