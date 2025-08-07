import { doc, updateDoc } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';

interface notification {
  notificationSent : boolean;
}

export const updateNotificationSent = async (clientId: string, sent: notification): Promise<void> => {
  try {
    const clientRef = doc(db, 'Clients', clientId);
    await updateDoc(clientRef, {
      notificationSent : sent.notificationSent
    });
  } catch (error) {
    console.error('Error updating notificationSent', error);
    throw error;
  }
};
