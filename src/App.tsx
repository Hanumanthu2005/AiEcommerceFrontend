
import { Link, Route, Routes } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Products from "./pages/Products";
import ProductDetails from "./pages/ProductDetails";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import MyOrders from "./pages/MyOrders";
import { useCart } from "./context/CartContext";
import OrderDetails from "./pages/OrderDetails";
import { useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoutes";
import MyAccount from "./pages/MyAccount";
// import SellerRoute from "./context/SellerRoute";
// import CreateProduct from "./pages/CreateProduct";
function Home() {
  return (
    <main className="container" style={{ paddingBlock: 64 }}>
      <p className="muted">WELCOME TO AIECOMMERCE</p>
      <h1 className="page-title">Thoughtful shopping starts here.</h1>
      <p className="muted">
        Discover products selected for your everyday needs.
      </p>
      <Link className="primary-button" to="/products">
        Explore products
      </Link>
    </main>
  );
}

function NotFound() {
  return (
    <main className="container" style={{ paddingBlock: 48 }}>
      <h1 className="page-title">Page not found</h1>
      <Link to="/">Return home</Link>
    </main>
  );
}

export default function App() {
  const { cartCount } = useCart();
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <>
      <header
        style={{
          background: "#fff",
          borderBottom: "1px solid var(--border)",
        }}
      >
        <nav
          className="container"
          style={{
            minHeight: 72,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 20,
          }}
        >
          <Link
            to="/"
            style={{
              fontFamily: "Manrope",
              fontWeight: 800,
              fontSize: 22,
            }}
          >
            AiEcommerce<span style={{ color: "var(--accent)" }}>.</span>
          </Link>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 22,
              flexWrap: "wrap",
            }}
          >
            <Link to="/products">Shop</Link>

            <Link to="/cart" className="cart-link">
              Cart <span className="cart-count">{cartCount}</span>
            </Link>

            {isAuthenticated ? (
              <>
                {["SELLER", "ROLE_SELLER", "ADMIN", "ROLE_ADMIN"].includes(
                  user?.role.toUpperCase() ?? ""
                ) && (
                  <Link to="/seller/products/create">Create Product</Link>
                )}

                <Link to="/my-orders">My Orders</Link>
                <Link to="/account">My Account</Link>

                <button
                  type="button"
                  className="primary-button"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login">Login</Link>
                <Link to="/register" className="primary-button">
                  Sign up
                </Link>
              </>
            )}
          </div>
        </nav>
      </header>

      <Routes>
        {/* <Route element={<SellerRoute />}>
          <Route
            path="/seller/products/create"
            element={<CreateProduct />}
          />
        </Route> */}
        <Route element={<ProtectedRoute />}>
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/my-orders" element={<MyOrders />} />
          <Route path="/orders/:id" element={<OrderDetails />} />
          <Route path="/account" element={<MyAccount />} />
        </Route>
        <Route path="/" element={<Home />} />
        <Route path="/products" element={<Products />} />
        <Route path="/products/:id" element={<ProductDetails />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
