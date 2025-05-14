import { doc, updateDoc } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';
import axios from 'axios';
import * as ImageManipulator from 'expo-image-manipulator';

const CLOUDINARY_CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME;
const CLOUDINARY_UPLOAD_URL = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`;
const CLOUDINARY_PRESET = process.env.CLOUDINARY_UPLOAD_PRESET;
const PLACEHOLDER_IMAGE_URL = `https://res.cloudinary.com/defxi9pxp/image/upload/v1747158189/defaultprofile_lalunz.jpg`;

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
      const compressedImage = await ImageManipulator.manipulateAsync(profilePictureUrl, [], { compress: 0.8 });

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

      // Upload the image to Cloudinary with overwrite enabled
      const formData = new FormData();
      formData.append('file', {
        uri: compressedImage.uri,
        type: `image/${fileFormat}`,
        name: `${trainerId}.${fileFormat}`, // Ensure the name is properly set
      } as any);
      formData.append('upload_preset', CLOUDINARY_PRESET);
      formData.append('folder', 'vtone/profilePictures/');
      formData.append('public_id', trainerId); // Use trainerId as the public ID
      formData.append('overwrite', 'true'); // Enable overwrite to replace existing image

      // Debugging: Log the FormData
      console.log('FormData:', formData);

      const response = await axios.post(CLOUDINARY_UPLOAD_URL, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      // Debugging: Log the Cloudinary response
      console.log('Cloudinary Response:', response.data);

      // Get the uploaded image URL from Cloudinary
      profilePictureUrl = response.data.secure_url;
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