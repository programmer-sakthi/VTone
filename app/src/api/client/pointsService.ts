import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  increment,
  collection,
  query,
  where,
  getDocs,
  DocumentReference,
  DocumentSnapshot,
  QueryDocumentSnapshot,
} from 'firebase/firestore';
import { db } from '../../firebase/firebaseConfig';

// Interfaces
export interface Client {
  points: number;
  isPublic?: boolean;
}

export interface LeaderboardEntry {
  name: string;
  profileImage: string;
  points: number;
  isPublic: boolean;
  id?: string;
}

export interface Leaderboard {
  trainerName: string;
  clients: LeaderboardEntry[];
}

// 1) Initialize client doc with points and isPublic default
export const initClient = async (clientId: string): Promise<void> => {
  const clientRef = doc(db, 'Clients', clientId);
  const snap = await getDoc(clientRef);
  if (!snap.exists() || snap.data()?.points === undefined || snap.data()?.isPublic === undefined) {
    await setDoc(
      clientRef,
      {
        points: snap.data()?.points ?? 0,
        isPublic: snap.data()?.isPublic ?? false,
      },
      { merge: true }
    );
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
export const addPoints = async (clientId: string, amount: number): Promise<void> => {
  if (!clientId) throw new Error('Client ID missing');
  const clientRef = doc(db, 'Clients', clientId);

  // Ensure fields exist
  await initClient(clientId);
  console.log('am');

  // Atomic increment
  await updateDoc(clientRef, { points: increment(amount) });
};

// 4) Set public visibility for leaderboard
export const setPublicStatus = async (clientId: string, isPublic: boolean): Promise<void> => {
  if (!clientId) throw new Error('Client ID missing');
  const clientRef = doc(db, 'Clients', clientId);

  // Ensure fields exist
  await initClient(clientId);

  await updateDoc(clientRef, { isPublic });
};

// 5) Fetch public status flag
export const getPublicStatus = async (clientId: string): Promise<boolean> => {
  const clientRef = doc(db, 'Clients', clientId);
  const snap = await getDoc(clientRef);
  if (!snap.exists()) throw new Error('Client not found');
  const data = snap.data() as Partial<Client>;
  return typeof data.isPublic === 'boolean' ? data.isPublic : false;
};

// 6) Fetch leaderboard for a trainer, showing points only if isPublic=true
export const fetchLeaderboard = async (trainerRef: DocumentReference): Promise<Leaderboard> => {
  if (!trainerRef) throw new Error('Trainer reference missing');

  // Retrieve trainer document
  const trainerSnap: DocumentSnapshot = await getDoc(trainerRef);
  if (!trainerSnap.exists()) throw new Error('Trainer not found');

  const trainerData = trainerSnap.data() as { trainerName?: string };
  const trainerName = trainerData.trainerName || '';

  // Query clients collection by trainer reference
  const clientsCol = collection(db, 'Clients');
  const clientsQuery = query(
    clientsCol,
    where('trainer', '==', trainerRef)
    // Optional: order by points descending
    // orderBy('points', 'desc')
  );
  const querySnap = await getDocs(clientsQuery);

  // Build clients list
  const clients: LeaderboardEntry[] = [];
  querySnap.forEach((docSnap: QueryDocumentSnapshot) => {
    const data = docSnap.data() as Partial<Client & Omit<LeaderboardEntry, 'points' | 'isPublic'>>;
    const isPublic = typeof data.isPublic === 'boolean' ? data.isPublic : false;
    if (isPublic) {
      clients.push({
        name: data.name || '',
        profileImage: data.profileImage || '',
        isPublic,
        points: data.points || 0,
        id: data.id,
      });
    }
  });
  console.log(trainerName,clients)
  return { trainerName, clients };
};

// 7) Fetch position of a client in the public leaderboard
export const getClientPosition = async (
  trainerRef: DocumentReference,
  clientId: string
): Promise<number | null> => {
  if (!trainerRef) throw new Error('Trainer reference missing');
  const isPublic = getPublicStatus(clientId);

  // Get full leaderboard
  const { clients } = await fetchLeaderboard(trainerRef);
 
  // Sort public clients by points descending
  const sorted = clients.filter((c) => c.isPublic).sort((a, b) => b.points - a.points);
  console.log(sorted);

  // Find index of client
  const index = sorted.findIndex((c) => c.id === clientId);
  return index >= 0 ? index + 1 : null; // 1-based rank, or null if not found
};

// Usage examples
// await initClient('C123');
// await addPoints('C123', 10);
// await setPublicStatus('C123', true);
// const isPublic = await getPublicStatus('C123');
// const leaderboard = await fetchLeaderboard(doc(db, 'Trainers', 'T001'));
// const rank = await getClientPosition(doc(db, 'Trainers', 'T001'), 'C123');
// console.log('Rank:', rank);
