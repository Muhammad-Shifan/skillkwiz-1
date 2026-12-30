import fs from 'fs';
import path from 'path';
import type { Attachment } from 'nodemailer/lib/mailer';

export interface EmailTemplateResult {
  subject: string;
  html: string;
  attachments: Attachment[];
}

export interface SubmissionTemplateParams {
  name: string;
  email: string;
  formType: string;
  message: string;
  company?: string;
  phone?: string;
  department?: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatOptionalField(value?: string): string {
  if (!value) {
    return 'Not provided';
  }
  const trimmed = value.trim();
  if (!trimmed) {
    return 'Not provided';
  }
  return trimmed;
}

function getLogoAttachment(): {
  attachments: Attachment[];
  logoMarkup: string;
} {
  const pngPath = path.join(process.cwd(), 'public', 'logo.png');
  const svgPath = path.join(process.cwd(), 'public', 'logo.svg');
  const attachments: Attachment[] = [];

  if (fs.existsSync(pngPath)) {
    attachments.push({
      filename: 'logo.png',
      content: fs.readFileSync(pngPath),
      cid: 'skillkwiz-logo',
      contentType: 'image/png',
      contentDisposition: 'inline',
    });
    return {
      attachments,
      logoMarkup:
        '<img src="cid:skillkwiz-logo" alt="SkillKwiz" style="max-height: 48px; width: auto; display: block; margin: 0 auto;" />',
    };
  } else if (fs.existsSync(svgPath)) {
    attachments.push({
      filename: 'logo.svg',
      content: fs.readFileSync(svgPath),
      cid: 'skillkwiz-logo',
      contentType: 'image/svg+xml',
      contentDisposition: 'inline',
    });
    return {
      attachments,
      logoMarkup:
        '<img src="cid:skillkwiz-logo" alt="SkillKwiz" style="max-height: 48px; width: auto; display: block; margin: 0 auto;" />',
    };
  } else {
    return {
      attachments,
      logoMarkup: `
        <div style="font-size: 24px; font-weight: 800; color: #0B3B8C;">
          Skill<span style="color: #F0386B;">Kwiz</span>
        </div>
        <div style="font-size: 12px; color: #6B7280; margin-top: 6px;">
          How much do you know?
        </div>
      `,
    };
  }
}

function buildEmailShell(logoMarkup: string, bodyHtml: string): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
<body style="margin: 0; padding: 0; background-color: #F3F6FB; font-family: Arial, Helvetica, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #F3F6FB; padding: 32px 12px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width: 560px; background-color: #FFFFFF; border: 1px solid #BFDBFE; border-radius: 12px; overflow: hidden;">
          <tr>
            <td align="center" style="padding: 26px 24px 20px; border-bottom: 1px solid #E5E7EB;">
              ${logoMarkup}
            </td>
          </tr>
          <tr>
            <td style="padding: 28px 28px 24px; color: #111827;">
              ${bodyHtml}
            </td>
          </tr>
          <tr>
            <td align="center" style="background-color: #F9FAFB; padding: 16px 24px; border-top: 1px solid #E5E7EB;">
              <p style="margin: 0; font-size: 12px; color: #6B7280;">
                &copy; ${new Date().getFullYear()} SkillKwiz. All rights reserved.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;
}

export function userConfirmationTemplate(
  params: SubmissionTemplateParams
): EmailTemplateResult {
  const { name, formType, message } = params;
  const { attachments, logoMarkup } = getLogoAttachment();
  const safeName = escapeHtml(name.trim() || 'there');
  const safeFormType = escapeHtml(formType);
  const safeMessage = escapeHtml(formatOptionalField(message));

  let heading = 'Thank you for connecting with SkillKwiz!';
  let intro =
    'We have received your submission successfully. Our team will review your details and get back to you shortly.';

  if (formType === 'Candidate Registration') {
    heading = `Welcome to SkillKwiz, ${safeName}!`;
    intro =
      'Your Candidate Registration has been received. You can now schedule skill assessments at certified testing centres and showcase verified results to top employers.';
  } else if (formType === 'Employer Registration') {
    heading = `Welcome to SkillKwiz, ${safeName}!`;
    intro =
      'Your Employer Registration has been received. You can now request authenticated skill assessments for candidates and review verified reports.';
  }

  const bodyHtml = `
    <h2 style="margin: 0 0 12px; font-size: 20px; color: #0B3B8C;">
      ${heading}
    </h2>
    <p style="margin: 0 0 16px; font-size: 14px; line-height: 1.6; color: #374151;">
      Hi ${safeName}, ${intro}
    </p>
    <div style="background-color: #EDF3FC; border: 1px solid #BFDBFE; border-left: 4px solid #0B3B8C; border-radius: 8px; padding: 14px 16px; margin: 18px 0;">
      <div style="font-size: 12px; font-weight: bold; color: #0B3B8C; margin-bottom: 6px;">
        Submission Type: ${safeFormType}
      </div>
      <div style="font-size: 13px; line-height: 1.6; color: #1E293B; white-space: pre-wrap;">${safeMessage}</div>
    </div>
    <p style="margin: 0; font-size: 13px; line-height: 1.6; color: #6B7280;">
      Best regards,<br />
      <strong style="color: #F0386B;">Team SkillKwiz</strong>
    </p>
  `;

  return {
    subject: `Thank you for your ${formType} - SkillKwiz`,
    html: buildEmailShell(logoMarkup, bodyHtml),
    attachments,
  };
}

