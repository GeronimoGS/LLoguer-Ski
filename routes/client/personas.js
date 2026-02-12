var express = require('express');
var router = express.Router();
var novedadesModel = require('../../models/panel-admin');

router.get('/', (req, res) => {
    if (!req.session || !req.session.reserva) {
        return res.redirect('/client/alquiler');
    }

    const cantidad = parseInt(req.session.reserva.cantidad_personas);

    const people = Array.from({ length: cantidad }, (_, i) => ({
        numero: i + 1
    }));

    res.render('client/personas', {
        layout: 'admin/layout',
        
        cantidad: cantidad,
        personas: people
    });
});



module.exports = router;
