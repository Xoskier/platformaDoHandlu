const pool = require('../config/db');

exports.listOnMarket = async (req, res) => {
    const sellerId = req.session.userId;
    const { itemId, price } = req.body;

    try {
        //Zapisywanie ceny i Id sprzedawcy
        const [result] = await pool.query(
            'UPDATE items SET owner_id = NULL, price = ?, seller_id = ? WHERE id = ? AND owner_id = ?',
            [price, sellerId, itemId, sellerId]
        );
        if (result.affectedRows === 0) throw new Error('Nie posiadasz tego przedmiotu');
        res.json({ message: 'Wystawiono na rynek' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

//Kupno z rynku
exports.buyFromMarket = async (req, res) => {
    const buyerId = req.session.userId;
    const { itemId } = req.body;

    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        const [items] = await connection.query('SELECT price, seller_id FROM items WHERE id = ? AND owner_id IS NULL FOR UPDATE', [itemId]);
        const item = items[0];

        if (!item) throw new Error('Przedmiot nie jest na rynku');
        if (item.seller_id === buyerId) throw new Error('Nie możesz kupić własnego przedmiotu');

        //Pobierz środki kupującego
        const [buyers] = await connection.query('SELECT balance FROM users WHERE id = ? FOR UPDATE', [buyerId]);
        if (parseFloat(buyers[0].balance) < parseFloat(item.price)) throw new Error('Brak środków');

        //1. Odejmij kupującemu
        await connection.query('UPDATE users SET balance = balance - ? WHERE id = ?', [item.price, buyerId]);
        
        //2. Dodaj sprzedawcy
        if (item.seller_id) {
            await connection.query('UPDATE users SET balance = balance + ? WHERE id = ?', [item.price, item.seller_id]);
        }

        //3. Przekaż przedmiot
        await connection.query('UPDATE items SET owner_id = ?, seller_id = NULL, price = 0 WHERE id = ?', [buyerId, itemId]);

        await connection.commit();
        res.json({ message: 'Zakupiono pomyślnie!' });
    } catch (error) {
        await connection.rollback();
        res.status(400).json({ error: error.message });
    } finally {
        connection.release();
    }
};