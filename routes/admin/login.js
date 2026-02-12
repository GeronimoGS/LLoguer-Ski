var express = require('express');
var router = express.Router();
var usuariosModel = require('../../models/usuariosModel');

/*trae el formiulario diseñp*/
router.get('/', function (req, res, next) {
    res.render('admin/login', { //login.hbs
        layout: 'admin/layout'
    });
});

/**destruir sessiones */

router.get('/logout', function(req, res, next){
    req.session.destroy();//destruye la variable de session
    
    res.render('admin/login',{
        layout:'admin/layout'
    });
});



/*procesar el formulaio con el post */

router.post('/', async (req, res, next) => {
    try {
        var usuario = req.body.usuario;
        var password = req.body.password;

        var data = await usuariosModel.getUserByUsernameAndPassword(usuario, password);

        if (data != undefined) {
            req.session.id_usuario = data.id;//1
            req.session.nombre = data.usuario;//Geronimo
            res.redirect('/admin/panel-admin');
        } else {
            res.render('admin/login', {
                layout: 'admin/layout',
                error: true
            });
        }

    } catch (error) {
        console.log(error);
    }
});
module.exports = router;