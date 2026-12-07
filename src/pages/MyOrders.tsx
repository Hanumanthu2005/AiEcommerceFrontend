
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";

type OrderItem = {
  productId?: number;
  productName?: string;
  quantity?: number;
  price?: number | string;
};

type Order = {
  id: number;
  status: string;
  totalPrice: number | string;
  createAt?: string;
  createdAt?: string;
  items?: OrderItem[];
};

type OrderPage = {
  content: Order[];
  totalPages: number;
  number: number;
};

export default function MyOrders() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!localStorage.getItem("accessToken")) {
      navigate("/login");
      return;
    }

    let active = true;

    async function loadOrders() {
      try {
        const response = await api.get<OrderPage | Order[]>(
          "/orders/my-orders",
          {
            params: { page: 0, size: 20 },
          }
        );

        const data = response.data;
        const list = Array.isArray(data) ? data : data.content;

        if (active) {
          setOrders(list);
        }
      } catch {
        if (active) {
          setError("Unable to load your orders. Please try again.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadOrders();

    return () => {
      active = false;
    };
  }, [navigate]);

  const formatPrice = (value: number | string) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(Number(value));

  const formatDate = (value?: string) => {
    if (!value) return "Date unavailable";

    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? "Date unavailable"
      : date.toLocaleString("en-IN", {
          dateStyle: "medium",
          timeStyle: "short",
        });
  };

  if (loading) {
    return (
      <main className="container my-orders-page">
        <p>Loading your orders...</p>
      </main>
    );
  }

  return (
    <main className="container my-orders-page">
      <div className="my-orders-heading">
        <div>
          <p className="eyebrow">YOUR ACCOUNT</p>
          <h1>My Orders</h1>
          <p>Review your purchases and order status.</p>
        </div>

        <Link to="/products" className="primary-button">
          Continue shopping
        </Link>
      </div>

      {error && (
        <div className="orders-message orders-error" role="alert">
          {error}
        </div>
      )}

      {!error && orders.length === 0 && (
        <section className="orders-empty">
          <h2>No orders yet</h2>
          <p>Your completed order requests will appear here.</p>
          <Link to="/products" className="primary-button">
            Explore products
          </Link>
        </section>
      )}

      {!error && orders.length > 0 && (
        <div className="orders-list">
          {orders.map((order) => (
            <article className="order-card" key={order.id}>
              <div className="order-card-header">
                <div>
                  <p className="order-label">ORDER</p>
                  <h2>#{order.id}</h2>
                </div>

                <span
                  className={`order-status order-status-${order.status.toLowerCase()}`}
                >
                  {order.status}
                </span>
              </div>

              <div className="order-card-details">
                <div>
                  <span>Placed on</span>
                  <strong>
                    {formatDate(order.createdAt ?? order.createAt)}
                  </strong>
                </div>

                <div>
                  <span>Order total</span>
                  <strong>{formatPrice(order.totalPrice)}</strong>
                </div>

                <div>
                  <span>Items</span>
                  <strong>
                    {order.items?.reduce(
                      (total, item) => total + (item.quantity ?? 0),
                      0
                    ) ?? "—"}
                  </strong>
                </div>
              </div>

              <div className="order-card-footer">
                <Link to={`/orders/${order.id}`}>
                  View order details
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
