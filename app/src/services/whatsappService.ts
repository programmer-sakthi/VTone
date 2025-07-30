import axios from 'axios';

interface WhatsAppMessage {
  phone: string;
  name: string;
  dueDate: string;
  planType: string;
  daysOverdue?: number;
}

// WhatsApp API Configuration
const whatsappConfig = {
  phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID,
  apiVersion: 'v22.0',
  apiToken: process.env.WHATSAPP_API_TOKEN,
};

console.log('whatsappConfig');
console.log(whatsappConfig);

const WHATSAPP_API_URL = `https://graph.facebook.com/${whatsappConfig.apiVersion}/${whatsappConfig.phoneNumberId}/messages`;

// Error codes from WhatsApp API
const ERROR_CODES = {
  PHONE_NOT_IN_ALLOWED_LIST: 131030,
  TEMPLATE_NOT_FOUND: 132001,
  TOKEN_EXPIRED: 190,
};

export const sendFeeReminder = async (messageData: WhatsAppMessage) => {
  try {
    const { phone, name, dueDate, planType, daysOverdue } = messageData;

    // Format phone number to ensure it includes country code
    const formattedPhone = phone.startsWith('+') ? phone : `+91${phone}`;

    // Determine which template to use based on fee status
    const templateName = daysOverdue && daysOverdue > 0 ? 'fee_payment_overdue' : 'fee_payment_due';

    // Debug log
    console.log('Preparing to send WhatsApp message:', {
      to: formattedPhone,
      template: templateName,
      parameters: {
        name,
        planType: planType.toLowerCase(),
        dueDate,
        daysOverdue: daysOverdue || 'N/A',
      },
    });

    const payload = {
      messaging_product: 'whatsapp',
      to: formattedPhone,
      type: 'template',
      template: {
        name: templateName,
        language: {
          code: 'en',
        },
        components: [
          {
            type: 'body',
            parameters: [
              { type: 'text', text: name }, // John
              { type: 'text', text: planType.toLowerCase() }, // monthly
              { type: 'text', text: daysOverdue ? `${daysOverdue}` : '' }, // 30
              { type: 'text', text: dueDate }, // April 1, 2024
            ],
          },
        ],
      },
    };

    // Debug log
    console.log('Sending request to WhatsApp API:', {
      url: WHATSAPP_API_URL,
      hasToken: !!whatsappConfig.apiToken,
      payload,
    });

    const response = await axios.post(WHATSAPP_API_URL, payload, {
      headers: {
        Authorization: `Bearer ${whatsappConfig.apiToken}`,
        'Content-Type': 'application/json',
      },
    });

    console.log('WhatsApp API Response:', response.data);

    return {
      success: true,
      data: response.data,
      message: `Message sent successfully using ${templateName} template.`,
    };
  } catch (error: any) {
    // Detailed error logging
    console.error('WhatsApp API Error:', {
      message: error.message,
      response: error.response
        ? {
            status: error.response.status,
            statusText: error.response.statusText,
            data: error.response.data,
            error: error.response.data?.error,
          }
        : 'No response data',
      request: {
        url: WHATSAPP_API_URL,
        hasToken: !!whatsappConfig.apiToken,
      },
    });

    // Check for specific error codes
    const errorCode = error.response?.data?.error?.code;
    let errorMessage = error.response?.data?.error?.message || error.message;
    const currentTemplate =
      messageData.daysOverdue && messageData.daysOverdue > 0
        ? 'fee_payment_overdue'
        : 'fee_payment_due';

    if (errorCode === ERROR_CODES.TOKEN_EXPIRED) {
      errorMessage = 'WhatsApp API token has expired. Please update the token.';
    } else if (errorCode === ERROR_CODES.PHONE_NOT_IN_ALLOWED_LIST) {
      errorMessage = `Phone number ${messageData.phone} needs to be added to the test numbers list in WhatsApp Business API.`;
    } else if (errorCode === ERROR_CODES.TEMPLATE_NOT_FOUND) {
      errorMessage = `The template "${currentTemplate}" is not available. Please check template name in WhatsApp Business Manager.`;
    }

    return {
      success: false,
      error: errorMessage,
      details: error.response?.data,
      errorCode,
    };
  }
};

export const sendOtpMessage = async ({ phone, otp }: { phone: string; otp: string }) => {
  try {
    const formattedPhone = phone.startsWith('+') ? phone : `+91${phone}`;
    const templateName = 'phone_otp';

    // Debug log for request parameters
    console.log('Sending OTP message with params:', {
      phone: formattedPhone,
      code: otp,
      templateName,
    });

    const payload = {
      messaging_product: 'whatsapp',
      to: formattedPhone,
      type: 'template',
      template: {
        name: templateName,
        language: {
          code: 'en_US',
        },
        components: [
          {
            type: 'body',
            parameters: [
              {
                type: 'text',
                text: otp.toString(),
              },
            ],
          },
          {
            type: 'button',
            sub_type: 'url',
            index: '0',
            parameters: [
              {
                type: 'text',
                text: otp.toString(),
              },
            ],
          },
        ],
      },
    };

    // Debug log for full payload
    console.log('WhatsApp API Request Payload:', JSON.stringify(payload, null, 2));

    // Debug log for API configuration
    console.log('WhatsApp API Config:', {
      url: WHATSAPP_API_URL,
      token: whatsappConfig.apiToken ? 'Present' : 'Missing',
      phoneNumberId: whatsappConfig.phoneNumberId,
      apiVersion: whatsappConfig.apiVersion,
    });

    const response = await axios.post(WHATSAPP_API_URL, payload, {
      headers: {
        Authorization: `Bearer ${whatsappConfig.apiToken}`,
        'Content-Type': 'application/json',
      },
    });

    console.log('WhatsApp API Response:', response.data);

    return {
      success: true,
      data: response.data,
      message: 'OTP sent successfully via WhatsApp.',
    };
  } catch (error: any) {
    // Detailed error logging
    const errorDetails = error.response?.data?.error || {};
    console.error('WhatsApp API Error Details:', {
      code: errorDetails.code,
      message: errorDetails.message,
      type: errorDetails.type,
      errorData: errorDetails.error_data,
      fbtrace_id: errorDetails.fbtrace_id,
      rawError: error.response?.data,
    });

    console.error('WhatsApp API Error:', {
      message: error.message,
      response: error.response
        ? {
            status: error.response.status,
            statusText: error.response.statusText,
            data: error.response.data,
            error: error.response.data?.error,
          }
        : 'No response data',
      request: {
        url: WHATSAPP_API_URL,
        hasToken: !!whatsappConfig.apiToken,
        payload: error.config?.data,
      },
    });

    return {
      success: false,
      error: error.response?.data?.error?.message || error.message,
      details: error.response?.data,
      errorCode: error.response?.data?.error?.code,
    };
  }
};
