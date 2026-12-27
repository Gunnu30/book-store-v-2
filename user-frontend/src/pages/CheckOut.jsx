import { useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { clearCart } from "../store/cartSlice";

const Checkout = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const userName = useSelector((state) => state.user.user);
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState("");
    const amount = Number(location.state?.total || 0);

    const simulatePayment = async () => {
        setError("");

        if (!window.Razorpay) {
            setError("Payment gateway failed to load. Please check your internet connection and refresh.");
            return;
        }
        if (!import.meta.env.VITE_RAZORPAY_KEY) {
            setError("Razorpay key is not configured.");
            return;
        }

        setIsProcessing(true);

        const options = {
            key: import.meta.env.VITE_RAZORPAY_KEY,
            amount: Math.round(amount * 100),
            currency: "INR",
            name: "BookWebStore",
            description: "Order Checkout",
            handler: async function (response) {
                try {
                    const res = await fetch(`${import.meta.env.VITE_API_URL}/confirm-payment`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            paymentId: response.razorpay_payment_id,
                            amount
                        }),
                        credentials: "include"
                    });

                    if (res.ok) {
                        dispatch(clearCart());
                        navigate(`/track-order?id=${encodeURIComponent(response.razorpay_payment_id)}`);
                    } else {
                        const data = await res.json().catch(() => ({}));
                        setError(data.message || "Payment succeeded, but failed to clear cart.");
                    }
                } catch (err) {
                    console.error("Post-payment error:", err);
                    setError("Network error while confirming payment.");
                } finally {
                    setIsProcessing(false);
                }
            },
            prefill: {
                name: userName || "",
            },
            theme: { color: "#0984e3" },
            modal: {
                ondismiss: function () {
                    setIsProcessing(false);
                }
            }
        };

        const rzp = new window.Razorpay(options);
        rzp.on("payment.failed", function (resp) {
            setError(resp?.error?.description || "Payment failed. Please try again.");
            setIsProcessing(false);
        });
        rzp.open();
    };

    return (
        <div style={{ textAlign: "center", padding: "60px 20px", maxWidth: "560px", margin: "0 auto", fontFamily: "Arial" }}>
            <h2 style={{ fontSize: "2rem", fontWeight: "bold", marginBottom: "20px" }}>Confirm Your Purchase</h2>
            <div style={{ margin: "20px 0", padding: "24px", border: "1px solid #444", borderRadius: "10px" }}>
                <p>Order Total: <strong style={{ fontSize: "24px" }}>₹{amount.toFixed(2)}</strong></p>
            </div>

            {error && <p style={{ color: "#ef4444", marginBottom: "16px" }}>{error}</p>}

            {amount <= 0 ? (
                <div>
                    <p style={{ marginBottom: "16px", opacity: 0.8 }}>No items ready for checkout.</p>
                    <button
                        type="button"
                        onClick={() => navigate("/books")}
                        style={{
                            padding: "12px 32px",
                            backgroundColor: "#0984e3",
                            color: "white",
                            border: "none",
                            borderRadius: "6px",
                            fontSize: "16px",
                            cursor: "pointer"
                        }}
                    >
                        Browse Books
                    </button>
                </div>
            ) : (
                <button
                    type="button"
                    onClick={simulatePayment}
                    disabled={isProcessing}
                    style={{
                        padding: "15px 40px",
                        backgroundColor: isProcessing ? "#ccc" : "#27ae60",
                        color: "white",
                        border: "none",
                        borderRadius: "6px",
                        fontSize: "18px",
                        cursor: isProcessing ? "not-allowed" : "pointer"
                    }}
                >
                    {isProcessing ? "Opening Secure Gateway..." : "Pay Now"}
                </button>
            )}
        </div>
    );
};

export default Checkout;
