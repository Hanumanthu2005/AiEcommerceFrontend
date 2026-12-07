
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";

type OrderItem = {
  productId?: number;
  productName?: string;
  name?: string;
  quantity: number;
  price?: number | string;
  subtotal?: number | string;
  totalPrice?: number | string;
};

type Order = {
  id: number;
  userId: number;
  status: string;
  totalPrice: number | string;
  items: OrderItem[];
  createAt?: string;
  createdAt?: string;
  updateAt?: string;
  updatedAt?: string;
};

export default function OrderDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const formatPrice = (value: number | string) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(Number(value));

  const formatDate = (value?: string) => {
    if (!value) return "Unavailable";

    const date = new Date(value);

    return Number.isNaN(date.getTime())
      ? "Unavailable"
      : date.toLocaleString("en-IN", {
          dateStyle: "medium",
          timeStyle: "short",
        });
  };

  const loadOrder = useCallback(async () => {
    if (!id || !/^\d+$/.test(id)) {
      setError("Invalid order ID.");
      setLoading(false);
      return;
    }

    try {
      const response = await api.get<Order>(`/orders/${id}`);
      setOrder(response.data);
      setError("");
    } catch {
      setError("Unable to load this order. It may not exist or you may not have access.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (!localStorage.getItem("accessToken")) {
      navigate("/login");
      return;
    }

    void loadOrder();
  }, [loadOrder, navigate]);

  async function cancelOrder() {
    if (!order || order.status !== "PENDING") return;

    const confirmed = window.confirm(
      `Cancel order #${order.id}? This action cannot be undone.`
    );

    if (!confirmed) return;

    setCancelling(true);
    setError("");
    setNotice("");

    try {
      await api.patch(`/orders/${order.id}/cancel`);

      setNotice("Your order has been cancelled.");
      await loadOrder();
    } catch (err: unknown) {
      const responseMessage =
        typeof err === "object" &&
        err !== null &&
        "response" in err &&
        typeof err.response === "object" &&
        err.response !== null &&
        "data" in err.response &&
        typeof err.response.data === "object" &&
        err.response.data !== null &&
        "message" in err.response.data &&
        typeof err.response.data.message === "string"
          ? err.response.data.message
          : "Unable to cancel this order. It may no longer be eligible.";

      setError(responseMessage);
    } finally {
      setCancelling(false);
    }
  }

  if (loading) {
    return (
      <main className="container order-details-page">
        <p>Loading order details...</p>
      </main>
    );
  }

  if (!order) {
    return (
      <main className="container order-details-page">
        <h1>Order unavailable</h1>
        {error && <p className="order-details-error" role="alert">{error}</p>}
        <Link to="/my-orders">Back to My Orders</Link>
      </main>
    );
  }

  return (
    <main className="container order-details-page">
      <Link to="/my-orders" className="order-back-link">
        ← Back to My Orders
      </Link>

      <div className="order-details-heading">
        <div>
          <p className="eyebrow">ORDER DETAILS</p>
          <h1>Order #{order.id}</h1>
          <p className="order-muted">
            Placed on {formatDate(order.createdAt ?? order.createAt)}
          </p>
        </div>

        <span
          className={`order-status order-status-${order.status.toLowerCase()}`}
        >
          {order.status}
        </span>
      </div>

      {notice && (
        <p className="order-details-success" role="status">
          {notice}
        </p>
      )}

      {error && (
        <p className="order-details-error" role="alert">
          {error}
        </p>
      )}

      <section className="order-details-card">
        <h2>Items in your order</h2>

        {order.items?.length ? (
          order.items.map((item, index) => {
            const unitPrice = Number(item.price ?? 0);
            const lineTotal =
              item.subtotal != null
                ? Number(item.subtotal)
                : item.totalPrice != null
                  ? Number(item.totalPrice)
                  : unitPrice * item.quantity;

            return (
              <div
                className="order-detail-item"
                key={`${item.productId ?? item.productName ?? "item"}-${index}`}
              >
                <div className="order-detail-item-image">
                  {(item.productName ?? item.name ?? "P")
                    .charAt(0)
                    .toUpperCase()}
                </div>

                <div className="order-detail-item-info">
                  <strong>
                    {item.productName ?? item.name ?? `Product #${item.productId ?? ""}`}
                  </strong>
                  <p>Quantity: {item.quantity}</p>
                  {item.price != null && (
                    <p>Unit price: {formatPrice(unitPrice)}</p>
                  )}
                </div>

                <strong>{formatPrice(lineTotal)}</strong>
              </div>
            );
          })
        ) : (
          <p className="order-muted">
            No item details were returned for this order.
          </p>
        )}

        <div className="order-details-total">
          <span>Order total</span>
          <strong>{formatPrice(order.totalPrice)}</strong>
        </div>
      </section>

      <section className="order-details-card order-details-status-card">
        <h2>Order status</h2>
        <p>
          Current status: <strong>{order.status}</strong>
        </p>

        {order.status === "PENDING" && (
          <>
            <p className="order-muted">
              This order is pending. You can request cancellation while it
              remains eligible under the backend's rules.
            </p>

            <button
              type="button"
              className="cancel-order-button"
              onClick={cancelOrder}
              disabled={cancelling}
            >
              {cancelling ? "Cancelling..." : "Cancel order"}
            </button>
          </>
        )}

        {order.status === "CANCELLED" && (
          <p className="order-muted">
            This order has been cancelled.
          </p>
        )}
      </section>
    </main>
  );
}