export function adminNotificationTemplate(
  params: SubmissionTemplateParams
): EmailTemplateResult {
  const { name, email, formType, message, company, phone, department } = params;
  const { attachments, logoMarkup } = getLogoAttachment();

  const safeName = escapeHtml(name.trim());
  const safeEmail = escapeHtml(email.trim().toLowerCase());
  const safeFormType = escapeHtml(formType);
  const safeCompany = escapeHtml(formatOptionalField(company));
  const safePhone = escapeHtml(formatOptionalField(phone));
  const safeDepartment = escapeHtml(formatOptionalField(department));
  const safeMessage = escapeHtml(formatOptionalField(message));

  const bodyHtml = `
    <h2 style="margin: 0 0 12px; font-size: 20px; color: #0B3B8C;">
      New SkillKwiz Submission
    </h2>
    <p style="margin: 0 0 16px; font-size: 14px; line-height: 1.6; color: #374151;">
      A new <strong>${safeFormType}</strong> submission was received on SkillKwiz.
    </p>
    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse: collapse; margin: 14px 0; font-size: 13px; color: #1E293B; border: 1px solid #BFDBFE; border-radius: 8px; overflow: hidden;">
      <tr style="background-color: #EDF3FC;">
        <td style="padding: 10px 12px; font-weight: bold; width: 130px; color: #0B3B8C; border-bottom: 1px solid #BFDBFE;">Form Type</td>
        <td style="padding: 10px 12px; border-bottom: 1px solid #BFDBFE;">${safeFormType}</td>
      </tr>
      <tr>
        <td style="padding: 10px 12px; font-weight: bold; color: #0B3B8C; border-bottom: 1px solid #E5E7EB;">Name</td>
        <td style="padding: 10px 12px; border-bottom: 1px solid #E5E7EB;">${safeName}</td>
      </tr>
      <tr style="background-color: #F8FAFC;">
        <td style="padding: 10px 12px; font-weight: bold; color: #0B3B8C; border-bottom: 1px solid #E5E7EB;">Email</td>
        <td style="padding: 10px 12px; border-bottom: 1px solid #E5E7EB;">${safeEmail}</td>
      </tr>
      <tr>
        <td style="padding: 10px 12px; font-weight: bold; color: #0B3B8C; border-bottom: 1px solid #E5E7EB;">Phone</td>
        <td style="padding: 10px 12px; border-bottom: 1px solid #E5E7EB;">${safePhone}</td>
      </tr>
      <tr style="background-color: #F8FAFC;">
        <td style="padding: 10px 12px; font-weight: bold; color: #0B3B8C; border-bottom: 1px solid #E5E7EB;">Company</td>
        <td style="padding: 10px 12px; border-bottom: 1px solid #E5E7EB;">${safeCompany}</td>
      </tr>
      <tr>
        <td style="padding: 10px 12px; font-weight: bold; color: #0B3B8C; border-bottom: 1px solid #E5E7EB;">Department</td>
        <td style="padding: 10px 12px; border-bottom: 1px solid #E5E7EB;">${safeDepartment}</td>
      </tr>
      <tr style="background-color: #EDF3FC;">
        <td style="padding: 10px 12px; font-weight: bold; color: #0B3B8C; vertical-align: top;">Details / Message</td>
        <td style="padding: 10px 12px; white-space: pre-wrap;">${safeMessage}</td>
      </tr>
    </table>
  `;

  return {
    subject: `New SkillKwiz Submission - ${formType}`,
    html: buildEmailShell(logoMarkup, bodyHtml),
    attachments,
  };
}

