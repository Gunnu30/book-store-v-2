const bcrypt = require("bcryptjs");
const userModel = require("../models/userModel");
const jwt = require("jsonwebtoken");

const generateToken = (res, user) => {
  const token = jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000
  });
};

exports.getMe = async (req, res) => {
  const { username, role, id } = req.user;
  return res.status(200).json({
    authenticated: true,
    username,
    role,
    id
  });
};

exports.registerUser = async (req, res) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ message: "Username, email, and password are required" });
    }

    const trimmedEmail = email.trim().toLowerCase();
    const trimmedUsername = username.trim();

    const existingUser = await userModel.findByEmailOrUserName(trimmedUsername, trimmedEmail);
    if (existingUser) {
      return res.status(400).json({ message: "Username or Email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await userModel.createUser(trimmedUsername, trimmedEmail, hashedPassword, 'user');
    generateToken(res, newUser);

    return res.status(201).json({
      message: "User registered successfully",
      id: newUser.id,
      username: newUser.username,
      role: newUser.role || 'user'
    });
  } catch (err) {
    console.error("Registration Error:", err);
    return res.status(500).json({ error: "Registration failed" });
  }
};

exports.loginUser = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  try {
    const user = await userModel.findUserByEmail(email.trim().toLowerCase());
    if (!user) return res.status(400).json({ error: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) return res.status(400).json({ error: "Invalid credentials" });

    generateToken(res, user);

    return res.status(200).json({
      message: "Login successful",
      id: user.id,
      username: user.username,
      role: user.role || 'user'
    });
  } catch (err) {
    console.error("Login Error:", err);
    return res.status(500).json({ error: "Login failed" });
  }
};

exports.loginAdmin = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  try {
    const user = await userModel.findUserByEmail(email.trim().toLowerCase());
    if (!user) return res.status(400).json({ error: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) return res.status(400).json({ error: "Invalid credentials" });

    if (user.role !== 'admin') {
      return res.status(403).json({ error: "Access denied: Admin privileges required" });
    }

    generateToken(res, user);

    return res.status(200).json({
      message: "Login successful",
      id: user.id,
      username: user.username,
      role: user.role
    });
  } catch (err) {
    console.error("Admin Login Error:", err);
    return res.status(500).json({ error: "Login failed" });
  }
};

exports.removeToken = async (req, res) => {
  try {
    res.clearCookie("token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });
    return res.status(200).json({ message: "Logout Successfully." });
  } catch (e) {
    return res.status(500).json({ message: "Logout Failed" });
  }
};
