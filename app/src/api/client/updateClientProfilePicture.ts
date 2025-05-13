import axios from 'axios';

export const updateClientProfilePicture = async (fileUri: string, userId: string): Promise<string> => {
  try {
    const formData = new FormData();
    
    
    formData.append('profilePicture', {
      uri: fileUri,
      type: 'image/jpeg', // or 'image/png'
      name: 'profile.jpg',
    } as any);     
    formData.append('userId', userId);
    
    console.log('Adding file to FormData:', {
      uri: fileUri,
      type: 'image/jpeg',
      name: 'profile.jpg'
    });
    
    
    
    const response = await axios.post(
      `${process.env.BACKEND_URL}/api/cloudinary/uploadProfilePicture`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    
    return response.data.url;
  } catch (error) {
    console.error('Error uploading image:', error);
    throw new Error('Failed to upload image');
  }
};