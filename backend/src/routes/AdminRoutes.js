const express = require("express");
const router = express.Router();

const adminController = require("../controllers/adminController");
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleWare = require('../middleware/adminMiddleware');

router.get('/admin/dashboard', authMiddleware, adminMiddleWare, adminController.allUsers);
router.put('/admin/books/:id', authMiddleware, adminMiddleWare, adminController.updateBook);
router.delete('/admin/books/:id', authMiddleware, adminMiddleWare, adminController.deleteBook);

module.exports = router;
