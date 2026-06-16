const express = require('express');
const router = express.Router();
const pool = require('../config/db');

//Strona główna
router.get('/', (req, res) => {
    if (req.session.userId) return res.redirect('/dashboard');
    res.render('login');
});

//Wylogowanie
router.get('/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/');
});

//Ekwipunek
router.get('/dashboard', async (req, res) => {
    if (!req.session.userId) return res.redirect('/');

    try {
        const [users] = await pool.query('SELECT * FROM users WHERE id = ?', [req.session.userId]);
        const [inventoryItems] = await pool.query('SELECT * FROM items WHERE owner_id = ?', [req.session.userId]);

        res.render('dashboard', { 
            user: users[0], 
            inventoryItems: inventoryItems 
        });
    } catch (error) {
        console.error(error);
        res.status(500).send('Błąd serwera podczas ładowania dashboardu');
    }
});

//Rynek
router.get('/market', async (req, res) => {
    if (!req.session.userId) return res.redirect('/');

    try {
        const [users] = await pool.query('SELECT balance FROM users WHERE id = ?', [req.session.userId]);
        const [marketItems] = await pool.query('SELECT * FROM items WHERE owner_id IS NULL');
        
        res.render('market', { 
            user: users[0], 
            items: marketItems 
        });
    } catch (error) {
        console.error(error);
        res.status(500).send('Błąd ładowania rynku');
    }
});

module.exports = router;