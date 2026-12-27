import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import QuantityStepper from "../components/QualityStepper";
import { clearCart } from "../store/cartSlice";

const getItemKey = (item) => item?.bookId ?? item?.book_id;

const Cart = () => {
    const [list, setList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionError, setActionError] = useState("");
    const [updatingBookId, setUpdatingBookId] = useState(null);
    const [clearingCart, setClearingCart] = useState(false);

    const userName = useSelector((state) => state.user.user);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    useEffect(() => {
        const getFullCartData = async () => {
            try {
                setError("");
                const res = await fetch(`${import.meta.env.VITE_API_URL}/cart`, {
                    method: "GET",
                    credentials: "include",
                });
                if (!res.ok) {
                    throw new Error(`Cart request failed (${res.status})`);
                }
                const data = await res.json();
                const cartItems = Array.isArray(data?.data) ? data.data : [];
                setList(cartItems);
            } catch (e) {
                console.error("Error fetching cart details:", e.message);
                setError(e.message);
            } finally {
                setLoading(false);
            }
        };

        getFullCartData();
    }, []);

    const handleQuantityChange = async (item, nextQty) => {
        const itemKey = getItemKey(item);
        if (nextQty < 1 || updatingBookId === itemKey) return;

        const prevList = list;
        setActionError("");
        setUpdatingBookId(itemKey);

        setList((prev) =>
            prev.map((row) =>
                getItemKey(row) === itemKey
                    ? {
                        ...row,
                        quantity: nextQty,
                        itemTotal: nextQty * Number(row.price || 0),
                    }
                    : row
            )
        );

        try {
            const res = await fetch(`${import.meta.env.VITE_API_URL}/add-to-cart`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({
                    id: itemKey,
                    quantity: nextQty,
                }),
            });

            if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                throw new Error(data.message || `Cart update failed (${res.status})`);
            }
        } catch (err) {
            console.error(err);
            setActionError(err.message);
            setList(prevList);
        } finally {
            setUpdatingBookId(null);
        }
    };

    const handleRemoveItem = async (item) => {
        const bookId = getItemKey(item);
        if (bookId == null || updatingBookId === bookId || clearingCart) return;

        const prevList = list;
        setActionError("");
        setUpdatingBookId(bookId);

        setList((prev) => prev.filter((row) => getItemKey(row) !== bookId));

        try {
            const res = await fetch(
                `${import.meta.env.VITE_API_URL}/cart/${bookId}`,
                {
                    method: "DELETE",
                    credentials: "include",
                }
            );

            if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                throw new Error(data.message || `Remove item failed (${res.status})`);
            }
        } catch (err) {
            console.error(err);
            setActionError(err.message);
            setList(prevList);
        } finally {
            setUpdatingBookId(null);
        }
    };

    const handleEmptyCart = async () => {
        if (list.length === 0 || clearingCart) return;

        const prevList = list;
        setActionError("");
        setClearingCart(true);
        setList([]);

        try {
            const res = await fetch(`${import.meta.env.VITE_API_URL}/cart`, {
                method: "DELETE",
                credentials: "include",
            });

            if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                throw new Error(data.message || `Empty cart failed (${res.status})`);
            }
            dispatch(clearCart());
        } catch (err) {
            console.error(err);
            setActionError(err.message);
            setList(prevList);
        } finally {
            setClearingCart(false);
        }
    };

    const grandTotal = list.reduce((acc, curr) => {
        const itemTotal = Number(curr?.itemTotal ?? (Number(curr?.quantity || 0) * Number(curr?.price || 0)));
        return acc + itemTotal;
    }, 0);

    if (loading) return <div style={{ textAlign: "center", marginTop: "50px" }}>Loading Cart...</div>;
    if (error) return <div style={{ textAlign: "center", marginTop: "50px", color: "#e74c3c" }}>{error}</div>;

    const handleCheckout = () => {
        navigate("/checkout", { state: { total: grandTotal } });
    };

    return (
        <div style={{
            padding: "20px",
            maxWidth: "1200px",
            margin: "0 auto",
            fontFamily: "Arial, sans-serif"
        }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px" }}>
                <h3 style={{ margin: 0 }}>{userName}'s Cart</h3>
                {list.length > 0 && (
                    <button
                        type="button"
                        onClick={handleEmptyCart}
                        disabled={clearingCart}
                        style={{
                            padding: "8px 16px",
                            margin: "4px",
                            borderRadius: "8px",
                            border: "1px solid #e74c3c",
                            backgroundColor: "transparent",
                            color: "#e74c3c",
                            fontWeight: "bold",
                            cursor: clearingCart ? "not-allowed" : "pointer",
                            opacity: clearingCart ? 0.5 : 1,
                        }}
                    >
                        {clearingCart ? "Emptying..." : "Empty Cart"}
                    </button>
                )}
            </div>
            <hr />

            {actionError && (
                <p style={{ color: "#e74c3c", marginTop: "12px" }}>{actionError}</p>
            )}

            <ul style={{ listStyle: "none", padding: 0 }}>
                {list.map((each) => {
                    const itemKey = getItemKey(each);
                    const isBusy = updatingBookId === itemKey || clearingCart;
                    const itemTotal = Number(each?.itemTotal ?? (Number(each?.quantity || 0) * Number(each?.price || 0)));

                    return (
                        <li key={itemKey} className="cart-item" style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            borderBottom: "1px solid #ddd",
                            padding: "20px 0",
                            gap: "20px"
                        }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "clamp(15px, 4vw, 40px)", flex: 2 }}>
                                <img
                                    src={each.cover_url}
                                    alt={each.title}
                                    className="book-img"
                                    style={{
                                        width: "clamp(60px, 12vw, 150px)",
                                        height: "auto",
                                        aspectRatio: "3/4",
                                        objectFit: "cover",
                                        borderRadius: "8px",
                                        boxShadow: "0 4px 8px rgba(0,0,0,0.1)"
                                    }}
                                />
                                <div>
                                    <h2 style={{ margin: 0, fontSize: "clamp(16px, 2.5vw, 28px)" }}>
                                        {each.title}
                                    </h2>
                                    <p style={{
                                        color: "#008e5f",
                                        fontSize: "clamp(14px, 1.5vw, 20px)",
                                        marginTop: "8px"
                                    }}>
                                        Price: ₹{Number(each.price || 0).toFixed(2)}
                                    </p>
                                </div>
                            </div>

                            <div style={{ textAlign: "right", flex: 1 }}>
                                <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                                    <span style={{ fontSize: "clamp(14px, 1.6vw, 18px)" }}>Qty:</span>
                                    <QuantityStepper
                                        quantity={each.quantity}
                                        min={1}
                                        max={each.stock_count ?? Infinity}
                                        disabled={isBusy}
                                        onChange={(nextQty) => handleQuantityChange(each, nextQty)}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveItem(each)}
                                        disabled={isBusy}
                                        style={{
                                            padding: "6px 12px",
                                            borderRadius: "6px",
                                            border: "1px solid #ff6b6b",
                                            backgroundColor: "transparent",
                                            color: "#ff6b6b",
                                            cursor: isBusy ? "not-allowed" : "pointer",
                                            opacity: isBusy ? 0.5 : 1,
                                        }}
                                    >
                                        Remove
                                    </button>
                                </div>
                                <p style={{
                                    margin: "10px 0 0 0",
                                    fontWeight: "bold",
                                    color: "#47bada",
                                    fontSize: "clamp(16px, 2vw, 26px)"
                                }}>
                                    Total: ₹{itemTotal.toFixed(2)}
                                </p>
                            </div>
                        </li>
                    );
                })}
            </ul>

            {list.length > 0 ? (
                <div style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '16px',
                    justifyContent: "space-between",
                    alignItems: 'center',
                    marginTop: "40px",
                    padding: "30px",
                    backgroundColor: "#171a3c",
                    borderRadius: "12px",
                    border: "1px solid #eee"
                }}>
                    <h2 style={{ backgroundColor: "transparent", color: "#fff", margin: 0, fontSize: "clamp(24px, 4vw, 42px)" }}>
                        Grand Total: <span style={{ backgroundColor: "transparent", color: "#27ae60" }}>₹{grandTotal.toFixed(2)}</span>
                    </h2>
                    <button
                        type="button"
                        onClick={handleCheckout}
                        style={{
                            padding: "clamp(12px, 1.5vw, 20px) clamp(30px, 3vw, 60px)",
                            color: "white",
                            border: "none",
                            borderRadius: "8px",
                            cursor: "pointer",
                            fontWeight: "bold",
                            fontSize: "clamp(16px, 1.8vw, 22px)",
                            transition: "background 0.3s"
                        }}
                        className="bg-[#0984e3] hover:bg-[#2454f3]"
                    >
                        Proceed to Checkout
                    </button>
                </div>
            ) : (
                <div style={{ textAlign: "center", marginTop: "50px" }}>
                    <p style={{ fontSize: "20px", marginBottom: "16px" }}>Your cart is empty.</p>
                    <button
                        type="button"
                        onClick={() => navigate("/books")}
                        className="bg-[#0984e3] hover:bg-[#2454f3] text-white px-6 py-2 rounded-lg"
                    >
                        Browse Books
                    </button>
                </div>
            )}
        </div>
    );
};

export default Cart;
