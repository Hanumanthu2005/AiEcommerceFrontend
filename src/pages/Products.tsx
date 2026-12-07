
import { useEffect, useState } from "react";
import api from "../api/axios";
import { useCart } from "../context/CartContext";
import { useNavigate } from "react-router-dom";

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

type ProductPage = {
  content: Product[];
  totalPages: number;
  totalElements: number;
  number: number;
  size: number;
};

export default function Products() {
  const [products, setProducts] = useState<Product[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { addToCart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    const controller = new AbortController();

    async function loadProducts() {
      setLoading(true);
      setError("");

      try {
        const response = await api.get<ProductPage>("/products", {
          params: {
            page,
            size: 12,
            ...(minPrice !== "" ? { minPrice } : {}),
            ...(maxPrice !== "" ? { maxPrice } : {}),
          },
          signal: controller.signal,
        });

        setProducts(response.data.content);
        setTotalPages(response.data.totalPages);
      } catch (err) {
        if (controller.signal.aborted) return;

        setError(
          "Unable to load products. Check your backend connection and try again."
        );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadProducts();

    return () => controller.abort();
  }, [page, minPrice, maxPrice]);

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

  function applyFilters(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (
      (minPrice !== "" && Number(minPrice) < 0) ||
      (maxPrice !== "" && Number(maxPrice) < 0) ||
      (minPrice !== "" &&
        maxPrice !== "" &&
        Number(minPrice) > Number(maxPrice))
    ) {
      setError("Enter valid prices. Minimum price cannot exceed maximum price.");
      return;
    }

    setPage(0);
  }

  return (
    <main className="container products-page">
      <div className="products-heading">
        <div>
          <p className="muted">THE COLLECTION</p>
          <h1 className="page-title">Discover products</h1>
          <p className="muted">Find something that fits your everyday life.</p>
        </div>

        <span className="products-count">
          {loading ? "Loading..." : `${products.length} products shown`}
        </span>
      </div>

      <form className="product-filters" onSubmit={applyFilters}>
        <div>
          <label htmlFor="minPrice">Minimum price (₹)</label>
          <input
            id="minPrice"
            type="number"
            min="0"
            step="0.01"
            value={minPrice}
            onChange={(event) => setMinPrice(event.target.value)}
            placeholder="0"
          />
        </div>

        <div>
          <label htmlFor="maxPrice">Maximum price (₹)</label>
          <input
            id="maxPrice"
            type="number"
            min="0"
            step="0.01"
            value={maxPrice}
            onChange={(event) => setMaxPrice(event.target.value)}
            placeholder="No limit"
          />
        </div>

        <button className="primary-button" type="submit">
          Apply filters
        </button>

        <button
          className="secondary-button"
          type="button"
          onClick={() => {
            setMinPrice("");
            setMaxPrice("");
            setPage(0);
          }}
        >
          Clear
        </button>
      </form>

      {error && (
        <p className="product-error" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p className="muted products-message">Loading products...</p>
      ) : products.length === 0 && !error ? (
        <p className="muted products-message">
          No products found. Try changing your filters.
        </p>
      ) : (
        <div className="product-grid">
          
      {products.map((product) => (
        <article className="product-card" key={product.id}>
          <button
            type="button"
            className="product-image-button"
            onClick={() => navigate(`/products/${product.id}`)}
            aria-label={`View ${product.name}`}
          >
            {product.imageUrl ? (
              <img
                className="product-image"
                src={product.imageUrl}
                alt={product.name}
                loading="lazy"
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
            <span className="product-view-label">View details</span>
          </button>

          <div className="product-card-content">
            <p className="product-category">
              {product.categoryName || "General"}
            </p>

            <h2>{product.name}</h2>

            <p className="product-description">{product.description}</p>

            <div className="product-card-bottom">
              <span className="product-price">
                {Number(product.price).toLocaleString("en-IN", {
                  style: "currency",
                  currency: "INR",
                })}
              </span>
            </div>

            <button
              type="button"
              className="primary-button add-to-cart-button"
              onClick={() =>
                addToCart({
                  productId: product.id,
                  name: product.name,
                  price: Number(product.price),
                  description: product.description,
                  categoryName: product.categoryName,
                })
              }
            >
              Add to cart
            </button>
          </div>
        </article>
      ))}

        </div>
      )}

      {!loading && totalPages > 1 && (
        <nav className="pagination" aria-label="Product pages">
          <button
            className="secondary-button"
            disabled={page === 0}
            onClick={() => setPage((current) => current - 1)}
          >
            Previous
          </button>

          <span>
            Page {page + 1} of {totalPages}
          </span>

          <button
            className="secondary-button"
            disabled={page + 1 >= totalPages}
            onClick={() => setPage((current) => current + 1)}
          >
            Next
          </button>
        </nav>
      )}
    </main>
  );
}
