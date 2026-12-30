const sendEmail = require('../utils/sendEmail');
const { otpEmailTemplate } = require('../utils/emailTemplates');

const otpStore = new Map();
const ALLOWED_PURPOSES = new Set([
    'signup',
    'forgot_password',
    'login',
    'email_change',
]);

const normalizeEmail = (email) => {
    return String(email).trim().toLowerCase();
};

const resolvePurpose = (purpose) => {
    if (!purpose) {
        return 'signup';
    }
    const normalized = String(purpose).trim().toLowerCase();
    if (ALLOWED_PURPOSES.has(normalized)) {
        return normalized;
    }
    return null;
};

const sendOtp = async (req, res) => {
    const { email, purpose } = req.body;

    if (!email) {
        return res.status(400).json({
            success: false,
            message: 'Email is required',
        });
    }

    const resolvedPurpose = resolvePurpose(purpose);
    if (!resolvedPurpose) {
        return res.status(400).json({
            success: false,
            message: 'Invalid OTP purpose',
        });
    }

    const cleanEmail = normalizeEmail(email);
    const storeKey = `${resolvedPurpose}:${cleanEmail}`;
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiryMinutes = Number(process.env.OTP_EXPIRY_MINUTES) || 5;
    const expiresAt = Date.now() + expiryMinutes * 60 * 1000;

    try {
        const { subject, html, attachments } = otpEmailTemplate({
            otp,
            expiryMinutes,
            purpose: resolvedPurpose,
        });

        await sendEmail(cleanEmail, subject, html, attachments);

        otpStore.set(storeKey, {
            otp: otp,
            expiresAt: expiresAt,
            attempts: 0,
        });

        return res.status(200).json({
            success: true,
            message: 'OTP sent to your email',
            expiresInSeconds: expiryMinutes * 60,
        });
    } catch (error) {
        console.log('Send OTP error:', error.message);
        return res.status(500).json({
            success: false,
            message: 'Failed to send OTP email. Check SMTP configuration.',
        });
    }
};

const verifyOtp = async (req, res) => {
    const { email, otp, purpose } = req.body;

    if (!email || !otp) {
        return res.status(400).json({
            success: false,
            message: 'Email and OTP are required',
        });
    }

    const resolvedPurpose = resolvePurpose(purpose);
    if (!resolvedPurpose) {
        return res.status(400).json({
            success: false,
            message: 'Invalid OTP purpose',
        });
    }

    const cleanEmail = normalizeEmail(email);
    const storeKey = `${resolvedPurpose}:${cleanEmail}`;
    const record = otpStore.get(storeKey);

    if (!record) {
        return res.status(400).json({
            success: false,
            message: 'OTP not found or already used',
        });
    }

    if (Date.now() > record.expiresAt) {
        otpStore.delete(storeKey);
        return res.status(400).json({
            success: false,
            message: 'OTP has expired. Please request a new one.',
        });
    }

    if (record.attempts >= 5) {
        otpStore.delete(storeKey);
        return res.status(429).json({
            success: false,
            message: 'Too many invalid attempts. Please request a new OTP.',
        });
    }

    if (record.otp !== String(otp).trim()) {
        record.attempts = record.attempts + 1;
        otpStore.set(storeKey, record);
        return res.status(400).json({
            success: false,
            message: 'Invalid OTP',
        });
    }

    otpStore.delete(storeKey);

    return res.status(200).json({
        success: true,
        message: 'Email OTP verified successfully',
    });
};

module.exports = { sendOtp, verifyOtp };
