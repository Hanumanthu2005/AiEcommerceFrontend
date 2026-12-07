
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useCart } from "../context/CartContext";
import type {
  RazorpayCheckoutOptions,
  RazorpaySuccessResponse,
  RazorpayFailureResponse,
} from "../types/razorpay";

type OrderResponse = {
  id: number;
  status: string;
  totalPrice: number | string;
};

type PaymentResponse = {
  id: number;
  orderId: number;
  amount: number | string;
  status: string;
  transactionId: string | null;
  razorpayOrderId: string;
  razorpayKeyId: string;
};

export default function Checkout() {
  const { items, clearCart } = useCart();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [paidOrder, setPaidOrder] = useState<OrderResponse | null>(null);

  // Retain the created order so payment can be retried without
  // creating another ecommerce order.
  const [pendingOrder, setPendingOrder] =
    useState<OrderResponse | null>(null);

  const token = localStorage.getItem("accessToken");

  const subtotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(price);

  async function startPayment(order: OrderResponse) {
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const paymentResponse = await api.post<PaymentResponse>("/payments", {
        orderId: order.id,
      });

      const payment = paymentResponse.data;

      if (
        !payment.razorpayOrderId ||
        !payment.razorpayKeyId ||
        !Number.isFinite(Number(payment.amount)) ||
        Number(payment.amount) <= 0
      ) {
        throw new Error("The backend returned invalid payment details.");
      }

      if (!window.Razorpay) {
        throw new Error(
          "Razorpay Checkout did not load. Refresh the page and try again."
        );
      }

      const options: RazorpayCheckoutOptions = {
        key: payment.razorpayKeyId,
        amount: Math.round(Number(payment.amount) * 100),
        currency: "INR",
        name: "AiEcommerce",
        description: `Payment for order #${order.id}`,
        order_id: payment.razorpayOrderId,

        handler: async (result: RazorpaySuccessResponse) => {
          setLoading(true);
          setError("");
          setMessage("Verifying your payment securely...");

          try {
            await api.post("/payments/verify", {
              razorpayOrderId: result.razorpay_order_id,
              razorpayPaymentId: result.razorpay_payment_id,
              razorpaySignature: result.razorpay_signature,
            });

            // Only clear the cart after the backend accepts verification.
            clearCart();
            setPaidOrder(order);
            setPendingOrder(null);
            setMessage("");
          } catch {
            setError(
              "We couldn't confirm your payment. Do not pay again yet. " +
                "Check your order and payment status before retrying."
            );
            setMessage("");
          } finally {
            setLoading(false);
          }
        },

        modal: {
          ondismiss: () => {
            setLoading(false);
            setMessage("");
            setError(
              "Checkout was closed. Your order remains pending; you can retry payment."
            );
          },
        },

        theme: {
          color: "#b85c38",
        },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", (result: RazorpayFailureResponse) => {
        setLoading(false);
        setMessage("");
        setError(
          result.error?.description ||
            "Payment failed. Please retry or choose another payment method."
        );
      });

      razorpay.open();
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to initialize payment. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  async function placeOrder() {
    if (!token) {
      navigate("/login");
      return;
    }

    setError("");
    setMessage("");

    if (!pendingOrder && items.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    setLoading(true);

    try {
      let order = pendingOrder;

      if (!order) {
        const response = await api.post<OrderResponse>("/orders", {
          items: items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
        });

        order = response.data;
        setPendingOrder(order);
      }

      await startPayment(order);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to create your order. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  if (paidOrder) {
    return (
      <main className="container checkout-page">
        <section className="checkout-success">
          <h1>Payment verification accepted</h1>
          <p>Your backend accepted the payment verification request.</p>

          <div className="checkout-order-card">
            <p>
              Order ID: <strong>{paidOrder.id}</strong>
            </p>
            <p>
              Status: <strong>{paidOrder.status}</strong>
            </p>
            <p>
              Total:{" "}
              <strong>
                {formatPrice(Number(paidOrder.totalPrice))}
              </strong>
            </p>
          </div>

          <button
            className="primary-button"
            onClick={() => navigate("/products")}
          >
            Continue shopping
          </button>
        </section>
      </main>
    );
  }

  if (items.length === 0 && !pendingOrder) {
    return (
      <main className="container checkout-page">
        <section className="checkout-empty">
          <h1>Your cart is empty</h1>
          <Link to="/products" className="primary-button">
            Browse products
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="container checkout-page">
      <div className="checkout-heading">
        <p className="eyebrow">SECURE CHECKOUT</p>
        <h1>Checkout</h1>
        <p>Review your items and complete your payment.</p>
      </div>

      <div className="checkout-layout">
        <section className="checkout-products">
          <h2>Your items</h2>

          {items.map((item) => (
            <div className="checkout-item" key={item.productId}>
              <div className="checkout-item-image">
                {item.name.charAt(0).toUpperCase()}
              </div>

              <div className="checkout-item-info">
                <strong>{item.name}</strong>
                <p>Quantity: {item.quantity}</p>
              </div>

              <strong>
                {formatPrice(item.price * item.quantity)}
              </strong>
            </div>
          ))}

          {pendingOrder && (
            <p>
              Order #{pendingOrder.id} has been created. Complete its payment
              to continue.
            </p>
          )}

          {!pendingOrder && (
            <Link to="/cart" className="checkout-edit-link">
              Edit cart
            </Link>
          )}
        </section>

        <aside className="checkout-summary">
          <h2>Order summary</h2>

          <div className="summary-row">
            <span>Subtotal estimate</span>
            <strong>{formatPrice(subtotal)}</strong>
          </div>

          <p className="checkout-disclaimer">
            The server determines the final order and payment amounts.
          </p>

          {error && (
            <p className="checkout-error" role="alert">
              {error}
            </p>
          )}

          {message && (
            <p role="status">
              {message}
            </p>
          )}

          <button
            className="primary-button checkout-submit"
            onClick={placeOrder}
            disabled={loading}
          >
            {loading
              ? "Processing..."
              : pendingOrder
                ? "Retry payment"
                : "Place order & pay"}
          </button>
        </aside>
      </div>
    </main>
  );
}
