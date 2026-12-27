import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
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
    const { id: paramId } = useParams();

    const [bookData, setBookData] = useState(location.state?.fullBookData || null);
    const [fetching, setFetching] = useState(!location.state?.fullBookData && Boolean(paramId));
    const [fetchError, setFetchError] = useState("");
    const [wishlisted, setWishlisted] = useState(false);

    useEffect(() => {
        if (location.state?.fullBookData) {
            setBookData(location.state.fullBookData);
            setFetching(false);
            setFetchError("");
            return;
        }
        if (!paramId) return;

        const fetchBook = async () => {
            setFetching(true);
            setFetchError("");
            try {
                const res = await fetch(`${import.meta.env.VITE_API_URL}/books/${paramId}`, {
                    method: "GET",
                    credentials: "include",
                });
                if (!res.ok) {
                    throw new Error("Book not found");
                }
                const data = await res.json();
                setBookData(data);
            } catch (e) {
                setFetchError(e.message || "Could not load book details.");
                setBookData(null);
            } finally {
                setFetching(false);
            }
        };
        fetchBook();
    }, [paramId, location.state?.fullBookData]);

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

    if (fetching) {
        return (
            <div className={`error-screen ${theme}`}>
                <p>Loading book details...</p>
            </div>
        );
    }

    if (!bookData) {
        return (
            <div className={`error-screen ${theme}`}>
                <p>{fetchError || "No book data found."}</p>
                <button onClick={() => navigate("/books")} className="store-btn">Browse Books</button>
            </div>
        );
    }

    const { title, price, description, author, cover_url, stock_count } = bookData;
    const inStock = Number(stock_count ?? 0) > 0;

    const handleAddToCart = async () => {
        if (!inStock || loading) return;
        setLoading(true);
        setErrorMsg("");

        try {
            const res = await fetch(`${import.meta.env.VITE_API_URL}/add-to-cart`, {
                method: "POST",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id, quantity, price, cover_url, title }),
            });

            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                throw new Error(data.message || `Add to cart failed (${res.status})`);
            }

            dispatch(setBookToCart({ id, quantity, title, price, cover_url }));
            navigate("/cart");
        } catch (e) {
            console.error("Error Occurred", e);
            setErrorMsg(e.message || "Could not update cart. Please try again.");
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
                            <span className="currency">₹</span>{Number(price || 0).toFixed(2)}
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

                        <button
                            type="button"
                            className="wishlist-btn"
                            aria-label="Toggle wishlist"
                            onClick={() => setWishlisted((w) => !w)}
                            style={{ color: wishlisted ? "#ef4444" : undefined }}
                        >
                            <Heart size={24} fill={wishlisted ? "#ef4444" : "none"} />
                        </button>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default BookItems;
