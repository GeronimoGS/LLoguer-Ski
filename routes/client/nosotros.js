var express = require('express');
var router = express.Router();

router.get('/', function(req, res, next) {
    res.render('client/nosotros', { title: 'Sobre Nosotros' });
});

module.exports = router;