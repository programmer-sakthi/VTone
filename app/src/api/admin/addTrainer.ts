import { auth, db } from '../../Firebase/FirebaseConfig'; // Import Firebase instances
import { createUserWithEmailAndPassword, sendEmailVerification } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';

interface AddUserProps {
  email: string;
  password: string;
  role: 'admin' | 'client' | 'trainer';
  name: string;
  phone: string;
  profilePicture?: string; // Optional field
}

export const addUser = async (userData: AddUserProps): Promise<void> => {
  const { email, password, role, name, phone, profilePicture } = userData;

  try {
    // Step 1: Create the user in Firebase Authentication
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Step 2: Send email verification
    await sendEmailVerification(user);
    console.log('Verification email sent to:', email);

    // Step 3: Add user details to the Firestore 'users' collection
    // Use user.uid as the document name
    const userDocRef = doc(db, 'users', user.uid);
    await setDoc(userDocRef, {
      uid: user.uid, // Document ID matches the user's UID
      email,
      role,
      name,
      phone,
      profilePicture: profilePicture || '', // Default to an empty string if not provided
      createdAt: serverTimestamp(), // Use Firestore's server timestamp
    });

    console.log('User added successfully to Firestore and Authentication');
  } catch (error: any) {
    console.error('Error adding user:', error.message);
    throw new Error(error.message); // Re-throw the error for further handling
  }
};