var express = require('express');
var router = express.Router();
var transporter = require('../../config/mailer'); // Reutilizamos tu configuración de mailer

/* GET contacto page */
router.get('/', function (req, res, next) {
    
    // Verificamos si en la URL viene ?enviado=true
    const enviado = req.query.enviado === 'true';

    res.render('client/contacto', {
        title: 'Contacto',
        mensaje_enviado: enviado ? '¡Gracias por escribirnos! Te responderemos a la brevedad.' : null
    });
});

/* POST contacto - Envío del mail */
router.post('/', async (req, res) => {
    const { nombre, email, mensaje } = req.body;

    const mailOptions = {
        from: email,
        to: process.env.EMAIL_USER, // Te llega a vos
        subject: `Nuevo mensaje de contacto de ${nombre}`,
        html: `<h3>Mensaje desde la web Ski Rental</h3>
            <p><strong>Nombre:</strong> ${nombre}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Mensaje:</strong> ${mensaje}</p>`
    };

    try {
        await transporter.sendMail(mailOptions);
        res.redirect('/client/contacto?enviado=true');
    } catch (error) {
        console.log(error);
        res.render('/client/contacto', { error_envio: 'Hubo un error al enviar el mensaje. Intenta más tarde.' });
    }
});

module.exports = router;