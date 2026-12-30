import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export interface MailApiResponse {
  success: boolean;
  message: string;
}

export interface ContactMailPayload {
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
}

export interface WelcomeMailPayload {
  email: string;
  name: string;
  role?: 'employee' | 'employer';
}

export interface PasswordChangedMailPayload {
  email: string;
  name?: string;
}

export interface AssessmentInviteMailPayload {
  email: string;
  candidateName: string;
  assessmentTitle: string;
  companyName?: string;
  assessmentLink?: string;
  deadline?: string;
}

export interface AssessmentStatusMailPayload {
  email: string;
  recipientName: string;
  assessmentTitle: string;
  statusType: 'submitted' | 'report_ready';
  dashboardLink?: string;
}

const getApiBaseUrl = (): string => {
  if (!API_BASE_URL) {
    throw new Error('NEXT_PUBLIC_API_URL is missing in client/.env');
  }
  return API_BASE_URL;
};

const postMailRequest = async <T>(
  endpoint: string,
  payload: T,
  fallbackError: string
): Promise<MailApiResponse> => {
  try {
    const baseUrl = getApiBaseUrl();
    const response = await axios.post<MailApiResponse>(
      `${baseUrl}/api/mail/${endpoint}`,
      payload
    );
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      const responseData = error.response.data;
      let message = fallbackError;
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

export const sendContactMail = async (
  payload: ContactMailPayload
): Promise<MailApiResponse> => {
  return postMailRequest('contact', payload, 'Failed to send contact message');
};

export const sendWelcomeMail = async (
  payload: WelcomeMailPayload
): Promise<MailApiResponse> => {
  return postMailRequest('welcome', payload, 'Failed to send welcome email');
};

export const sendPasswordChangedMail = async (
  payload: PasswordChangedMailPayload
): Promise<MailApiResponse> => {
  return postMailRequest(
    'password-changed',
    payload,
    'Failed to send password changed alert'
  );
};

export const sendAssessmentInviteMail = async (
  payload: AssessmentInviteMailPayload
): Promise<MailApiResponse> => {
  return postMailRequest(
    'assessment-invite',
    payload,
    'Failed to send assessment invitation'
  );
};

export const sendAssessmentStatusMail = async (
  payload: AssessmentStatusMailPayload
): Promise<MailApiResponse> => {
  return postMailRequest(
    'assessment-status',
    payload,
    'Failed to send assessment status notification'
  );
};
