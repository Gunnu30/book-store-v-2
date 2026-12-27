import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, Heart, ShoppingCart, Loader2 } from "lucide-react";
import { useSelector, useDispatch } from "react-redux";
import { setBookToCart } from "../store/cartSlice";
import "../styles/books.css";
import QuantityStepper from "../components/QualityStepper";

const BookItems = () => {
    const theme = useSelector((state) => state.theme.theme);
    const cartItems = useSelector((state) => state?.cart?.items || []);
    const dispatch = useDispatch();
    const location = useLocation();
    const navigate = useNavigate();

    const bookData = location.state?.fullBookData;
    const id = bookData?.id;

    const existingItem = useMemo(
        () => cartItems.find((item) => id != null && String(item.id) === String(id)),
        [cartItems, id]
    );

    const [quantity, setQuantity] = useState(existingItem?.quantity ?? 1);
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");

    useEffect(() => {
        setQuantity(existingItem?.quantity ?? 1);
        setErrorMsg("");
    }, [id, existingItem?.quantity]);

    if (!bookData) {
        return (
            <div className={`error-screen ${theme}`}>
                <p>No book data found.</p>
                <button onClick={() => navigate("/")} className="store-btn">Go to Store</button>
            </div>
        );
    }

    const { title, price, description, author, cover_url, stock_count } = bookData;
    const inStock = Number(stock_count ?? 0) > 0;

    const handleAddToCart = async () => {
        console.log("started");
        if (!inStock || loading) return;
        setLoading(true);
        setErrorMsg("");
        console.log("started sotcked is true ");

        try {
            const res = await fetch(`${import.meta.env.VITE_API_URL}/add-to-cart`, {
                method: "POST",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id, quantity, price, cover_url, title }),
            });
            console.log("backend api call done res is came");

            if (!res.ok) {
                throw new Error(`Add to cart failed (${res.status})`);
            }

            dispatch(setBookToCart({ id, quantity, title, price, cover_url }));
            navigate("/cart");
        } catch (e) {
            console.log("Error Occured", e);
            setErrorMsg("Could not update cart. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={`page-wrapper ${theme}`}>
            <nav className="top-nav">
                <button onClick={() => navigate(-1)} className="flex items-center hover:text-[#f93535]">
                    <ArrowLeft size={20} />
                    <span>Back</span>
                </button>
            </nav>

            <main className="book-details-container">
                <div className="image-section">
                    <img src={cover_url} alt={title} className="book-cover" />
                </div>

                <div className="info-section">
                    <h1 className="book-title">{title}</h1>
                    <p className="book-author">By {author}</p>

                    <div className="price-stock-row">
                        <div className="price-tag">
                            <span className="currency">₹</span>{price}
                        </div>
                        <div className="stock-status">
                            {inStock ? (
                                <span className="stock-count">Only {stock_count} left</span>
                            ) : (
                                <span className="out-of-stock">Out Of Stock</span>
                            )}
                        </div>
                    </div>

                    <p className="book-description">{description}</p>

                    {errorMsg && <p className="text-red-500 mt-2">{errorMsg}</p>}

                    <div className="action-row">
                        <div className="qty-wrapper">
                            <label className="label">Quantity</label>
                            <QuantityStepper
                                quantity={quantity}
                                min={1}
                                max={stock_count ?? Infinity}
                                disabled={!inStock || loading}
                                onChange={setQuantity}
                            />
                        </div>

                        <button
                            onClick={handleAddToCart}
                            disabled={!inStock || loading}
                            className="add-to-cart-btn"
                        >
                            {loading ? <Loader2 className="spinner" /> : <ShoppingCart className="bg-transparent" size={20} />}
                            {existingItem ? "Update & View Cart" : "Add to Cart"}
                        </button>

                        <button className="wishlist-btn">
                            <Heart size={24} />
                        </button>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default BookItems;