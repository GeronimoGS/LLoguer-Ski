var express = require('express');
var router = express.Router();
const axios = require('axios'); 
const https = require('https');


router.get('/', function(req, res, next) {
  res.render('index', { 
    title: '2026', 
    layout: 'layout' // O 'admin/layout' según prefieras el diseño
  });
});

module.exports = router;