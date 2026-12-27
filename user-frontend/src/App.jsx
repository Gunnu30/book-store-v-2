import "./App.css";
import { BrowserRouter as Router, Route, Routes, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";
import { ThemeProvider } from "styled-components";
import useAuthHydration from './services/authServices';

import { GlobalStyle } from "./GlobalStyle";
import Navbar from "./components/Navbar";
import './global.css';

// Route Guards
import ProtectedRoutes from "./services/ProtectedRoutes";
import PublicRoutes from "./services/PublicRoutes";

// Pages
import Home from "./pages/Home";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Category from "./pages/Category";
import Books from './pages/Books';
import BookItems from "./pages/BookItems";
import Cart from './pages/Cart';
import CheckOut from "./pages/CheckOut";
import TrackOrder from "./pages/TrackOrder";

const darkTheme = {
  background: "#0F1C3F",
  text: "#ffffff",
  textSecondary: "#E0E0E0"
};

const lightTheme = {
  background: "#ffffff",
  text: "#000000",
  textSecondary: "#373737"
};

const NavbarLayout = () => (
  <div className="main-container ">
    <div className="nav-container w-full">
      <Navbar />
    </div>
    <div className="w-full">
      <Outlet />
    </div>
  </div>
);

function App() {
  const themeMode = useSelector((state) => state.theme?.theme);
  const currentTheme = themeMode === 'dark' ? darkTheme : lightTheme;

  const { isLoading } = useAuthHydration();

  if (isLoading) {
    return <div className="loading-screen">Checking Authentication...</div>;
  }

  return (
    <ThemeProvider theme={currentTheme}>
      <GlobalStyle />
      <Router>
        <Routes>
          <Route element={<NavbarLayout />}>
            <Route element={<ProtectedRoutes />}>
              <Route path="/" element={<Home />} />
              <Route path="/category" element={<Category />} />
              <Route path="/books" element={<Books />} />
              <Route path="/book/:id" element={<BookItems />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/checkout" element={<CheckOut />} />
              <Route path="/track-order" element={<TrackOrder />} />
              <Route path="/privacy" element={<div className="p-8 max-w-3xl mx-auto"><h1>Privacy Policy</h1><p>We respect your privacy and only store information needed to manage your account and orders.</p></div>} />
              <Route path="/terms" element={<div className="p-8 max-w-3xl mx-auto"><h1>Terms of Service</h1><p>All purchases made through BookWebStore are subject to product availability and order confirmation.</p></div>} />
              <Route path="/:title" element={<BookItems />} />
            </Route>
          </Route>

          <Route element={<PublicRoutes />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Route>
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;
