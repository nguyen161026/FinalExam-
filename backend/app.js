const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const apiRoutes = require('./routes');
const webRoutes = require('./routes/webRoutes');
const registerRoutes = require('./routes/register');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const app = express();
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', registerRoutes); // phải đứng trước apiRoutes và webRoutes
app.use('/api', apiRoutes);
app.use('/', webRoutes);
app.use(notFound);
app.use(errorHandler);
module.exports = app;