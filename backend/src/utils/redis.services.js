const { createClient } = require("redis");

const redis = createClient({
    url: process.env.REDIS_URL || "redis://localhost:6379"
});

redis.on("error", (err) => {
    console.log("Redis connection warning:", err.message);
});

let redisReady = false;


const ensureRedis = async () => {
    if (redisReady && redis.isReady) return true;

    try {
        if (!redis.isOpen) {
            await redis.connect();
        }

        redisReady = redis.isReady;
        return redisReady;

    } catch (err) {
        redisReady = false;
        console.warn("Redis unavailable:", err.message);
        return false;
    }
};

const cartKey = (userId) => `cart:${String(userId)}`;

// Get cached cart
const getCartCache = async (userId) => {
    try {
        if (!(await ensureRedis())) return null;

        const cached = await redis.get(cartKey(userId));

        if (!cached) return null;

        return JSON.parse(cached);

    } catch (err) {
        console.error("Redis GET error:", err.message);
        return null;
    }
};

// Store cart in Redis
const setCartCache = async (userId, cartItems) => {
    try {
        if (!(await ensureRedis())) return;

        await redis.set(
            cartKey(userId),
            JSON.stringify(cartItems),
            { EX: 3600 }
        );

    } catch (err) {
        console.error("Redis SET error:", err.message);
    }
};

// Invalidate user's cached cart
const deleteCartCache = async (userId) => {
    try {
        if (!(await ensureRedis())) return;

        await redis.del(cartKey(userId));

    } catch (err) {
        console.error("Redis DELETE error:", err.message);
    }
};

const deleteBookFromRedis = async (userId, bookId) => {
    try {
        if (!(await ensureRedis())) return;

        const key = cartKey(userId);
        const cachedCart = await redis.get(key);

        if (!cachedCart) return;

        const cartItems = JSON.parse(cachedCart);
        const updatedCart = cartItems.filter(
            (item) => String(item.bookId ?? item.book_id) !== String(bookId)
        );

        await redis.set(key, JSON.stringify(updatedCart), { EX: 3600 });
    } catch (err) {
        console.error("Redis deleteBookFromRedis error:", err.message);
    }
};
module.exports = {
    getCartCache,
    setCartCache,
    deleteCartCache,
    deleteBookFromRedis
};