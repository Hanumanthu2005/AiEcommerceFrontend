
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  UserRound,
  Mail,
  ShieldCheck,
  Package,
  ShoppingBag,
  LogOut,
} from "lucide-react";

export default function MyAccount() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/", { replace: true });
  }

  if (!user) {
    return (
      <main className="container account-page">
        <h1>Account unavailable</h1>
        <Link to="/login" className="primary-button">
          Log in
        </Link>
      </main>
    );
  }

  return (
    <main className="container account-page">
      <header className="account-heading">
        <div className="account-avatar">
          <UserRound size={34} />
        </div>

        <div>
          <p className="eyebrow">YOUR ACCOUNT</p>
          <h1>My Account</h1>
          <p className="account-muted">
            Manage your account and explore your purchases.
          </p>
        </div>
      </header>

      <section className="account-card">
        <h2>Account information</h2>

        <div className="account-info-row">
          <Mail size={19} />
          <div>
            <span>Email address</span>
            <strong>{user.email || "Not available"}</strong>
          </div>
        </div>

        <div className="account-info-row">
          <UserRound size={19} />
          <div>
            <span>Account ID</span>
            <strong>{user.userId || "Not available"}</strong>
          </div>
        </div>

        <div className="account-info-row">
          <ShieldCheck size={19} />
          <div>
            <span>Role</span>
            <strong>{user.role || "Not available"}</strong>
          </div>
        </div>
      </section>

      <section className="account-card">
        <h2>Quick links</h2>

        <Link to="/my-orders" className="account-link">
          <Package size={20} />
          <span>
            <strong>My Orders</strong>
            <small>View your order history and order details.</small>
          </span>
        </Link>

        <Link to="/products" className="account-link">
          <ShoppingBag size={20} />
          <span>
            <strong>Continue shopping</strong>
            <small>Explore available products.</small>
          </span>
        </Link>
      </section>

      <button
        type="button"
        className="account-logout-button"
        onClick={handleLogout}
      >
        <LogOut size={18} />
        Log out
      </button>
    </main>
  );
}
