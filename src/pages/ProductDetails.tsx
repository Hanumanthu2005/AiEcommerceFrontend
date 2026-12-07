
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";
import { useCart } from "../context/CartContext";

type Product = {
  id: number;
  name: string;
  description: string;
  imageUrl?: string | null;
  sku: string;
  price: number;
  sellerId: number;
  categoryId: number;
  categoryName: string;
  createdAt: string;
};

export default function ProductDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [added, setAdded] = useState(false);

  function handleImageError(
    event: React.SyntheticEvent<HTMLImageElement>
  ) {
    event.currentTarget.style.display = "none";

    const fallback =
      event.currentTarget.nextElementSibling as HTMLElement | null;

    if (fallback) {
      fallback.style.display = "flex";
    }
  }

  useEffect(() => {
    const controller = new AbortController();

    async function loadProduct() {
      setLoading(true);
      setError("");
      setProduct(null);

      try {
        const response = await api.get<Product>(`/products/${id}`, {
          signal: controller.signal,
        });
        setProduct(response.data);
      } catch {
        if (!controller.signal.aborted) {
          setError("Unable to load this product. It may not exist.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    if (!id || !/^\d+$/.test(id)) {
      setError("Invalid product ID.");
      setLoading(false);
      return;
    }

    loadProduct();

    return () => controller.abort();
  }, [id]);

  function handleAddToCart() {
    if (!product) return;

    for (let index = 0; index < quantity; index++) {
      addToCart({
        productId: product.id,
        name: product.name,
        price: Number(product.price),
        description: product.description,
        categoryName: product.categoryName,
      });
    }

    setAdded(true);
  }

  if (loading) {
    return (
      <main className="container product-details-message">
        <p className="muted">Loading product...</p>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="container product-details-message">
        <h1 className="page-title">Product unavailable</h1>
        <p className="muted">{error || "This product could not be found."}</p>
        <Link to="/products" className="primary-button">
          Back to products
        </Link>
      </main>
    );
  }

  return (
    <main className="container product-details-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <Link to="/products">Products</Link>
        <span>/</span>
        <span>{product.name}</span>
      </nav>

      <section className="product-details-layout">
        <div
          className="product-details-image"
          aria-label={`${product.name} image`}
        >
          {product.imageUrl ? (
            <img
              className="product-image"
              src={product.imageUrl}
              alt={product.name}
              onError={handleImageError}
            />
          ) : null}

          <div
            className="product-placeholder"
            aria-hidden="true"
            style={{ display: product.imageUrl ? "none" : "flex" }}
          >
            <span>{product.name.charAt(0).toUpperCase()}</span>
          </div>
        </div>

        <div className="product-details-info">
          <p className="product-category">
            {product.categoryName || "General"}
          </p>

          <h1>{product.name}</h1>

          <p className="product-details-price">
            {Number(product.price).toLocaleString("en-IN", {
              style: "currency",
              currency: "INR",
            })}
          </p>

          <p className="product-details-description">{product.description}</p>

          <p className="product-sku">SKU: {product.sku}</p>

          <div className="quantity-control">
            <label htmlFor="quantity">Quantity</label>
            <div className="quantity-buttons">
              <button
                type="button"
                aria-label="Decrease quantity"
                disabled={quantity <= 1}
                onClick={() => setQuantity((current) => current - 1)}
              >
                −
              </button>
              <span>{quantity}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                disabled={quantity >= 99}
                onClick={() => setQuantity((current) => current + 1)}
              >
                +
              </button>
            </div>
          </div>

          <p className="product-line-total">
            Subtotal:{" "}
            <strong>
              {(Number(product.price) * quantity).toLocaleString("en-IN", {
                style: "currency",
                currency: "INR",
              })}
            </strong>
          </p>

          <button
            type="button"
            className="primary-button details-add-button"
            onClick={handleAddToCart}
          >
            {added ? "Add more to cart" : "Add to cart"}
          </button>

          {added && (
            <div className="add-confirmation" role="status">
              Added to your cart.
              <button type="button" onClick={() => navigate("/cart")}>
                View cart
              </button>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
