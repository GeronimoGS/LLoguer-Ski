var express = require('express');
var router = express.Router();
var novedadesModel = require('../../models/panel-admin');

//Muestra la pagina alquiler inicial
router.get('/', (req, res, next) => {

    const hoy = new Date().toISOString().split('T')[0];

    res.render('client/alquiler', { //alquiler.hbs
        layout: 'client/layout',
        fechaMinima: hoy,
        title:'Nuevo Alquiler - Ski LLOGUER'
    })
});



router.post('/', (req, res) => {
    const { fecha_inicio, fecha_fin, cantidad_personas } = req.body;

    // IMPORTANTE: Guardar aquí
    req.session.reserva = {
        fecha_inicio: fecha_inicio,
        fecha_fin: fecha_fin,
        cantidad_personas: cantidad_personas
    };

    res.redirect('/client/personas');
});


module.exports = router;