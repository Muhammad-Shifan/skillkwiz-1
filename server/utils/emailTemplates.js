const path = require('path');
const fs = require('fs');

const escapeHtml = (value) => {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
};

const getLogoAttachment = () => {
    const logoPath = path.join(__dirname, '..', 'assets', 'logo.png');
    const attachments = [];
    let logoMarkup = `
        <div style="font-size: 24px; font-weight: 800; color: #0B3B8C;">
            Skill<span style="color: #F0386B;">Kwiz</span>
        </div>
        <div style="font-size: 12px; color: #6B7280; margin-top: 6px;">
            How much do you know?
        </div>
    `;

    if (fs.existsSync(logoPath)) {
        attachments.push({
            filename: 'logo.png',
            content: fs.readFileSync(logoPath),
            cid: 'skillkwiz-logo',
            contentType: 'image/png',
            contentDisposition: 'inline',
        });
        logoMarkup = `<img src="cid:skillkwiz-logo" alt="SkillKwiz" style="max-height: 48px; width: auto; display: block; margin: 0 auto;" />`;
    }

    return { attachments, logoMarkup };
};

const buildEmailShell = ({ logoMarkup, bodyHtml }) => {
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
        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width: 540px; background-color: #FFFFFF; border: 1px solid #BFDBFE; border-radius: 12px; overflow: hidden;">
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
};

const otpEmailTemplate = ({ otp, expiryMinutes = 5, purpose = 'signup' }) => {
    const { attachments, logoMarkup } = getLogoAttachment();

    let subject = 'SkillKwiz Email Verification OTP';
    let heading = 'Verify your email address';
    let intro =
        'Thanks for registering with SkillKwiz. Use the one-time code below to verify your email address:';

    if (purpose === 'forgot_password') {
        subject = 'SkillKwiz Password Reset OTP';
        heading = 'Reset your password';
        intro =
            'We received a request to reset your SkillKwiz password. Use the one-time code below to continue:';
    } else if (purpose === 'login') {
        subject = 'SkillKwiz Login Verification OTP';
        heading = 'Sign in to SkillKwiz';
        intro =
            'Use the one-time verification code below to complete your sign-in:';
    } else if (purpose === 'email_change') {
        subject = 'SkillKwiz Confirm Your New Email';
        heading = 'Confirm your new email address';
        intro =
            'Use the one-time code below to confirm updating your SkillKwiz email address:';
    }

    const bodyHtml = `
      <h2 style="margin: 0 0 12px; font-size: 20px; color: #0B3B8C;">
        ${escapeHtml(heading)}
      </h2>
      <p style="margin: 0 0 20px; font-size: 14px; line-height: 1.6; color: #374151;">
        ${escapeHtml(intro)}
      </p>
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin: 20px 0;">
        <tr>
          <td align="center" style="background-color: #EDF3FC; border: 1px dashed #BFDBFE; border-radius: 10px; padding: 18px;">
            <div style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #F0386B;">
              ${escapeHtml(otp)}
            </div>
          </td>
        </tr>
      </table>
      <p style="margin: 0 0 10px; font-size: 13px; line-height: 1.6; color: #4B5563;">
        This code expires in <strong>${escapeHtml(expiryMinutes)} minutes</strong>. Please do not share it with anyone.
      </p>
      <p style="margin: 0; font-size: 13px; line-height: 1.6; color: #6B7280;">
        If you did not request this OTP, you can safely ignore this email.
      </p>
    `;

    return {
        subject,
        html: buildEmailShell({ logoMarkup, bodyHtml }),
        attachments,
    };
};

const welcomeEmailTemplate = ({ name, role = 'employee' }) => {
    const { attachments, logoMarkup } = getLogoAttachment();
    const displayName = escapeHtml(name || 'there');

    let roleLabel = 'Candidate / Employee';
    let nextStepText =
        'You can now schedule skill assessments at certified testing centres and showcase verified results to top employers.';

    if (role === 'employer') {
        roleLabel = 'Employer';
        nextStepText =
            'You can now request authenticated skill assessments for candidates and review verified performance reports from your dashboard.';
    }

    const bodyHtml = `
      <h2 style="margin: 0 0 12px; font-size: 20px; color: #0B3B8C;">
        Welcome to SkillKwiz, ${displayName}!
      </h2>
      <p style="margin: 0 0 14px; font-size: 14px; line-height: 1.6; color: #374151;">
        Your <strong>${escapeHtml(roleLabel)}</strong> account has been created successfully.
      </p>
      <div style="background-color: #EDF3FC; border-left: 4px solid #0B3B8C; border-radius: 6px; padding: 14px 16px; margin: 18px 0; font-size: 13px; line-height: 1.6; color: #1E293B;">
        ${escapeHtml(nextStepText)}
      </div>
      <p style="margin: 0; font-size: 13px; line-height: 1.6; color: #6B7280;">
        If you have any questions, simply reply to this email or reach out through our Contact.
      </p>
    `;

    return {
        subject: 'Welcome to SkillKwiz!',
        html: buildEmailShell({ logoMarkup, bodyHtml }),
        attachments,
    };
};

