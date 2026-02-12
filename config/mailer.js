const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true, // puerto 465
    auth: {
        user: process.env.EMAIL_USER, // Tu correo en el .env
        pass: process.env.EMAIL_PASS  // Tu "Contraseña de aplicación" en el .env
    }
});

module.exports = transporter;