const express = require('express');
const router = express.Router();
const {
    sendContactMail,
    sendWelcomeMail,
    sendPasswordChangedMail,
    sendAssessmentInviteMail,
    sendAssessmentStatusMail,
} = require('../controllers/mailControllers');

router.post('/contact', sendContactMail);
router.post('/welcome', sendWelcomeMail);
router.post('/password-changed', sendPasswordChangedMail);
router.post('/assessment-invite', sendAssessmentInviteMail);
router.post('/assessment-status', sendAssessmentStatusMail);

module.exports = router;
