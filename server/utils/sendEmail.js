const nodemailer = require('nodemailer');

const smtpPort = Number(process.env.SMTP_PORT);
let isSecure = false;

if (smtpPort === 465) {
    isSecure = true;
} else {
    isSecure = false;
}

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: smtpPort,
    secure: isSecure,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
});

const sendEmail = async (toOrOptions, subject, html, attachments = [], replyTo) => {
    let mailOptions;

    if (toOrOptions && typeof toOrOptions === 'object') {
        const {
            to,
            subject: optSubject,
            html: optHtml,
            attachments: optAttachments = [],
            replyTo: optReplyTo,
        } = toOrOptions;

        mailOptions = {
            from: `"SkillKwiz" <${process.env.SMTP_USER}>`,
            to,
            subject: optSubject,
            html: optHtml,
            attachments: optAttachments,
        };

        if (optReplyTo) {
            mailOptions.replyTo = optReplyTo;
        }
    } else {
        mailOptions = {
            from: `"SkillKwiz" <${process.env.SMTP_USER}>`,
            to: toOrOptions,
            subject: subject,
            html: html,
            attachments: attachments,
        };

        if (replyTo) {
            mailOptions.replyTo = replyTo;
        }
    }

    const info = await transporter.sendMail(mailOptions);
    return info;
};

module.exports = sendEmail;
