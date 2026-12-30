import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import type { Attachment } from 'nodemailer/lib/mailer';
import {
  adminNotificationTemplate,
  employerRequestAdminSummaryTemplate,
  employerRequestCandidateInviteTemplate,
  employerRequestConfirmationTemplate,
  scheduleAdminAlertTemplate,
  scheduleCandidateBookingTemplate,
  userConfirmationTemplate,
} from '@/lib/emailTemplates';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_RESUME_SIZE_BYTES = 3 * 1024 * 1024;
const ALLOWED_RESUME_EXTENSIONS = ['.pdf', '.doc', '.docx'];

interface SendMailRequestBody {
  name?: unknown;
  email?: unknown;
  form_type?: unknown;
  message?: unknown;
  company?: unknown;
  phone?: unknown;
  department?: unknown;
  // Schedule Assessment fields
  candidateName?: unknown;
  candidateEmail?: unknown;
  employer?: unknown;
  authorizedSkills?: unknown;
  country?: unknown;
  zipCode?: unknown;
  testingCentre?: unknown;
  date?: unknown;
  time?: unknown;
  // Employer Assessment Request fields
  candidatePhone?: unknown;
  selectedSkills?: unknown;
  idType?: unknown;
  maskedId?: unknown;
  resumeName?: unknown;
  employerName?: unknown;
  employerEmail?: unknown;
}

function getTrimmedString(value: unknown): string {
  if (typeof value !== 'string') {
    return '';
  }
  return value.trim();
}

function normalizeOptionalString(value: unknown): string {
  const trimmed = getTrimmedString(value);
  if (!trimmed) {
    return 'Not provided';
  }
  return trimmed;
}

function isValidEmail(email: string): boolean {
  if (!email) {
    return false;
  }
  return EMAIL_REGEX.test(email.trim());
}