const passwordChangedTemplate = ({ name }) => {
    const { attachments, logoMarkup } = getLogoAttachment();
    const displayName = escapeHtml(name || 'there');

    const bodyHtml = `
      <h2 style="margin: 0 0 12px; font-size: 20px; color: #0B3B8C;">
        Your password was changed
      </h2>
      <p style="margin: 0 0 14px; font-size: 14px; line-height: 1.6; color: #374151;">
        Hi ${displayName}, this is a confirmation that your SkillKwiz account password was recently updated.
      </p>
      <div style="background-color: #FFF1F4; border: 1px solid #FECDD3; border-radius: 8px; padding: 14px 16px; margin: 18px 0; font-size: 13px; line-height: 1.6; color: #9F1239;">
        If you did not make this change, please reset your password immediately or contact SkillKwiz support.
      </div>
      <p style="margin: 0; font-size: 13px; line-height: 1.6; color: #6B7280;">
        Stay secure,<br />The SkillKwiz Team
      </p>
    `;

    return {
        subject: 'Security Alert: Your SkillKwiz Password Was Changed',
        html: buildEmailShell({ logoMarkup, bodyHtml }),
        attachments,
    };
};

const contactUserAckTemplate = ({ name, message }) => {
    const { attachments, logoMarkup } = getLogoAttachment();
    const displayName = escapeHtml(name || 'there');

    const bodyHtml = `
      <h2 style="margin: 0 0 12px; font-size: 20px; color: #0B3B8C;">
        We received your message
      </h2>
      <p style="margin: 0 0 14px; font-size: 14px; line-height: 1.6; color: #374151;">
        Hi ${displayName}, thank you for contacting SkillKwiz! Our team has received your inquiry and will get back to you shortly.
      </p>
      <div style="background-color: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 8px; padding: 14px 16px; margin: 18px 0;">
        <div style="font-size: 12px; font-weight: bold; color: #0B3B8C; margin-bottom: 6px;">
          Your Message:
        </div>
        <div style="font-size: 13px; line-height: 1.6; color: #334155; white-space: pre-wrap;">${escapeHtml(message)}</div>
      </div>
      <p style="margin: 0; font-size: 13px; line-height: 1.6; color: #6B7280;">
        Best regards,<br />SkillKwiz Support Team
      </p>
    `;

    return {
        subject: 'Thanks for contacting SkillKwiz!',
        html: buildEmailShell({ logoMarkup, bodyHtml }),
        attachments,
    };
};

const contactAdminTemplate = ({ name, email, phone, subject, message }) => {
    const { attachments, logoMarkup } = getLogoAttachment();
    const inquirySubject = subject
        ? `New Contact Inquiry: ${subject}`
        : `New Contact Inquiry from ${name}`;

    const bodyHtml = `
      <h2 style="margin: 0 0 12px; font-size: 20px; color: #0B3B8C;">
        New Contact Form Submission
      </h2>
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin: 14px 0; font-size: 13px; color: #1E293B;">
        <tr>
          <td style="padding: 6px 0; font-weight: bold; width: 90px; color: #0B3B8C;">Name:</td>
          <td style="padding: 6px 0;">${escapeHtml(name)}</td>
        </tr>
        <tr>
          <td style="padding: 6px 0; font-weight: bold; color: #0B3B8C;">Email:</td>
          <td style="padding: 6px 0;">${escapeHtml(email)}</td>
        </tr>
        ${
            phone
                ? `<tr>
          <td style="padding: 6px 0; font-weight: bold; color: #0B3B8C;">Phone:</td>
          <td style="padding: 6px 0;">${escapeHtml(phone)}</td>
        </tr>`
                : ''
        }
        ${
            subject
                ? `<tr>
          <td style="padding: 6px 0; font-weight: bold; color: #0B3B8C;">Subject:</td>
          <td style="padding: 6px 0;">${escapeHtml(subject)}</td>
        </tr>`
                : ''
        }
      </table>
      <div style="background-color: #EDF3FC; border: 1px solid #BFDBFE; border-radius: 8px; padding: 14px 16px; margin-top: 12px;">
        <div style="font-size: 12px; font-weight: bold; color: #0B3B8C; margin-bottom: 6px;">
          Message:
        </div>
        <div style="font-size: 13px; line-height: 1.6; color: #1E293B; white-space: pre-wrap;">${escapeHtml(message)}</div>
      </div>
    `;

    return {
        subject: inquirySubject,
        html: buildEmailShell({ logoMarkup, bodyHtml }),
        attachments,
    };
};

