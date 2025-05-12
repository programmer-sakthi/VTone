import axios from 'axios';
import FormData from 'form-data';

const CLOUDINARY_URL = 'https://api.cloudinary.com/v1_1/defxi9pxp/image/upload';
const CLOUDINARY_UPLOAD_PRESET = 'vtone_unsigned'; 

export const updateClientProfilePicture = async (fileUri: string) => {
  try {
    
    const formData = new FormData();
    formData.append('file', {
      uri: fileUri,
      type: 'image/jpeg', // You can dynamically set this based on file type
      name: 'profile.jpg', // Optional: Name of the file
    });
    formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);

    // Send the request to Cloudinary
    const response = await axios.post(CLOUDINARY_URL, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    // Get the uploaded image URL
    const imageUrl = response.data.secure_url;
    return imageUrl;
  } catch (error) {
    console.error('Error uploading image:', error);
    throw new Error('Failed to upload image');
  }
};