function sanitizeFilename(filename: string): string {
  const baseName = filename.split(/[/\\]/).pop() || '';
  const cleaned = baseName.replace(/[\x00-\x1f\x7f<>:"|?*]+/g, '_').trim();
  if (!cleaned) {
    return 'resume.pdf';
  }
  return cleaned;
}

function validateAndGetResumeExtension(filename: string): boolean {
  const lower = filename.toLowerCase();
  return ALLOWED_RESUME_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

function createSmtpTransporter() {
  const smtpHost = process.env.SMTP_HOST;
  const smtpPortRaw = process.env.SMTP_PORT;
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;

  if (!smtpHost || !smtpPortRaw || !smtpUser || !smtpPass) {
    return null;
  }

  const smtpPort = Number(smtpPortRaw);
  let isSecure = false;
  if (smtpPort === 465) {
    isSecure = true;
  } else {
    isSecure = false;
  }

  return nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: isSecure,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });
}

export async function POST(request: Request) {
  let body: SendMailRequestBody = {};
  let resumeAttachment: Attachment | null = null;

  const contentType = (request.headers.get('content-type') || '').toLowerCase();

  if (contentType.includes('multipart/form-data')) {
    try {
      const formData = await request.formData();
      const extractedBody: Record<string, string> = {};

      for (const [key, value] of formData.entries()) {
        if (typeof value === 'string') {
          extractedBody[key] = value;
        }
      }

      body = extractedBody as SendMailRequestBody;

      const resumeEntry = formData.get('resume');
      if (resumeEntry instanceof File && resumeEntry.size > 0) {
        if (!validateAndGetResumeExtension(resumeEntry.name)) {
          return NextResponse.json(
            {
              success: false,
              message: 'Only PDF, DOC, and DOCX resume files are allowed.',
            },
            { status: 400 }
          );
        }

        if (resumeEntry.size > MAX_RESUME_SIZE_BYTES) {
          return NextResponse.json(
            {
              success: false,
              message: 'Resume file size must be 3 MB or less.',
            },
            { status: 400 }
          );
        }

        const buffer = Buffer.from(await resumeEntry.arrayBuffer());
        const safeFilename = sanitizeFilename(resumeEntry.name);

        resumeAttachment = {
          filename: safeFilename,
          content: buffer,
          contentType: resumeEntry.type || 'application/octet-stream',
        };
      }
    } catch {
      return NextResponse.json(
        { success: false, message: 'Invalid multipart form data.' },
        { status: 400 }
      );
    }
  } else {
    try {
      body = (await request.json()) as SendMailRequestBody;
    } catch {
      return NextResponse.json(
        { success: false, message: 'Invalid JSON request body.' },
        { status: 400 }
      );
    }
  }

  const formType = getTrimmedString(body.form_type);
  if (!formType) {
    return NextResponse.json(
      { success: false, message: 'form_type is required.' },
      { status: 400 }
    );
  }

  const smtpUser = process.env.SMTP_USER;
  const adminEmail = process.env.ADMIN_EMAIL || smtpUser;
  const transporter = createSmtpTransporter();

  if (!transporter || !smtpUser || !adminEmail) {
    return NextResponse.json(
      {
        success: false,
        message: 'SMTP configuration is incomplete on the server.',
      },
      { status: 500 }
    );
  }

  try {
    if (formType === 'Schedule Assessment') {
      const employer = getTrimmedString(body.employer);
      const country = getTrimmedString(body.country);
      const zipCode = getTrimmedString(body.zipCode);
      const testingCentre = getTrimmedString(body.testingCentre);
      const date = getTrimmedString(body.date);
      const time = getTrimmedString(body.time);

      if (
        !employer ||
        !country ||
        !zipCode ||
        !testingCentre ||
        !date ||
        !time
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              'employer, country, zipCode, testingCentre, date, and time are required.',
          },
          { status: 400 }
        );
      }

      const rawCandidateEmail =
        getTrimmedString(body.candidateEmail) || getTrimmedString(body.email);
      const candidateEmail = rawCandidateEmail.toLowerCase();
      const candidateName = normalizeOptionalString(
        getTrimmedString(body.candidateName) || getTrimmedString(body.name)
      );
      const authorizedSkills = normalizeOptionalString(body.authorizedSkills);

      const templateParams = {
        candidateName,
        candidateEmail: isValidEmail(candidateEmail)
          ? candidateEmail
          : 'Not provided',
        employer,
        authorizedSkills,
        country,
        zipCode,
        testingCentre,
        date,
        time,
      };

      if (isValidEmail(candidateEmail)) {
        const candidateTemplate =
          scheduleCandidateBookingTemplate(templateParams);
        await transporter.sendMail({
          from: `"SkillKwiz" <${smtpUser}>`,
          to: candidateEmail,
          subject: candidateTemplate.subject,
          html: candidateTemplate.html,
          attachments: candidateTemplate.attachments,
        });
      } else {
        console.warn(
          'Schedule Assessment: No valid candidate email found; skipping candidate confirmation email.'
        );
      }

      const adminTemplate = scheduleAdminAlertTemplate(templateParams);
      await transporter.sendMail({
        from: `"SkillKwiz" <${smtpUser}>`,
        to: adminEmail,
        replyTo: isValidEmail(candidateEmail) ? candidateEmail : undefined,
        subject: adminTemplate.subject,
        html: adminTemplate.html,
        attachments: adminTemplate.attachments,
      });

      return NextResponse.json(
        {
          success: true,
          message: 'Assessment schedule emails processed successfully.',
        },
        { status: 200 }
      );
    } else if (formType === 'Employer Assessment Request') {
      const candidateName = getTrimmedString(body.candidateName);
      const candidateEmail = getTrimmedString(body.candidateEmail).toLowerCase();
      const candidatePhone = getTrimmedString(body.candidatePhone);

      if (!candidateName || !candidateEmail || !candidatePhone) {
        return NextResponse.json(
          {
            success: false,
            message:
              'candidateName, candidateEmail, and candidatePhone are required.',
          },
          { status: 400 }
        );
      }

      if (!isValidEmail(candidateEmail)) {
        return NextResponse.json(
          {
            success: false,
            message: 'Please provide a valid candidate email address.',
          },
          { status: 400 }
        );
      }

      const employerEmail = getTrimmedString(body.employerEmail).toLowerCase();
      const employerName = normalizeOptionalString(body.employerName);
      const selectedSkills = normalizeOptionalString(body.selectedSkills);
      const idType = normalizeOptionalString(body.idType);
      const maskedId = normalizeOptionalString(body.maskedId);
      const resumeName = normalizeOptionalString(body.resumeName);

      const templateParams = {
        candidateName,
        candidateEmail,
        candidatePhone,
        selectedSkills,
        idType,
        maskedId,
        resumeName,
        employerName,
        employerEmail: isValidEmail(employerEmail)
          ? employerEmail
          : 'Not provided',
      };

      const inviteTemplate =
        employerRequestCandidateInviteTemplate(templateParams);
      await transporter.sendMail({
        from: `"SkillKwiz" <${smtpUser}>`,
        to: candidateEmail,
        replyTo: isValidEmail(employerEmail) ? employerEmail : undefined,
        subject: inviteTemplate.subject,
        html: inviteTemplate.html,
        attachments: inviteTemplate.attachments,
      });

      if (isValidEmail(employerEmail)) {
        const employerTemplate =
          employerRequestConfirmationTemplate(templateParams);
        await transporter.sendMail({
          from: `"SkillKwiz" <${smtpUser}>`,
          to: employerEmail,
          subject: employerTemplate.subject,
          html: employerTemplate.html,
          attachments: employerTemplate.attachments,
        });
      } else {
        console.warn(
          'Employer Assessment Request: No valid employer email found; skipping employer confirmation email.'
        );
      }

      const adminTemplate = employerRequestAdminSummaryTemplate(templateParams);
      const adminAttachments: Attachment[] = [...adminTemplate.attachments];
      if (resumeAttachment) {
        adminAttachments.push(resumeAttachment);
      }

      await transporter.sendMail({
        from: `"SkillKwiz" <${smtpUser}>`,
        to: adminEmail,
        replyTo: isValidEmail(employerEmail) ? employerEmail : candidateEmail,
        subject: adminTemplate.subject,
        html: adminTemplate.html,
        attachments: adminAttachments,
      });

      return NextResponse.json(
        {
          success: true,
          message: 'Assessment request emails processed successfully.',
        },
        { status: 200 }
      );
    } else {
      const cleanName = getTrimmedString(body.name);
      const cleanEmail = getTrimmedString(body.email).toLowerCase();
      const cleanMessage = getTrimmedString(body.message);

      if (!cleanName || !cleanEmail || !cleanMessage) {
        return NextResponse.json(
          {
            success: false,
            message: 'Name, email, form_type, and message are required.',
          },
          { status: 400 }
        );
      }

      if (!isValidEmail(cleanEmail)) {
        return NextResponse.json(
          {
            success: false,
            message: 'Please provide a valid email address.',
          },
          { status: 400 }
        );
      }

      const company = normalizeOptionalString(body.company);
      const phone = normalizeOptionalString(body.phone);
      const department = normalizeOptionalString(body.department);

      const adminTemplate = adminNotificationTemplate({
        name: cleanName,
        email: cleanEmail,
        formType,
        message: cleanMessage,
        company,
        phone,
        department,
      });

      await transporter.sendMail({
        from: `"SkillKwiz" <${smtpUser}>`,
        to: adminEmail,
        replyTo: cleanEmail,
        subject: adminTemplate.subject,
        html: adminTemplate.html,
        attachments: adminTemplate.attachments,
      });

      const userTemplate = userConfirmationTemplate({
        name: cleanName,
        email: cleanEmail,
        formType,
        message: cleanMessage,
        company,
        phone,
        department,
      });

      await transporter.sendMail({
        from: `"SkillKwiz" <${smtpUser}>`,
        to: cleanEmail,
        subject: userTemplate.subject,
        html: userTemplate.html,
        attachments: userTemplate.attachments,
      });

      return NextResponse.json(
        { success: true, message: 'Emails sent successfully.' },
        { status: 200 }
      );
    }
  } catch (error) {
    console.error('Send mail error:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to send email. Please check SMTP configuration.',
      },
      { status: 500 }
    );
  }
}
