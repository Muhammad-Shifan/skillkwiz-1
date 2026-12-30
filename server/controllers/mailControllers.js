const sendEmail = require('../utils/sendEmail');
const {
    welcomeEmailTemplate,
    passwordChangedTemplate,
    contactUserAckTemplate,
    contactAdminTemplate,
    assessmentInviteTemplate,
    assessmentStatusTemplate,
} = require('../utils/emailTemplates');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const normalizeEmail = (email) => {
    return String(email || '').trim().toLowerCase();
};

const isValidEmail = (email) => {
    return EMAIL_REGEX.test(email);
};

const sendContactMail = async (req, res) => {
    const { name, email, phone, subject, message } = req.body;

    const cleanName = String(name || '').trim();
    const cleanEmail = normalizeEmail(email);
    const cleanMessage = String(message || '').trim();
    const cleanPhone = String(phone || '').trim();
    const cleanSubject = String(subject || '').trim();

    if (!cleanName || !cleanEmail || !cleanMessage) {
        return res.status(400).json({
            success: false,
            message: 'Name, email, and message are required.',
        });
    }

    if (!isValidEmail(cleanEmail)) {
        return res.status(400).json({
            success: false,
            message: 'Please provide a valid email address.',
        });
    }

    const adminEmail = process.env.ADMIN_EMAIL || process.env.SMTP_USER;

    try {
        const adminTemplate = contactAdminTemplate({
            name: cleanName,
            email: cleanEmail,
            phone: cleanPhone,
            subject: cleanSubject,
            message: cleanMessage,
        });

        await sendEmail(
            adminEmail,
            adminTemplate.subject,
            adminTemplate.html,
            adminTemplate.attachments,
            cleanEmail
        );

        const userAckTemplate = contactUserAckTemplate({
            name: cleanName,
            message: cleanMessage,
        });

        await sendEmail(
            cleanEmail,
            userAckTemplate.subject,
            userAckTemplate.html,
            userAckTemplate.attachments
        );

        return res.status(200).json({
            success: true,
            message: 'Your message has been sent successfully.',
        });
    } catch (error) {
        console.log('Send contact mail error:', error.message);
        return res.status(500).json({
            success: false,
            message: 'Failed to send contact email. Check SMTP configuration.',
        });
    }
};

const sendWelcomeMail = async (req, res) => {
    const { email, name, role } = req.body;

    const cleanEmail = normalizeEmail(email);
    const cleanName = String(name || '').trim();
    let resolvedRole = 'employee';

    if (role === 'employer') {
        resolvedRole = 'employer';
    } else {
        resolvedRole = 'employee';
    }

    if (!cleanEmail || !cleanName) {
        return res.status(400).json({
            success: false,
            message: 'Email and name are required.',
        });
    }

    if (!isValidEmail(cleanEmail)) {
        return res.status(400).json({
            success: false,
            message: 'Please provide a valid email address.',
        });
    }

    try {
        const template = welcomeEmailTemplate({
            name: cleanName,
            role: resolvedRole,
        });

        await sendEmail(
            cleanEmail,
            template.subject,
            template.html,
            template.attachments
        );

        return res.status(200).json({
            success: true,
            message: 'Welcome email sent successfully.',
        });
    } catch (error) {
        console.log('Send welcome mail error:', error.message);
        return res.status(500).json({
            success: false,
            message: 'Failed to send welcome email. Check SMTP configuration.',
        });
    }
};

const sendPasswordChangedMail = async (req, res) => {
    const { email, name } = req.body;

    const cleanEmail = normalizeEmail(email);
    const cleanName = String(name || '').trim();

    if (!cleanEmail) {
        return res.status(400).json({
            success: false,
            message: 'Email is required.',
        });
    }

    if (!isValidEmail(cleanEmail)) {
        return res.status(400).json({
            success: false,
            message: 'Please provide a valid email address.',
        });
    }

    try {
        const template = passwordChangedTemplate({
            name: cleanName,
        });

        await sendEmail(
            cleanEmail,
            template.subject,
            template.html,
            template.attachments
        );

        return res.status(200).json({
            success: true,
            message: 'Password changed notification sent successfully.',
        });
    } catch (error) {
        console.log('Send password changed mail error:', error.message);
        return res.status(500).json({
            success: false,
            message: 'Failed to send password alert email. Check SMTP configuration.',
        });
    }
};

const sendAssessmentInviteMail = async (req, res) => {
    const {
        email,
        candidateName,
        assessmentTitle,
        companyName,
        assessmentLink,
        deadline,
    } = req.body;

    const cleanEmail = normalizeEmail(email);
    const cleanCandidateName = String(candidateName || '').trim();
    const cleanAssessmentTitle = String(assessmentTitle || '').trim();

    if (!cleanEmail || !cleanCandidateName || !cleanAssessmentTitle) {
        return res.status(400).json({
            success: false,
            message: 'Email, candidateName, and assessmentTitle are required.',
        });
    }

    if (!isValidEmail(cleanEmail)) {
        return res.status(400).json({
            success: false,
            message: 'Please provide a valid email address.',
        });
    }

    try {
        const template = assessmentInviteTemplate({
            candidateName: cleanCandidateName,
            assessmentTitle: cleanAssessmentTitle,
            companyName: String(companyName || '').trim(),
            assessmentLink: String(assessmentLink || '').trim(),
            deadline: String(deadline || '').trim(),
        });

        await sendEmail(
            cleanEmail,
            template.subject,
            template.html,
            template.attachments
        );

        return res.status(200).json({
            success: true,
            message: 'Assessment invitation email sent successfully.',
        });
    } catch (error) {
        console.log('Send assessment invite mail error:', error.message);
        return res.status(500).json({
            success: false,
            message: 'Failed to send assessment invitation email. Check SMTP configuration.',
        });
    }
};

const sendAssessmentStatusMail = async (req, res) => {
    const { email, recipientName, assessmentTitle, statusType, dashboardLink } =
        req.body;

    const cleanEmail = normalizeEmail(email);
    const cleanRecipientName = String(recipientName || '').trim();
    const cleanAssessmentTitle = String(assessmentTitle || '').trim();

    if (!cleanEmail || !cleanRecipientName || !cleanAssessmentTitle || !statusType) {
        return res.status(400).json({
            success: false,
            message:
                'Email, recipientName, assessmentTitle, and statusType are required.',
        });
    }

    if (!isValidEmail(cleanEmail)) {
        return res.status(400).json({
            success: false,
            message: 'Please provide a valid email address.',
        });
    }

    if (statusType !== 'submitted' && statusType !== 'report_ready') {
        return res.status(400).json({
            success: false,
            message: 'statusType must be either "submitted" or "report_ready".',
        });
    }

    try {
        const template = assessmentStatusTemplate({
            recipientName: cleanRecipientName,
            assessmentTitle: cleanAssessmentTitle,
            statusType,
            dashboardLink: String(dashboardLink || '').trim(),
        });

        await sendEmail(
            cleanEmail,
            template.subject,
            template.html,
            template.attachments
        );

        return res.status(200).json({
            success: true,
            message: 'Assessment status email sent successfully.',
        });
    } catch (error) {
        console.log('Send assessment status mail error:', error.message);
        return res.status(500).json({
            success: false,
            message: 'Failed to send assessment status email. Check SMTP configuration.',
        });
    }
};

module.exports = {
    sendContactMail,
    sendWelcomeMail,
    sendPasswordChangedMail,
    sendAssessmentInviteMail,
    sendAssessmentStatusMail,
};
