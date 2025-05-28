// File: api/drive.ts
// Single-file React Native helper for Google Drive uploads (client-side)

import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { Buffer } from 'buffer';
// 1. Configure Google Sign-In (replace with your webClientId)
GoogleSignin.configure({
  webClientId: '330131797366-jog5ggtfs7lsgkico8tbo1784tiqulmh.apps.googleusercontent.com',
  scopes: ['https://www.googleapis.com/auth/drive.file'],
});

/**
 * Sign in with Google and return the OAuth2 access token
 */
export async function getDriveAccessToken(): Promise<string> {
  await GoogleSignin.hasPlayServices();
  const userInfo = await GoogleSignin.signIn();
  const tokens = await GoogleSignin.getTokens();
  return tokens.accessToken;
}

/**
 * Upload a video file (URI) to the signed-in user's Drive and make it public.
 * @param uri Local file URI (e.g., from react-native-image-picker)
 * @param fileName Desired Drive filename (e.g., 'video.mp4')
 * @param mimeType MIME type (e.g., 'video/mp4')
 * @returns Public view URL for the uploaded video
 */
export async function uploadVideoToDrive(
  uri: string,
  fileName: string,
  mimeType: string
): Promise<string> {
  // 1. Get OAuth token
  const accessToken = await getDriveAccessToken();

  // 2. Fetch file data as blob
  const response = await fetch(uri);
  const blob = await response.blob();
  const arrayBuffer = await blob.arrayBuffer();
  const base64 = Buffer.from(arrayBuffer).toString('base64');

  // 3. Prepare multipart form data
  const boundary = '----RNBoundary' + Date.now();
  let body = '';
  body += `--${boundary}\r\n`;
  body += 'Content-Type: application/json; charset=UTF-8\r\n\r\n';
  body += JSON.stringify({ name: fileName, mimeType }) + '\r\n';
  body += `--${boundary}\r\n`;
  body += `Content-Type: ${mimeType}\r\n`;
  body += 'Content-Transfer-Encoding: base64\r\n\r\n';
  body += base64 + '\r\n';
  body += `--${boundary}--`;

  // 4. Upload via Drive API
  const uploadRes = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': `multipart/related; boundary=${boundary}`,
      },
      body,
    }
  );
  const fileData = await uploadRes.json();

  // 5. Make file public
  await fetch(`https://www.googleapis.com/drive/v3/files/${fileData.id}/permissions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ role: 'reader', type: 'anyone' }),
  });

  // 6. Return public view URL
  return fileData.webViewLink;
}

// Example usage (in your component):
// import { uploadVideoToDrive } from '../api/drive';
// const publicUrl = await uploadVideoToDrive(videoUri, 'test.mp4', 'video/mp4');
