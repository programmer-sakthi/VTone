import axios from 'axios';

interface WhatsAppMessage {
  phone: string;
  name: string;
  dueDate: string;
  planType: string;
  daysOverdue?: number;
}

// Update these with your actual values from Meta Developer Dashboard
const PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID || '665399519990951';
const API_VERSION = 'v22.0';
const WHATSAPP_API_URL = `https://graph.facebook.com/${API_VERSION}/${PHONE_NUMBER_ID}/messages`;
const WHATSAPP_API_TOKEN = process.env.WHATSAPP_API_TOKEN;

// Error codes from WhatsApp API
const ERROR_CODES = {
  PHONE_NOT_IN_ALLOWED_LIST: 131030,
  TEMPLATE_NOT_FOUND: 132001,
  // Add more error codes as needed
};

export const sendFeeReminder = async (messageData: WhatsAppMessage) => {
  try {
    const { phone } = messageData;
    
    // Format phone number to ensure it includes country code
    const formattedPhone = phone.startsWith('+') ? phone : `+91${phone}`;
    
    // Using hello_world template until custom templates are approved
    const payload = {
      messaging_product: 'whatsapp',
      to: formattedPhone,
      type: 'template',
      template: {
        name: 'hello_world',
        language: {
          code: 'en_US'
        }
      }
    };

    // Log the request details for debugging
    console.log('WhatsApp API Request:', {
      url: WHATSAPP_API_URL,
      token: WHATSAPP_API_TOKEN ? 'Present' : 'Missing',
      payload
    });

    const response = await axios.post(
      WHATSAPP_API_URL,
      payload,
      {
        headers: {
          'Authorization': `Bearer ${WHATSAPP_API_TOKEN}`,
          'Content-Type': 'application/json'
        }
      }
    );

    console.log('WhatsApp API Response:', response.data);

    return {
      success: true,
      data: response.data,
      message: 'Test message sent successfully using hello_world template. Custom templates will be used once approved.'
    };
  } catch (error: any) {
    // Enhanced error logging
    console.error('WhatsApp API Error Details:', {
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
      headers: error.response?.headers,
      config: {
        url: error.config?.url,
        method: error.config?.method,
        data: error.config?.data,
      }
    });

    // Check for specific error codes
    const errorCode = error.response?.data?.error?.code;
    let errorMessage = error.response?.data?.error?.message || error.message;

    if (errorCode === ERROR_CODES.PHONE_NOT_IN_ALLOWED_LIST) {
      errorMessage = `Phone number ${messageData.phone} needs to be added to the test numbers list in WhatsApp Business API. Please add this number in your Meta Developer Console.`;
    } else if (errorCode === ERROR_CODES.TEMPLATE_NOT_FOUND) {
      errorMessage = `The hello_world template is not available. Please make sure you have access to the default templates in WhatsApp Business Manager.`;
    }

    return {
      success: false,
      error: errorMessage,
      details: error.response?.data,
      errorCode
    };
  }
}; 