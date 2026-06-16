const pool = require('../config/db');
const { hashPassword, verifyPassword } = require('../utils/hash');

const userController = {
    createUser: async (req, res) => {
        const { username, password } = req.body;
        if (!username || !password) return res.status(400).json({ error: 'Brak danych' });
        try {
            const { hash, salt } = hashPassword(password);
            const [result] = await pool.query('INSERT INTO users (username, password_hash, salt) VALUES (?, ?, ?)', [username, hash, salt]);
            res.status(201).json({ message: 'Użytkownik utworzony', userId: result.insertId });
        } catch (error) {
            res.status(500).json({ error: 'Błąd rejestracji' });
        }
    },

    loginUser: async (req, res) => {
        const { username, password } = req.body;
        if (!username || !password) return res.status(400).json({ error: 'Podaj login i hasło' });
        try {
            const [users] = await pool.query('SELECT * FROM users WHERE username = ?', [username]);
            if (users.length === 0) return res.status(401).json({ error: 'Błędne dane' });
            const user = users[0];
            if (verifyPassword(password, user.password_hash, user.salt)) {
                req.session.userId = user.id;
                res.json({ message: 'Zalogowano' });
            } else {
                res.status(401).json({ error: 'Błędne dane' });
            }
        } catch (error) {
            res.status(500).json({ error: 'Błąd serwera' });
        }
    },

    getUser: async (req, res) => {
        const [users] = await pool.query('SELECT id, username, balance FROM users WHERE id = ?', [req.params.id]);
        if (users.length === 0) return res.status(404).json({ error: 'Nie znaleziono' });
        res.json(users[0]);
    },

    getUserItems: async (req, res) => {
        const [items] = await pool.query('SELECT id, name, price FROM items WHERE owner_id = ?', [req.params.id]);
        res.json(items);
    }
};

module.exports = userController;