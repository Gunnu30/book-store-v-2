const { supabaseServiceRole } = require('../config/db');
const bookModel = require('../models/booksModel');
const userModel = require('../models/userModel');
const adminModel = require('../models/adminModel');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const sendResetMail = require("../utils/sendResetMail");

exports.addBook = async (req, res) => {
    const { title, author, price, cover_url, description, genres, stock_count } = req.body;
    const priceFloat = parseFloat(price);

    if (!title || !author || !description || Number.isNaN(priceFloat) || priceFloat < 0 || !cover_url) {
        return res.status(400).json({ message: "Please provide valid title, author, description, price, and cover_url" });
    }

    try {
        const newBook = await bookModel.addBook({
            title: title.trim(),
            author: author.trim(),
            priceFloat,
            cover_url: cover_url.trim(),
            description: description.trim(),
            stock_count
        });

        await bookModel.addBookGenres(newBook.id, genres);
        return res.status(201).json({ message: "Book Added Successfully", book: newBook });
    } catch (err) {
        return res.status(500).json({ message: "Error Adding Book", error: err.message });
    }
};

exports.updateBook = async (req, res) => {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
        return res.status(400).json({ message: "Invalid book id" });
    }

    const { title, author, description, price, cover_url, stock_count } = req.body;
    const updates = {};
    if (title !== undefined) updates.title = String(title).trim();
    if (author !== undefined) updates.author = String(author).trim();
    if (description !== undefined) updates.description = String(description).trim();
    if (cover_url !== undefined) updates.cover_url = String(cover_url).trim();
    if (price !== undefined) {
        const p = parseFloat(price);
        if (Number.isNaN(p) || p < 0) return res.status(400).json({ message: "Invalid price" });
        updates.price = p;
    }
    if (stock_count !== undefined) {
        const s = Number(stock_count);
        if (Number.isNaN(s) || s < 0) return res.status(400).json({ message: "Invalid stock count" });
        updates.stock_count = s;
    }

    try {
        const updated = await bookModel.updateBook(id, updates);
        return res.status(200).json({ message: "Book updated successfully", book: updated });
    } catch (err) {
        return res.status(500).json({ message: "Error updating book", error: err.message });
    }
};

exports.deleteBook = async (req, res) => {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
        return res.status(400).json({ message: "Invalid book id" });
    }

    try {
        const deleted = await bookModel.deleteBook(id);
        if (!deleted) {
            return res.status(404).json({ message: "Book not found" });
        }
        return res.status(200).json({ message: "Book deleted successfully", book: deleted });
    } catch (err) {
        return res.status(500).json({ message: "Error deleting book", error: err.message });
    }
};

exports.allUsers = async (req, res) => {
    try {
        const data = await adminModel.getAllUsers();
        return res.status(200).json({ message: "Users list retrieved.", data });
    } catch (err) {
        console.error("allUsers error:", err.message);
        return res.status(500).json({ message: "Error while fetching users" });
    }
};

exports.forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) {
            return res.status(400).json({ message: "Email is required" });
        }

        const data = await userModel.findUserByEmail(email.trim().toLowerCase());
        if (!data || data.role !== 'admin') {
            return res.status(404).json({ message: "No admin account found with that email" });
        }

        const token = crypto.randomBytes(32).toString("hex");
        await userModel.saveResetToken(data.id, token);
        await sendResetMail(data.email, token);

        return res.status(200).json({ message: "Reset link has been sent to your email." });
    } catch (err) {
        console.error("forgotPassword error:", err.message);
        return res.status(500).json({ message: "Failed to send reset link", error: err.message });
    }
};

exports.resetPassword = async (req, res) => {
    const { newPassword, token } = req.body;
    if (!token || !newPassword) {
        return res.status(400).json({ message: "Token and new password are required" });
    }

    try {
        const resetRecord = await userModel.getUser(token);
        if (!resetRecord || !resetRecord.admin_id) {
            return res.status(400).json({ message: "Invalid or expired reset token" });
        }

        const hashPass = await bcrypt.hash(newPassword, 10);
        const updated = await userModel.updatePasswrod(resetRecord, hashPass);
        if (updated) {
            await supabaseServiceRole
                .from("password_resets")
                .update({ used: true })
                .eq("token", token);
            return res.status(200).json({ message: "Successfully reset your password" });
        }
        return res.status(500).json({ message: "Password update failed" });
    } catch (e) {
        console.error("resetPassword error:", e.message);
        return res.status(500).json({ message: "Server Error" });
    }
};
