var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');

var cors = require('cors');

require('dotenv').config();
var session = require('express-session');
const hbs = require('hbs');

hbs.registerHelper('repeat', function(n, block) {
    let accum = '';
    for (let i = 0; i < n; ++i) {
        // Pasamos el índice actual (empezando en 1) para usarlo en la vista
        block.data.index_plus_one = i + 1; 
        accum += block.fn(this);
    }
    return accum;
});
var indexRouter = require('./routes/index');
var usersRouter = require('./routes/users');
var loginRouter = require('./routes/admin/login');
var adminRouter = require('./routes/admin/panel-admin');

var clientRouter = require('./routes/client/alquiler');
var personasRouter = require('./routes/client/personas');
var resumenRouter = require('./routes/client/resumenpedido');
var nosotrosRouter = require('./routes/client/nosotros');
var contactoRouter = require('./routes/client/contacto');
var adminContratosRouter = require('./routes/admin/contratos');
var adminClientesRouter = require('./routes/admin/clientes');
var apiRouter = require('.router/api');
var app = express();


// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'hbs');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));


app.use(session({
  secret: 'Curso2026',
  cookie: {maxAge:null},
  resave:false,
  saveUninitialized:true
}));

secured = async (req, res, next) => {
  try{

    if(req.session.id_usuario){
      next();
    } else {
      res.redirect('/admin/login');
    }
  } catch (error){
    console.log(error);
  }
}


app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use('/admin/login', loginRouter);
app.use('/admin/panel-admin',secured, adminRouter)

//Mi parte
app.use('/client/alquiler', clientRouter);
app.use('/client/personas', personasRouter);
app.use('/client/resumenpedido', resumenRouter);
app.use('/client/nosotros', nosotrosRouter);
app.use('/client/contacto', contactoRouter);
app.use('/client', clientRouter);
app.use('/admin/contratos', secured, adminContratosRouter);
app.use('/admin/clientes', secured, adminClientesRouter);
app.use('/api', cors(), apiRouter);

// catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404));
});

// error handler
app.use(function(err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render('error');
});

module.exports = app;
