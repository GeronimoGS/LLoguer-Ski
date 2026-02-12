var express = require('express');
var router = express.Router();
var clientesModel = require('../../models/clientesModel');

router.get('/', async function (req, res, next) {
    var clientes = await clientesModel.getClientes();
    
    res.render('admin/clientes', {
        layout: 'admin/layout', // AGREGA ESTA LÍNEA
        usuario: req.session.nombre,
        clientes
    });
});


// Mostrar formulario de edición
router.get('/editar/:id', async (req, res) => {
    var id = req.params.id;
    var cliente = await clientesModel.getClienteById(id);
    
    res.render('admin/editar-cliente', {
        layout: 'admin/layout',
        usuario: req.session.nombre,
        cliente
    });
});

// Genera la modificacion del cliente
router.post('/editar', async (req, res) => {
    try {
        var obj = {
            nombre: req.body.nombre,
            apellido: req.body.apellido,
            email: req.body.email,
            telefono: req.body.telefono
        };

        await clientesModel.updateClienteById(obj, req.body.id_cliente);
        res.redirect('/admin/clientes');
    } catch (error) {
        console.log(error);
        res.render('admin/editar-cliente', {
            layout: 'admin/layout',
            error: true,
            message: 'No se pudo modificar el cliente'
        });
    }
});
module.exports = router;