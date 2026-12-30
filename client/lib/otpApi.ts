import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export type OtpPurpose =
  | 'signup'
  | 'forgot_password'
  | 'login'
  | 'email_change';

export interface OtpApiResponse {
  success: boolean;
  message: string;
  expiresInSeconds?: number;
}

const getApiBaseUrl = (): string => {
  if (!API_BASE_URL) {
    throw new Error('NEXT_PUBLIC_API_URL is missing in client/.env');
  }
  return API_BASE_URL;
};

export const sendEmailOtp = async (
  email: string,
  purpose: OtpPurpose = 'signup'
): Promise<OtpApiResponse> => {
  try {
    const baseUrl = getApiBaseUrl();
    const response = await axios.post<OtpApiResponse>(
      `${baseUrl}/api/otp/send-otp`,
      {
        email: email.trim().toLowerCase(),
        purpose,
      }
    );
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      const responseData = error.response.data;
      let message = 'Failed to send OTP';
      if (responseData && responseData.message) {
        message = responseData.message;
      }
      return {
        success: false,
        message,
      };
    }
    if (error instanceof Error && error.message.includes('NEXT_PUBLIC_API_URL')) {
      return {
        success: false,
        message: error.message,
      };
    }
    return {
      success: false,
      message: 'Unable to reach server. Check if backend is running.',
    };
  }
};

export const verifyEmailOtp = async (
  email: string,
  otp: string,
  purpose: OtpPurpose = 'signup'
): Promise<OtpApiResponse> => {
  try {
    const baseUrl = getApiBaseUrl();
    const response = await axios.post<OtpApiResponse>(
      `${baseUrl}/api/otp/verify-otp`,
      {
        email: email.trim().toLowerCase(),
        otp: otp.trim(),
        purpose,
      }
    );
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      const responseData = error.response.data;
      let message = 'OTP verification failed';
      if (responseData && responseData.message) {
        message = responseData.message;
      }
      return {
        success: false,
        message,
      };
    }
    if (error instanceof Error && error.message.includes('NEXT_PUBLIC_API_URL')) {
      return {
        success: false,
        message: error.message,
      };
    }
    return {
      success: false,
      message: 'Unable to reach server. Check if backend is running.',
    };
  }
};