export interface ScheduleAssessmentTemplateParams {
  candidateName: string;
  candidateEmail: string;
  employer: string;
  authorizedSkills: string;
  country: string;
  zipCode: string;
  testingCentre: string;
  date: string;
  time: string;
}

export function scheduleCandidateBookingTemplate(
  params: ScheduleAssessmentTemplateParams
): EmailTemplateResult {
  const {
    candidateName,
    employer,
    authorizedSkills,
    country,
    zipCode,
    testingCentre,
    date,
    time,
  } = params;
  const { attachments, logoMarkup } = getLogoAttachment();

  const safeName = escapeHtml(formatOptionalField(candidateName));
  const safeEmployer = escapeHtml(formatOptionalField(employer));
  const safeSkills = escapeHtml(formatOptionalField(authorizedSkills));
  const safeCountry = escapeHtml(formatOptionalField(country));
  const safeZip = escapeHtml(formatOptionalField(zipCode));
  const safeCentre = escapeHtml(formatOptionalField(testingCentre));
  const safeDate = escapeHtml(formatOptionalField(date));
  const safeTime = escapeHtml(formatOptionalField(time));

  const bodyHtml = `
    <h2 style="margin: 0 0 12px; font-size: 20px; color: #0B3B8C;">
      Your SkillKwiz Assessment is Scheduled!
    </h2>
    <p style="margin: 0 0 16px; font-size: 14px; line-height: 1.6; color: #374151;">
      Hi ${safeName}, your skill assessment slot authorized by <strong>${safeEmployer}</strong> has been confirmed.
    </p>
    <div style="background-color: #EDF3FC; border: 1px solid #BFDBFE; border-left: 4px solid #0B3B8C; border-radius: 8px; padding: 14px 16px; margin: 18px 0; font-size: 13px; line-height: 1.7; color: #1E293B;">
      <div><strong style="color: #0B3B8C;">Candidate Name:</strong> ${safeName}</div>
      <div><strong style="color: #0B3B8C;">Employer:</strong> ${safeEmployer}</div>
      <div><strong style="color: #0B3B8C;">Authorized Skills:</strong> ${safeSkills}</div>
      <div><strong style="color: #0B3B8C;">Country:</strong> ${safeCountry}</div>
      <div><strong style="color: #0B3B8C;">Zip Code:</strong> ${safeZip}</div>
      <div><strong style="color: #0B3B8C;">Testing Centre:</strong> ${safeCentre}</div>
      <div><strong style="color: #0B3B8C;">Date:</strong> ${safeDate}</div>
      <div><strong style="color: #0B3B8C;">Time:</strong> ${safeTime}</div>
    </div>
    <p style="margin: 0 0 14px; font-size: 13px; line-height: 1.6; color: #374151;">
      Please arrive at the testing centre 15 minutes before your scheduled slot and carry a valid government-issued photo ID.
    </p>
    <p style="margin: 0; font-size: 13px; line-height: 1.6; color: #6B7280;">
      Best regards,<br />
      <strong style="color: #F0386B;">Team SkillKwiz</strong>
    </p>
  `;

  return {
    subject: `Assessment Scheduled - ${employer} | SkillKwiz`,
    html: buildEmailShell(logoMarkup, bodyHtml),
    attachments,
  };
}

