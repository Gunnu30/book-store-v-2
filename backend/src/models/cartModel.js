const { supabaseServiceRole } = require('../config/db');
const {
    getCartCache,
    setCartCache,
    deleteCartCache
} = require('../utils/redis.services');

exports.addToCart = async (userId, bookId, quantity, price) => {
    try {
        const { data, error } = await supabaseServiceRole
            .from('cart')
            .upsert(
                {
                    user_id: String(userId),
                    book_id: Number(bookId),
                    quantity: Number(quantity),
                    price: Number(price),
                },
                { onConflict: 'user_id, book_id' }
            )
            .select();

        if (error) throw error;

        await deleteCartCache(userId);
        return data[0];
    } catch (err) {
        console.error('Model Error (addToCart):', err);
        throw err;
    }
};

exports.getCartItems = async (userId) => {
    try {
        const cached = await getCartCache(userId);
        if (cached !== null) {
            return cached;
        }

        const { data, error } = await supabaseServiceRole
            .from("cart")
            .select(
                "id,user_id,book_id,quantity,price,books(title,cover_url,author,description,stock_count)"
            )
            .eq("user_id", String(userId));

        if (error) throw error;

        const enriched = (data || []).map((row) => ({
            id: row.id,
            bookId: row.book_id,
            quantity: Number(row.quantity || 0),
            price: Number(row.price || 0),
            title: row.books?.title,
            cover_url: row.books?.cover_url,
            author: row.books?.author,
            stock_count: row.books?.stock_count,
            itemTotal: Number(row.quantity || 0) * Number(row.price || 0),
        }));

        await setCartCache(userId, enriched);
        return enriched;
    } catch (err) {
        console.error("Model Error (getCartItems):", err);
        throw err;
    }
};

exports.deleteByUserId = async (id) => {
    try {
        const { error } = await supabaseServiceRole
            .from("cart")
            .delete()
            .eq("user_id", String(id));

        if (error) throw error;

        await deleteCartCache(id);
    } catch (err) {
        console.error("Model Error (deleteByUserId):", err);
        throw err;
    }
};

// Backwards-compatible alias
exports.postPaymentId = exports.deleteByUserId;

exports.deleteItemById = async (userId, itemKey) => {
    const uid = String(userId);
    const bookId = Number(itemKey);

    try {
        const { error } = await supabaseServiceRole
            .from("cart")
            .delete()
            .eq("user_id", uid)
            .eq("book_id", bookId);

        if (error) throw error;

        await deleteCartCache(uid);
    } catch (err) {
        console.error("deleteItemById failed:", err);
        throw err;
    }
};
