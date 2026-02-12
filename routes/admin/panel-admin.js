var express = require('express');
var router = express.Router();
var novedadesModel = require('../../models/panel-admin');


/*trae la lista ded novedades*/
router.get('/', async function (req, res, next) {
    
    
    res.render('admin/panel-admin', { //panel-admin.hbs
        layout: 'admin/layout',
        usuario: req.session.nombre
    });
});


router.get('/agregar', (req,res,next)=> { // /admin/novedades/agregar
        res.render('admin/agregar', { //agregar.hbs
            layout:'admin/layout'
        })
});

router.post('/agregar', async (req, res, next)=>{
    try {
        
        if (req.body.titulo != "" && req.body.novedades != "" && req.body.cuerpo != "") {
            await novedadesModel.insertarNovedad(req.body);
            res.redirect('/admin/novedades')
        } else {
            res.render('admin/agregar', {
                layout:'admin/layout',
                error:true,
                message: 'Todos los campos son requeridos'
            })
        }
        }   catch (error){
            console.log(error)
            res.render('admin/agregar',{
                layout:'admin/layout',
                error: true,
                message: 'No se cargo novedad'
        })
    }
})

module.exports = router;