export function scheduleAdminAlertTemplate(
  params: ScheduleAssessmentTemplateParams
): EmailTemplateResult {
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
  } = params;
  const { attachments, logoMarkup } = getLogoAttachment();

  const safeName = escapeHtml(formatOptionalField(candidateName));
  const safeEmail = escapeHtml(formatOptionalField(candidateEmail));
  const safeEmployer = escapeHtml(formatOptionalField(employer));
  const safeSkills = escapeHtml(formatOptionalField(authorizedSkills));
  const safeCountry = escapeHtml(formatOptionalField(country));
  const safeZip = escapeHtml(formatOptionalField(zipCode));
  const safeCentre = escapeHtml(formatOptionalField(testingCentre));
  const safeDate = escapeHtml(formatOptionalField(date));
  const safeTime = escapeHtml(formatOptionalField(time));

  const bodyHtml = `
    <h2 style="margin: 0 0 12px; font-size: 20px; color: #0B3B8C;">
      New Assessment Booking
    </h2>
    <p style="margin: 0 0 16px; font-size: 14px; line-height: 1.6; color: #374151;">
      A candidate has scheduled an assessment slot for <strong>${safeEmployer}</strong>.
    </p>
    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse: collapse; margin: 14px 0; font-size: 13px; color: #1E293B; border: 1px solid #BFDBFE; border-radius: 8px; overflow: hidden;">
      <tr style="background-color: #EDF3FC;">
        <td style="padding: 10px 12px; font-weight: bold; width: 140px; color: #0B3B8C; border-bottom: 1px solid #BFDBFE;">Candidate Name</td>
        <td style="padding: 10px 12px; border-bottom: 1px solid #BFDBFE;">${safeName}</td>
      </tr>
      <tr>
        <td style="padding: 10px 12px; font-weight: bold; color: #0B3B8C; border-bottom: 1px solid #E5E7EB;">Candidate Email</td>
        <td style="padding: 10px 12px; border-bottom: 1px solid #E5E7EB;">${safeEmail}</td>
      </tr>
      <tr style="background-color: #F8FAFC;">
        <td style="padding: 10px 12px; font-weight: bold; color: #0B3B8C; border-bottom: 1px solid #E5E7EB;">Employer</td>
        <td style="padding: 10px 12px; border-bottom: 1px solid #E5E7EB;">${safeEmployer}</td>
      </tr>
      <tr>
        <td style="padding: 10px 12px; font-weight: bold; color: #0B3B8C; border-bottom: 1px solid #E5E7EB;">Authorized Skills</td>
        <td style="padding: 10px 12px; border-bottom: 1px solid #E5E7EB;">${safeSkills}</td>
      </tr>
      <tr style="background-color: #F8FAFC;">
        <td style="padding: 10px 12px; font-weight: bold; color: #0B3B8C; border-bottom: 1px solid #E5E7EB;">Country</td>
        <td style="padding: 10px 12px; border-bottom: 1px solid #E5E7EB;">${safeCountry}</td>
      </tr>
      <tr>
        <td style="padding: 10px 12px; font-weight: bold; color: #0B3B8C; border-bottom: 1px solid #E5E7EB;">Zip Code</td>
        <td style="padding: 10px 12px; border-bottom: 1px solid #E5E7EB;">${safeZip}</td>
      </tr>
      <tr style="background-color: #F8FAFC;">
        <td style="padding: 10px 12px; font-weight: bold; color: #0B3B8C; border-bottom: 1px solid #E5E7EB;">Testing Centre</td>
        <td style="padding: 10px 12px; border-bottom: 1px solid #E5E7EB;">${safeCentre}</td>
      </tr>
      <tr>
        <td style="padding: 10px 12px; font-weight: bold; color: #0B3B8C; border-bottom: 1px solid #E5E7EB;">Date</td>
        <td style="padding: 10px 12px; border-bottom: 1px solid #E5E7EB;">${safeDate}</td>
      </tr>
      <tr style="background-color: #EDF3FC;">
        <td style="padding: 10px 12px; font-weight: bold; color: #0B3B8C;">Time</td>
        <td style="padding: 10px 12px;">${safeTime}</td>
      </tr>
    </table>
  `;

  return {
    subject: `New Assessment Booking - ${employer} | SkillKwiz`,
    html: buildEmailShell(logoMarkup, bodyHtml),
    attachments,
  };
}

export interface EmployerAssessmentRequestTemplateParams {
  candidateName: string;
  candidateEmail: string;
  candidatePhone: string;
  selectedSkills: string;
  idType: string;
  maskedId?: string;
  resumeName: string;
  employerName?: string;
  employerEmail?: string;
}

