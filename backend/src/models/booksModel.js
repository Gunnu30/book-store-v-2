const { supabaseServiceRole } = require('../config/db');

exports.addBook = async ({ title, author, priceFloat, description, cover_url, stock_count }) => {
    try {
        const parsedStock = stock_count !== undefined && stock_count !== ""
            ? Math.max(0, Number(stock_count))
            : 10;

        const { data, error } = await supabaseServiceRole
            .from("books")
            .insert({
                title,
                author,
                price: priceFloat,
                cover_url,
                description,
                stock_count: Number.isNaN(parsedStock) ? 10 : parsedStock,
            })
            .select()
            .single();

        if (error) throw error;
        return data;
    } catch (err) {
        console.error("DATABASE ERROR in addBook model:", err.message);
        throw err;
    }
};

exports.addBookGenres = async (bookId, genres) => {
    if (!Array.isArray(genres) || genres.length === 0) {
        return [];
    }

    const rows = genres
        .filter((g) => g && g.genre_id)
        .map((g) => ({
            book_id: bookId,
            genre_id: String(g.genre_id),
            score: Number(g.score ?? 1),
        }));

    if (rows.length === 0) {
        return [];
    }

    try {
        const { data, error } = await supabaseServiceRole
            .from("book_genres")
            .insert(rows)
            .select();

        if (error) throw error;
        return data || [];
    } catch (err) {
        console.error("DATABASE ERROR in addBookGenres:", err.message);
        throw err;
    }
};

exports.getAll = async () => {
    try {
        const { data, error } = await supabaseServiceRole
            .from('books')
            .select("*")
            .order("id", { ascending: true });
        if (error) throw error;
        return data || [];
    } catch (e) {
        console.error("Retrieving All Books error:", e.message);
        throw e;
    }
};

exports.getBookById = async (id) => {
    try {
        const { data, error } = await supabaseServiceRole
            .from("books")
            .select("id,title,author,description,price,cover_url,stock_count")
            .eq("id", id)
            .maybeSingle();
        if (error) throw error;
        return data;
    } catch (e) {
        console.error("Error in getBookById:", e.message);
        throw e;
    }
};

exports.updateBook = async (id, updates) => {
    try {
        const { data, error } = await supabaseServiceRole
            .from("books")
            .update(updates)
            .eq("id", id)
            .select()
            .single();
        if (error) throw error;
        return data;
    } catch (e) {
        console.error("Error in updateBook:", e.message);
        throw e;
    }
};

exports.deleteBook = async (id) => {
    try {
        // Clean up dependent rows first to avoid FK constraint errors
        await supabaseServiceRole.from("book_genres").delete().eq("book_id", id);
        await supabaseServiceRole.from("cart").delete().eq("book_id", id);

        const { data, error } = await supabaseServiceRole
            .from("books")
            .delete()
            .eq("id", id)
            .select()
            .maybeSingle();
        if (error) throw error;
        return data;
    } catch (e) {
        console.error("Error in deleteBook:", e.message);
        throw e;
    }
};

exports.getAllGenres = async (id) => {
    try {
        const { data: genreRows, error: genreError } = await supabaseServiceRole
            .from("book_genres")
            .select("book_id,score")
            .eq("genre_id", String(id));

        if (genreError) throw genreError;
        if (!genreRows || genreRows.length === 0) return [];

        const bookIds = genreRows
            .map((row) => row.book_id)
            .filter((bid) => bid !== null && bid !== undefined);

        const scoreMap = {};
        genreRows.forEach((row) => {
            scoreMap[row.book_id] = row.score || 0;
        });

        if (bookIds.length === 0) return [];

        const numericBookIds = bookIds.map((bid) => (isNaN(bid) ? bid : Number(bid)));

        const { data: books, error: booksError } = await supabaseServiceRole
            .from("books")
            .select("id,title,author,price,cover_url,description,stock_count")
            .in("id", numericBookIds);

        if (booksError) throw booksError;

        return (books || []).map((book) => ({
            ...book,
            relevanceScore: scoreMap[book.id] || 0,
        }));
    } catch (e) {
        console.error("Supabase error in getAllGenres:", e.message);
        throw e;
    }
};
