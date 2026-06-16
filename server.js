require('dotenv').config();
const express = require('express');
const path = require('path');
const cors = require('cors');
const session = require('express-session');

const userRoutes = require('./routes/userRoutes');
const storeRoutes = require('./routes/storeRoutes');
const tradeRoutes = require('./routes/tradeRoutes');
const viewRoutes = require('./routes/viewRoutes');

const app = express();
app.use(cors());
app.use(express.json());

app.use(session({
    secret: 'tajny_klucz_marketu_123',
    resave: false,
    saveUninitialized: false
}));

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use('/api/users', userRoutes);
app.use('/api/store', storeRoutes);
app.use('/api/trade', tradeRoutes);
app.use('/', viewRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Platforma handlu działa na porcie ${PORT}`);
});