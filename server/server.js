const exp = require('express');
const app = exp();
const cors = require('cors');
require('dotenv').config();

const PORT = process.env.PORT || 5000;
const otpRoutes = require('./routes/otpRoutes');
const mailRoutes = require('./routes/mailRoutes');

app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
}));
app.use(exp.json());

app.use('/api/otp', otpRoutes);
app.use('/api/mail', mailRoutes);

app.listen(PORT, (err) => {
    if (err) {
        console.log(err.message);
    } else {
        console.log(`server is running on port ${PORT}`);
    }
});