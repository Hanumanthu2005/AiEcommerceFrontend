
import { Link, useNavigate } from "react-router-dom";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "../context/CartContext";

export default function Cart() {
  const { items, updateQuantity, removeFromCart } = useCart();
  const navigate = useNavigate();

  const subtotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(price);

  if (items.length === 0) {
    return (
      <main className="container cart-page">
        <div className="cart-empty">
          <ShoppingBag size={52} strokeWidth={1.4} />
          <h1>Your cart is empty</h1>
          <p>Discover something you’ll love.</p>
          <Link to="/products" className="primary-button">
            Continue shopping
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="container cart-page">
      <div className="cart-heading">
        <div>
          <p className="eyebrow">YOUR SELECTION</p>
          <h1>Shopping Cart</h1>
        </div>
        <span>{items.length} product(s)</span>
      </div>

      <div className="cart-layout">
        <section className="cart-items">
          {items.map((item) => (
            <article className="cart-item" key={item.productId}>
              <div className="cart-item-image">
                {item.name.charAt(0).toUpperCase()}
              </div>

              <div className="cart-item-info">
                <p className="cart-category">{item.categoryName}</p>
                <Link
                  to={`/products/${item.productId}`}
                  className="cart-product-name"
                >
                  {item.name}
                </Link>
                <p className="cart-product-description">
                  {item.description}
                </p>
                <strong>{formatPrice(item.price)}</strong>

                <div className="cart-item-actions">
                  <div className="quantity-control">
                    <button
                      type="button"
                      aria-label={`Decrease quantity of ${item.name}`}
                      disabled={item.quantity <= 1}
                      onClick={() =>
                        updateQuantity(item.productId, item.quantity - 1)
                      }
                    >
                      <Minus size={15} />
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      type="button"
                      aria-label={`Increase quantity of ${item.name}`}
                      onClick={() =>
                        updateQuantity(item.productId, item.quantity + 1)
                      }
                    >
                      <Plus size={15} />
                    </button>
                  </div>

                  <button
                    type="button"
                    className="remove-item-button"
                    onClick={() => removeFromCart(item.productId)}
                  >
                    <Trash2 size={15} />
                    Remove
                  </button>
                </div>
              </div>

              <strong className="cart-line-total">
                {formatPrice(item.price * item.quantity)}
              </strong>
            </article>
          ))}
        </section>

        <aside className="cart-summary">
          <h2>Order Summary</h2>

          <div className="summary-row">
            <span>Items</span>
            <span>
              {items.reduce((total, item) => total + item.quantity, 0)}
            </span>
          </div>

          <div className="summary-row">
            <span>Subtotal</span>
            <span>{formatPrice(subtotal)}</span>
          </div>

          <div className="summary-row">
            <span>Shipping</span>
            <span>Calculated at checkout</span>
          </div>

          <div className="summary-total">
            <span>Estimated total</span>
            <strong>{formatPrice(subtotal)}</strong>
          </div>

          <p className="cart-note">
            Final order pricing is calculated by the server.
          </p>

          <button
            type="button"
            className="primary-button cart-checkout-button"
            onClick={() => navigate("/checkout")}
          >
            Proceed to checkout
          </button>

          <Link to="/products" className="continue-shopping">
            Continue shopping
          </Link>
        </aside>
      </div>
    </main>
  );
}
