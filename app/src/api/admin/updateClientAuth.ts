import {
  getAuth,
  signInWithEmailAndPassword,
  deleteUser,
  createUserWithEmailAndPassword,
} from 'firebase/auth';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';

/**
 * Updates a client's email and password in Firebase Auth and Firestore.
 * Signs in as the client, deletes the old user, creates a new user, and updates Firestore.
 * Returns { success, message }
 */
export const updateClientAuth = async (
  clientId: string,
  oldEmail: string,
  oldPassword: string,
  newEmail: string,
  newPassword: string
): Promise<{ success: boolean; message: string }> => {
  try {
    const auth = getAuth();

    // 1. Sign in as the client
    await signInWithEmailAndPassword(auth, oldEmail, oldPassword);

    // 2. Delete the existing user from authentication
    if (auth.currentUser) {
      await deleteUser(auth.currentUser);
    }

    await signInWithEmailAndPassword(auth, process.env.adminEmail, process.env.admin_password);

    // 3. Create a new user with the new email and password
    await createUserWithEmailAndPassword(auth, newEmail, newPassword);

    // 4. Update the Firestore document with new credentials
    const clientRef = doc(db, 'Clients', clientId);
    await updateDoc(clientRef, {
      email: newEmail,
      password: newPassword,
    });

    return { success: true, message: 'Account details updated in Authentication and Firestore!' };
  } catch (error: any) {
    console.error('Error updating client auth:', error);
    return { success: false, message: error.message || 'Failed to update account details.' };
  }
};
