const cartModel = require('../models/cartModel');
const booksModel = require('../models/booksModel');

exports.cart = async (req, res) => {
  const userId = req.user.id;
  try {
    const { id: bookId, quantity } = req.body;
    const qty = Number(quantity);

    if (bookId == null || Number.isNaN(Number(bookId))) {
      return res.status(400).json({ message: "Invalid book id" });
    }
    if (!Number.isFinite(qty) || qty < 1) {
      return res.status(400).json({ message: "Quantity must be at least 1" });
    }

    const book = await booksModel.getBookById(Number(bookId));
    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }
    if (book.stock_count != null && qty > Number(book.stock_count)) {
      return res.status(400).json({ message: `Only ${book.stock_count} left in stock` });
    }

    const data = await cartModel.addToCart(userId, Number(bookId), qty, Number(book.price));
    return res.status(200).json({ message: "Successfully Added to Cart", data });
  } catch (e) {
    console.error("Controller Error (cart):", e);
    return res.status(500).json({ message: "Error While Adding books to Cart" });
  }
};

exports.cartItems = async (req, res) => {
  const userId = req.user.id;
  try {
    const itemsList = await cartModel.getCartItems(userId);
    return res.status(200).json({ data: itemsList });
  } catch (e) {
    console.error("Controller Error (cartItems):", e);
    return res.status(500).json({ message: "Error while fetching cart items" });
  }
};

exports.confirmPayment = async (req, res) => {
  const { paymentId } = req.body;
  const userId = req.user.id;
  if (!paymentId) {
    return res.status(400).json({ message: "Missing paymentId" });
  }
  try {
    await cartModel.deleteByUserId(userId);
    return res.status(200).json({ success: true, trackingId: paymentId });
  } catch (e) {
    console.error("Controller Error (confirmPayment):", e);
    return res.status(500).json({ message: "Error while confirming payment" });
  }
};

exports.deleteCartItem = async (req, res) => {
  const userId = req.user.id;
  const bookId = req.params.bookId ?? req.body?.bookId;

  if (!bookId || Number.isNaN(Number(bookId))) {
    return res.status(400).json({
      success: false,
      message: "Missing or invalid bookId"
    });
  }

  try {
    await cartModel.deleteItemById(userId, bookId);
    return res.status(200).json({
      success: true,
      message: "Successfully Deleted"
    });
  } catch (e) {
    console.error("deleteCartItem error:", e);
    return res.status(500).json({
      success: false,
      message: "Server Error"
    });
  }
};

exports.clearCart = async (req, res) => {
  const userId = req.user.id;
  try {
    await cartModel.deleteByUserId(userId);
    return res.status(200).json({
      success: true,
      message: "Cart cleared successfully"
    });
  } catch (e) {
    console.error("clearCart error:", e);
    return res.status(500).json({
      success: false,
      message: "Error while clearing cart"
    });
  }
};
