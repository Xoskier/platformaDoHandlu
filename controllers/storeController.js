const pool = require('../config/db');

exports.getStoreItems = async (req, res) => {
    try {
        const [items] = await pool.query('SELECT id, name, price FROM items WHERE owner_id IS NULL');
        res.json(items);
    } catch (error) {
        res.status(500).json({ error: 'Błąd bazy danych' });
    }
};

exports.buyItem = async (req, res) => {
    const { userId, itemId } = req.body;
    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        const [items] = await connection.query('SELECT * FROM items WHERE id = ? AND owner_id IS NULL FOR UPDATE', [itemId]);
        if (items.length === 0) throw new Error('Przedmiot nie istnieje lub został już kupiony');
        const item = items[0];

        const [users] = await connection.query('SELECT * FROM users WHERE id = ? FOR UPDATE', [userId]);
        if (users.length === 0) throw new Error('Użytkownik nie istnieje');
        const user = users[0];

        if (parseFloat(user.balance) < parseFloat(item.price)) {
            throw new Error('Niewystarczające środki');
        }

        await connection.query('UPDATE users SET balance = balance - ? WHERE id = ?', [item.price, userId]);
        await connection.query('UPDATE items SET owner_id = ? WHERE id = ?', [userId, itemId]);

        await connection.query(
            'INSERT INTO trade_history (buyer_id, seller_id, item_id, price) VALUES (?, NULL, ?, ?)',
            [userId, itemId, item.price]
        );

        await connection.commit();
        res.json({ message: 'Zakup zakończony sukcesem' });
    } catch (error) {
        await connection.rollback();
        res.status(400).json({ error: error.message });
    } finally {
        connection.release();
    }
};