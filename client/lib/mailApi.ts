import axios from 'axios';

export interface MailApiResponse {
  success: boolean;
  message: string;
}

export interface SendMailPayload {
  name: string;
  email: string;
  form_type: string;
  message: string;
  company?: string;
  phone?: string;
  department?: string;
}

export interface ContactMailPayload {
  name: string;
  email: string;
  message: string;
}

export interface SignupMailPayload {
  name: string;
  email: string;
  role: 'employee' | 'employer';
  companyName?: string;
  phone?: string;
  department?: string;
}

export interface ScheduleAssessmentMailPayload {
  candidateName?: string;
  candidateEmail?: string;
  employer: string;
  authorizedSkills: string;
  country: string;
  zipCode: string;
  testingCentre: string;
  date: string;
  time: string;
}

export interface EmployerAssessmentRequestMailPayload {
  candidateName: string;
  candidateEmail: string;
  candidatePhone: string;
  idType: string;
  idNumber?: string;
  resumeName?: string;
  resumeFile?: File | null;
  jobFamily?: string;
  skillsFamily?: string;
  selectedSkills: string[];
  employerName?: string;
  employerEmail?: string;
}

function normalizeOptionalValue(value?: string): string {
  if (!value) {
    return 'Not provided';
  }
  const trimmed = value.trim();
  if (!trimmed) {
    return 'Not provided';
  }
  return trimmed;
}

export function maskIdNumber(idNumber?: string): string {
  if (!idNumber) {
    return 'Not provided';
  }
  const trimmed = idNumber.trim();
  if (!trimmed) {
    return 'Not provided';
  }
  if (trimmed.length <= 4) {
    return '*'.repeat(trimmed.length);
  }
  const maskedPrefix = 'X'.repeat(trimmed.length - 4);
  const lastFour = trimmed.slice(-4);
  return `${maskedPrefix}${lastFour}`;
}

async function postToSendMailApi(
  body: Record<string, unknown>
): Promise<MailApiResponse> {
  try {
    const response = await axios.post<MailApiResponse>('/api/send-mail', body, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
    });

    if (response.data && response.data.success) {
      return {
        success: true,
        message: response.data.message || 'Email sent successfully.',
      };
    } else {
      return {
        success: false,
        message:
          response.data?.message || 'Unable to send email. Please try again.',
      };
    }
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      const responseData = error.response.data as { message?: string } | undefined;
      let message = 'Failed to send email. Please try again.';
      if (responseData && responseData.message) {
        message = responseData.message;
      }
      return {
        success: false,
        message,
      };
    }
    return {
      success: false,
      message: 'Network error while sending email. Please try again.',
    };
  }
}

async function postFormDataToSendMailApi(
  formData: FormData
): Promise<MailApiResponse> {
  try {
    const response = await axios.post<MailApiResponse>(
      '/api/send-mail',
      formData,
      {
        headers: {
          Accept: 'application/json',
        },
      }
    );

    if (response.data && response.data.success) {
      return {
        success: true,
        message: response.data.message || 'Email sent successfully.',
      };
    } else {
      return {
        success: false,
        message:
          response.data?.message || 'Unable to send email. Please try again.',
      };
    }
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      const responseData = error.response.data as { message?: string } | undefined;
      let message = 'Failed to send email. Please try again.';
      if (responseData && responseData.message) {
        message = responseData.message;
      }
      return {
        success: false,
        message,
      };
    }
    return {
      success: false,
      message: 'Network error while sending email. Please try again.',
    };
  }
}

export async function sendMailRequest(
  payload: SendMailPayload
): Promise<MailApiResponse> {
  const { name, email, form_type, message, company, phone, department } =
    payload;

  return postToSendMailApi({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    form_type,
    message: message.trim(),
    company: normalizeOptionalValue(company),
    phone: normalizeOptionalValue(phone),
    department: normalizeOptionalValue(department),
  });
}