export function employerRequestCandidateInviteTemplate(
  params: EmployerAssessmentRequestTemplateParams
): EmailTemplateResult {
  const { candidateName, selectedSkills, employerName, employerEmail } = params;
  const { attachments, logoMarkup } = getLogoAttachment();

  const safeCandidateName = escapeHtml(formatOptionalField(candidateName));
  const safeSkills = escapeHtml(formatOptionalField(selectedSkills));
  const safeEmployerName = escapeHtml(formatOptionalField(employerName));
  const safeEmployerEmail = escapeHtml(formatOptionalField(employerEmail));

  let employerLine = 'An employer has invited you';
  if (safeEmployerName !== 'Not provided') {
    employerLine = `<strong>${safeEmployerName}</strong> has invited you`;
  }

  const bodyHtml = `
    <h2 style="margin: 0 0 12px; font-size: 20px; color: #0B3B8C;">
      You&apos;ve Been Invited to Take a SkillKwiz Assessment
    </h2>
    <p style="margin: 0 0 16px; font-size: 14px; line-height: 1.6; color: #374151;">
      Hi ${safeCandidateName}, ${employerLine} to complete an authenticated skill assessment on SkillKwiz.
    </p>
    <div style="background-color: #EDF3FC; border: 1px solid #BFDBFE; border-left: 4px solid #0B3B8C; border-radius: 8px; padding: 14px 16px; margin: 18px 0; font-size: 13px; line-height: 1.7; color: #1E293B;">
      <div><strong style="color: #0B3B8C;">Authorized Skills:</strong> ${safeSkills}</div>
      <div><strong style="color: #0B3B8C;">Requested By:</strong> ${safeEmployerName}</div>
      <div><strong style="color: #0B3B8C;">Employer Contact:</strong> ${safeEmployerEmail}</div>
    </div>
    <p style="margin: 0 0 14px; font-size: 13px; line-height: 1.6; color: #374151;">
      Please visit the SkillKwiz Services portal to select your preferred testing centre, date, and time slot.
    </p>
    <p style="margin: 0; font-size: 13px; line-height: 1.6; color: #6B7280;">
      Good luck!<br />
      <strong style="color: #F0386B;">Team SkillKwiz</strong>
    </p>
  `;

  return {
    subject: "You've Been Invited to Take a SkillKwiz Assessment",
    html: buildEmailShell(logoMarkup, bodyHtml),
    attachments,
  };
}

export function employerRequestConfirmationTemplate(
  params: EmployerAssessmentRequestTemplateParams
): EmailTemplateResult {
  const {
    candidateName,
    candidateEmail,
    candidatePhone,
    selectedSkills,
    idType,
    maskedId,
    resumeName,
  } = params;
  const { attachments, logoMarkup } = getLogoAttachment();

  const safeCandidateName = escapeHtml(formatOptionalField(candidateName));
  const safeCandidateEmail = escapeHtml(formatOptionalField(candidateEmail));
  const safeCandidatePhone = escapeHtml(formatOptionalField(candidatePhone));
  const safeSkills = escapeHtml(formatOptionalField(selectedSkills));
  const safeIdType = escapeHtml(formatOptionalField(idType));
  const safeMaskedId = escapeHtml(formatOptionalField(maskedId));
  const safeResumeName = escapeHtml(formatOptionalField(resumeName));

  const idDisplay =
    safeMaskedId !== 'Not provided'
      ? `${safeIdType} (${safeMaskedId})`
      : safeIdType;

  const bodyHtml = `
    <h2 style="margin: 0 0 12px; font-size: 20px; color: #0B3B8C;">
      Assessment Request Submitted
    </h2>
    <p style="margin: 0 0 16px; font-size: 14px; line-height: 1.6; color: #374151;">
      Your skill assessment request for <strong>${safeCandidateName}</strong> has been submitted successfully.
    </p>
    <div style="background-color: #EDF3FC; border: 1px solid #BFDBFE; border-left: 4px solid #0B3B8C; border-radius: 8px; padding: 14px 16px; margin: 18px 0; font-size: 13px; line-height: 1.7; color: #1E293B;">
      <div><strong style="color: #0B3B8C;">Candidate Name:</strong> ${safeCandidateName}</div>
      <div><strong style="color: #0B3B8C;">Candidate Email:</strong> ${safeCandidateEmail}</div>
      <div><strong style="color: #0B3B8C;">Candidate Phone:</strong> ${safeCandidatePhone}</div>
      <div><strong style="color: #0B3B8C;">Selected Skills:</strong> ${safeSkills}</div>
      <div><strong style="color: #0B3B8C;">ID Type:</strong> ${idDisplay}</div>
      <div><strong style="color: #0B3B8C;">Resume File:</strong> ${safeResumeName}</div>
    </div>
    <p style="margin: 0; font-size: 13px; line-height: 1.6; color: #6B7280;">
      Best regards,<br />
      <strong style="color: #F0386B;">Team SkillKwiz</strong>
    </p>
  `;

  return {
    subject: `Assessment Request Submitted - ${candidateName} | SkillKwiz`,
    html: buildEmailShell(logoMarkup, bodyHtml),
    attachments,
  };
}

