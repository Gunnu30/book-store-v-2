require("dotenv").config();
const express = require("express");
const cors = require("cors");

const cookieParser = require("cookie-parser");
const authMiddleware = require("./middleware/authMiddleware")

const app = express();


// Middleware
app.use(express.json());
app.use(cookieParser());
app.use(cors({
  origin: [process.env.USER_URL, process.env.ADMIN_URL,"http://localhost:4173"].filter(Boolean),
  credentials: true
}));

app.get("/", (_req, res) => {
  res.json({ status: "ok" });
});

app.get("/auth", authMiddleware, (req, res) => {
   res.json({ message: "Token valid", user: req.user }); 
});
// Routes (auth will be added later)
app.use(require("./routes/authRoutes"));
app.use(require("./routes/booksRoutes"));
app.use(require("./routes/cartRoutes"))
app.use(require("./routes/AdminRoutes"));


// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