export async function sendContactMail(
  payload: ContactMailPayload
): Promise<MailApiResponse> {
  return sendMailRequest({
    name: payload.name,
    email: payload.email,
    form_type: 'Contact Form',
    message: payload.message,
    company: 'Not provided',
    phone: 'Not provided',
    department: 'Not provided',
  });
}

export async function sendSignupConfirmationMail(
  payload: SignupMailPayload
): Promise<MailApiResponse> {
  const { name, email, role, companyName, phone, department } = payload;

  let formType = 'Candidate Registration';
  if (role === 'employer') {
    formType = 'Employer Registration';
  }

  const normalizedCompany = normalizeOptionalValue(companyName);
  const normalizedPhone = normalizeOptionalValue(phone);
  const normalizedDepartment = normalizeOptionalValue(department);

  const detailLines: string[] = [
    `Role: ${role}`,
    `Company: ${normalizedCompany}`,
    `Department: ${normalizedDepartment}`,
    `Phone: ${normalizedPhone}`,
  ];

  return sendMailRequest({
    name,
    email,
    form_type: formType,
    message: detailLines.join(' | '),
    company: normalizedCompany,
    phone: normalizedPhone,
    department: normalizedDepartment,
  });
}

export async function sendScheduleAssessmentMail(
  payload: ScheduleAssessmentMailPayload
): Promise<MailApiResponse> {
  const {
    candidateName,
    candidateEmail,
    employer,
    authorizedSkills,
    country,
    zipCode,
    testingCentre,
    date,
    time,
  } = payload;

  return postToSendMailApi({
    form_type: 'Schedule Assessment',
    candidateName: normalizeOptionalValue(candidateName),
    candidateEmail: candidateEmail ? candidateEmail.trim().toLowerCase() : '',
    employer: employer.trim(),
    authorizedSkills: normalizeOptionalValue(authorizedSkills),
    country: country.trim(),
    zipCode: zipCode.trim(),
    testingCentre: testingCentre.trim(),
    date: date.trim(),
    time: time.trim(),
  });
}

export async function sendEmployerAssessmentRequestMail(
  payload: EmployerAssessmentRequestMailPayload
): Promise<MailApiResponse> {
  const {
    candidateName,
    candidateEmail,
    candidatePhone,
    idType,
    idNumber,
    resumeName,
    resumeFile,
    jobFamily,
    skillsFamily,
    selectedSkills,
    employerName,
    employerEmail,
  } = payload;

  const skillParts: string[] = [];
  if (jobFamily && jobFamily.trim()) {
    skillParts.push(`Job Family: ${jobFamily.trim()}`);
  }
  if (skillsFamily && skillsFamily.trim()) {
    skillParts.push(`Skills Family: ${skillsFamily.trim()}`);
  }
  if (selectedSkills.length > 0) {
    skillParts.push(`Skills: ${selectedSkills.join(', ')}`);
  }

  let combinedSkills = 'Not provided';
  if (skillParts.length > 0) {
    combinedSkills = skillParts.join(' | ');
  }

  const resolvedResumeName = resumeFile ? resumeFile.name : resumeName;

  const formData = new FormData();
  formData.append('form_type', 'Employer Assessment Request');
  formData.append('candidateName', candidateName.trim());
  formData.append('candidateEmail', candidateEmail.trim().toLowerCase());
  formData.append('candidatePhone', candidatePhone.trim());
  formData.append('idType', normalizeOptionalValue(idType));
  formData.append('maskedId', maskIdNumber(idNumber));
  formData.append('resumeName', normalizeOptionalValue(resolvedResumeName));
  formData.append('selectedSkills', combinedSkills);
  formData.append('employerName', normalizeOptionalValue(employerName));
  formData.append(
    'employerEmail',
    employerEmail ? employerEmail.trim().toLowerCase() : ''
  );

  if (resumeFile) {
    formData.append('resume', resumeFile, resumeFile.name);
  }

  return postFormDataToSendMailApi(formData);
}