export function employerRequestAdminSummaryTemplate(
  params: EmployerAssessmentRequestTemplateParams
): EmailTemplateResult {
  const {
    candidateName,
    candidateEmail,
    candidatePhone,
    selectedSkills,
    idType,
    maskedId,
    resumeName,
    employerEmail,
  } = params;
  const { attachments, logoMarkup } = getLogoAttachment();

  const safeCandidateName = escapeHtml(formatOptionalField(candidateName));
  const safeCandidateEmail = escapeHtml(formatOptionalField(candidateEmail));
  const safeCandidatePhone = escapeHtml(formatOptionalField(candidatePhone));
  const safeSkills = escapeHtml(formatOptionalField(selectedSkills));
  const safeIdType = escapeHtml(formatOptionalField(idType));
  const safeMaskedId = escapeHtml(formatOptionalField(maskedId));
  const safeResumeName = escapeHtml(formatOptionalField(resumeName));
  const safeEmployerEmail = escapeHtml(formatOptionalField(employerEmail));

  const idDisplay =
    safeMaskedId !== 'Not provided'
      ? `${safeIdType} (${safeMaskedId})`
      : safeIdType;

  const bodyHtml = `
    <h2 style="margin: 0 0 12px; font-size: 20px; color: #0B3B8C;">
      New Employer Assessment Request
    </h2>
    <p style="margin: 0 0 16px; font-size: 14px; line-height: 1.6; color: #374151;">
      An employer has requested a skill assessment for <strong>${safeCandidateName}</strong>.
    </p>
    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse: collapse; margin: 14px 0; font-size: 13px; color: #1E293B; border: 1px solid #BFDBFE; border-radius: 8px; overflow: hidden;">
      <tr style="background-color: #EDF3FC;">
        <td style="padding: 10px 12px; font-weight: bold; width: 140px; color: #0B3B8C; border-bottom: 1px solid #BFDBFE;">Candidate Name</td>
        <td style="padding: 10px 12px; border-bottom: 1px solid #BFDBFE;">${safeCandidateName}</td>
      </tr>
      <tr>
        <td style="padding: 10px 12px; font-weight: bold; color: #0B3B8C; border-bottom: 1px solid #E5E7EB;">Candidate Email</td>
        <td style="padding: 10px 12px; border-bottom: 1px solid #E5E7EB;">${safeCandidateEmail}</td>
      </tr>
      <tr style="background-color: #F8FAFC;">
        <td style="padding: 10px 12px; font-weight: bold; color: #0B3B8C; border-bottom: 1px solid #E5E7EB;">Candidate Phone</td>
        <td style="padding: 10px 12px; border-bottom: 1px solid #E5E7EB;">${safeCandidatePhone}</td>
      </tr>
      <tr>
        <td style="padding: 10px 12px; font-weight: bold; color: #0B3B8C; border-bottom: 1px solid #E5E7EB;">Candidate ID</td>
        <td style="padding: 10px 12px; border-bottom: 1px solid #E5E7EB;">${idDisplay}</td>
      </tr>
      <tr style="background-color: #F8FAFC;">
        <td style="padding: 10px 12px; font-weight: bold; color: #0B3B8C; border-bottom: 1px solid #E5E7EB;">Resume File</td>
        <td style="padding: 10px 12px; border-bottom: 1px solid #E5E7EB;">${safeResumeName}</td>
      </tr>
      <tr>
        <td style="padding: 10px 12px; font-weight: bold; color: #0B3B8C; border-bottom: 1px solid #E5E7EB;">Selected Skills</td>
        <td style="padding: 10px 12px; border-bottom: 1px solid #E5E7EB;">${safeSkills}</td>
      </tr>
      <tr style="background-color: #EDF3FC;">
        <td style="padding: 10px 12px; font-weight: bold; color: #0B3B8C;">Employer Email</td>
        <td style="padding: 10px 12px;">${safeEmployerEmail}</td>
      </tr>
    </table>
  `;

  return {
    subject: `New Employer Assessment Request - ${candidateName} | SkillKwiz`,
    html: buildEmailShell(logoMarkup, bodyHtml),
    attachments,
  };
}