const assessmentInviteTemplate = ({
    candidateName,
    assessmentTitle,
    companyName,
    assessmentLink,
    deadline,
}) => {
    const { attachments, logoMarkup } = getLogoAttachment();
    const displayCompany = companyName
        ? `from <strong>${escapeHtml(companyName)}</strong>`
        : '';

    const bodyHtml = `
      <h2 style="margin: 0 0 12px; font-size: 20px; color: #0B3B8C;">
        You're invited to a SkillKwiz Assessment
      </h2>
      <p style="margin: 0 0 14px; font-size: 14px; line-height: 1.6; color: #374151;">
        Hi ${escapeHtml(candidateName)}, you have received an assessment invitation ${displayCompany} for:
      </p>
      <div style="background-color: #EDF3FC; border: 1px solid #BFDBFE; border-radius: 8px; padding: 14px 16px; margin: 16px 0;">
        <div style="font-size: 15px; font-weight: bold; color: #0B3B8C;">
          ${escapeHtml(assessmentTitle)}
        </div>
        ${
            deadline
                ? `<div style="font-size: 12px; color: #475569; margin-top: 6px;">
            Deadline: <strong>${escapeHtml(deadline)}</strong>
          </div>`
                : ''
        }
      </div>
      ${
          assessmentLink
              ? `<table cellpadding="0" cellspacing="0" border="0" style="margin: 20px 0;">
          <tr>
            <td align="center" style="border-radius: 6px; background-color: #F0386B;">
              <a href="${escapeHtml(assessmentLink)}" target="_blank" style="display: inline-block; padding: 12px 24px; font-size: 14px; font-weight: bold; color: #FFFFFF; text-decoration: none;">
                Schedule / Start Assessment
              </a>
            </td>
          </tr>
        </table>`
              : ''
      }
      <p style="margin: 0; font-size: 13px; line-height: 1.6; color: #6B7280;">
        Good luck!<br />The SkillKwiz Team
      </p>
    `;

    return {
        subject: `SkillKwiz Assessment Invitation: ${assessmentTitle}`,
        html: buildEmailShell({ logoMarkup, bodyHtml }),
        attachments,
    };
};

const assessmentStatusTemplate = ({
    recipientName,
    assessmentTitle,
    statusType,
    dashboardLink,
}) => {
    const { attachments, logoMarkup } = getLogoAttachment();

    let subject = `Assessment Update: ${assessmentTitle}`;
    let heading = 'Assessment Status Update';
    let bodyText = `There is an update regarding "${assessmentTitle}".`;
    let buttonLabel = 'Open Dashboard';

    if (statusType === 'submitted') {
        subject = `Assessment Submitted: ${assessmentTitle}`;
        heading = 'Assessment Submission Confirmed';
        bodyText = `Hi ${recipientName}, your submission for "${assessmentTitle}" has been recorded successfully. Your verified results will be shared once evaluation is complete.`;
        buttonLabel = 'View Status';
    } else if (statusType === 'report_ready') {
        subject = `SkillKwiz Report Ready: ${assessmentTitle}`;
        heading = 'Authenticated Assessment Report Ready';
        bodyText = `Hi ${recipientName}, the authenticated assessment report for "${assessmentTitle}" is now ready to review in your Employer Dashboard.`;
        buttonLabel = 'View Report';
    }

    const bodyHtml = `
      <h2 style="margin: 0 0 12px; font-size: 20px; color: #0B3B8C;">
        ${escapeHtml(heading)}
      </h2>
      <p style="margin: 0 0 18px; font-size: 14px; line-height: 1.6; color: #374151;">
        ${escapeHtml(bodyText)}
      </p>
      ${
          dashboardLink
              ? `<table cellpadding="0" cellspacing="0" border="0" style="margin: 18px 0;">
          <tr>
            <td align="center" style="border-radius: 6px; background-color: #F0386B;">
              <a href="${escapeHtml(dashboardLink)}" target="_blank" style="display: inline-block; padding: 12px 24px; font-size: 14px; font-weight: bold; color: #FFFFFF; text-decoration: none;">
                ${escapeHtml(buttonLabel)}
              </a>
            </td>
          </tr>
        </table>`
              : ''
      }
      <p style="margin: 0; font-size: 13px; line-height: 1.6; color: #6B7280;">
        Thank you for using SkillKwiz.
      </p>
    `;

    return {
        subject,
        html: buildEmailShell({ logoMarkup, bodyHtml }),
        attachments,
    };
};

module.exports = {
    getLogoAttachment,
    otpEmailTemplate,
    welcomeEmailTemplate,
    passwordChangedTemplate,
    contactUserAckTemplate,
    contactAdminTemplate,
    assessmentInviteTemplate,
    assessmentStatusTemplate,
};
