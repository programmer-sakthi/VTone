import { doc, updateDoc } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';
import axios from 'axios';
import * as ImageManipulator from 'expo-image-manipulator';

const BACKEND_URL = process.env.BACKEND_URL;
const PLACEHOLDER_IMAGE_URL = `https://res.cloudinary.com/defxi9pxp/image/upload/v1747158189/defaultprofile_lalunz.jpg`;
// Your server endpoint for profile picture uploads
const SERVER_UPLOAD_URL = `${BACKEND_URL}/api/cloudinary/uploadProfilePicture`;
/**
 * Updates the trainer's profile picture and details in Firebase and Cloudinary.
 * @param trainerId The ID of the trainer.
 * @param updatedDetails The updated trainer details, including the profile picture URI.
 * @returns A promise resolving to a success or failure message.
 */
export const editTrainer = async (trainerId: string, updatedDetails: any): Promise<{ success: boolean; message: string }> => {
  try {

    let profilePictureUrl = updatedDetails.profilePicture;
    
    // Debugging: Log the initial profilePictureUrl
    console.log('Initial profilePictureUrl:', profilePictureUrl);
    
    // Check if the profile picture is the placeholder image or a local file URI
    if (!profilePictureUrl) {
      throw new Error('Profile picture URL is undefined.');
    }
    
    if (profilePictureUrl === PLACEHOLDER_IMAGE_URL || profilePictureUrl.startsWith('file://')) {
      // Compress the image before uploading
      const compressedImage = await ImageManipulator.manipulateAsync(
        profilePictureUrl,
        [],
        { compress: 0.8 }
      );
      
      // Debugging: Log the compressed image
      console.log('Compressed Image:', compressedImage);
      
      if (!compressedImage.uri) {
        throw new Error('Compressed image URI is undefined.');
      }
      
      // Extract the file format (e.g., jpg, png) from the URI
      const fileFormat = compressedImage.uri.split('.').pop();
      
      // Debugging: Log the file format
      console.log('File Format:', fileFormat);
      
      if (!fileFormat) {
        throw new Error('File format could not be determined.');
      }
      
      // Create a FormData object to send to your server
      const formData = new FormData();
      
      // Add the image file
      formData.append('profilePicture', {
        uri: compressedImage.uri,
        type: `image/${fileFormat}`,
        name: `${trainerId}.${fileFormat}`,
      } as any);
      
      // Add the userId (your server uses this to set the Cloudinary public_id)
      formData.append('userId', trainerId);
      
      // Debugging: Log the FormData
      console.log('FormData:', formData);
      
      // Send the image to your server endpoint
      const response = await axios.post(SERVER_UPLOAD_URL, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      
      // Debugging: Log the server response
      console.log('Server Response:', response.data);
      
      // Get the uploaded image URL from your server's response
      profilePictureUrl = response.data.url;
    }
    
    // Update the trainer's details in Firebase
    const trainerDocRef = doc(db, 'Trainers', trainerId);
    await updateDoc(trainerDocRef, {
      ...updatedDetails,
      profilePicture: profilePictureUrl,
    });
    
    return { success: true, message: 'Trainer details updated successfully.' };
  } catch (error: any) {
    console.error('Error updating trainer details:', error);
    
    // Debugging: Log the error response from Axios if available
    if (error.response) {
      console.error('Axios Error Response:', error.response.data);
    }
    
    return { success: false, message: 'Error updating trainer details: ' + error.message };
  }
};