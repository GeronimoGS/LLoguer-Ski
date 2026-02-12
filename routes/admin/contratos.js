var express = require('express');
var router = express.Router();
var contratosModel = require('../../models/contratosModel'); 

router.get('/', async function (req, res, next) {
    var contratos = await contratosModel.getContratos(); 

    res.render('admin/contratos', {
        layout: 'admin/layout',
        usuario: req.session.nombre,
        contratos 
    });
});

router.get('/consultar/:id', async (req, res) => {
    try {
        const id = req.params.id;
        const contrato = await contratosModel.getContratoById(id);
        const detalles = await contratosModel.getDetallesByContratoId(id);

        res.render('admin/detalle-contrato', {
            layout: 'admin/layout', 
            usuario: req.session.nombre,
            contrato,
            detalles
        });
    } catch (error) {
        console.log(error);
        res.redirect('/admin/contratos');
    }
});
module.exports = router;