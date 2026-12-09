import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest, getImageUrl } from "../api/client";
import { useAuth } from "../context/AuthContext";
import GanarajLogo from "../components/GanarajLogo";
import StarRating from "../components/StarRating";

function getProductImage(product, index = 0) {
  if (index === 0) {
    return (
      product.images?.find((image) => image.is_primary)?.image_url ||
      product.images?.[0]?.image_url ||
      product.image_url ||
      ""
    );
  }
  return product.images?.[index]?.image_url || getProductImage(product, 0);
}

function formatPrice(value) {
  const amount = Number(value);
  return Number.isFinite(amount)
    ? `₹${amount.toLocaleString("en-IN")}`
    : "Price on request";
}

export default function HomePage() {
  const { wishlist, toggleWishlist } = useAuth();
  const [products, setProducts] = useState([]);
  const [totalProducts, setTotalProducts] = useState(0);
  const [page, setPage] = useState(1);
  const pageSize = 12;

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All products");
  const [sortBy, setSortBy] = useState("featured");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [onlySaved, setOnlySaved] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [quickViewImg, setQuickViewImg] = useState("");
  const [hoveredId, setHoveredId] = useState(null);

  const searchInputRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      if (e.key === "Escape" && quickViewProduct) {
        setQuickViewProduct(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [quickViewProduct]);

  useEffect(() => {
    let active = true;

    async function loadProducts() {
      setLoading(true);
      setError("");
      try {
        const data = await apiRequest(`/products/?page=${page}&page_size=${pageSize}`);
        const productList = Array.isArray(data) ? data : data?.products;

        if (!Array.isArray(productList)) {
          throw new Error("The product list could not be loaded. Please try again.");
        }

        if (active) {
          setProducts(productList);
          setTotalProducts(typeof data?.total === "number" ? data.total : productList.length);
        }
      } catch (err) {
        if (active) setError(err.message || "Unable to load products.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProducts();
    return () => {
      active = false;
    };
  }, [page]);

  const categories = useMemo(
    () => [
      "All products",
      ...new Set(
        products
          .map((product) => product.category)
          .filter((value) => typeof value === "string" && value.trim())
      ),
    ],
    [products]
  );

  const visibleProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    const filtered = products.filter((product) => {
      const matchesCategory =
        category === "All products" || product.category === category;
      const matchesStock = !inStockOnly || Number(product.stock_quantity) > 0;
      const matchesSaved = !onlySaved || wishlist.includes(product.id);
      const searchableText = [
        product.name,
        product.brand,
        product.category,
        product.description,
        product.sku,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return (
        matchesCategory &&
        matchesStock &&
        matchesSaved &&
        (!query || searchableText.includes(query))
      );
    });

    const sorted = [...filtered];
    if (sortBy === "price_asc") {
      sorted.sort((a, b) => Number(a.selling_price) - Number(b.selling_price));
    } else if (sortBy === "price_desc") {
      sorted.sort((a, b) => Number(b.selling_price) - Number(a.selling_price));
    } else if (sortBy === "rating") {
      sorted.sort((a, b) => Number(b.average_rating || 0) - Number(a.average_rating || 0));
    } else if (sortBy === "discount") {
      sorted.sort(
        (a, b) => Number(b.offer_percentage || 0) - Number(a.offer_percentage || 0)
      );
    }
    return sorted;
  }, [category, inStockOnly, onlySaved, products, search, sortBy, wishlist]);

  const openQuickView = (product) => {
    setQuickViewProduct(product);
    setQuickViewImg(getProductImage(product, 0));
  };

  const totalPages = Math.max(1, Math.ceil(totalProducts / pageSize));

  return (
    <main>
      <section className="container">
        {/* Hero Banner with Ganaraj Electronics Logo & Name */}
        <div className="hero">
          <div className="hero-copy">
            <div className="hero-brand-banner">
              <GanarajLogo size={54} variant="light" subtitle="Authorized Tech &amp; Appliance Store" />
            </div>
            <span className="hero-eyebrow">WELCOME TO GANARAJ ELECTRONICS</span>
            <h1>Smart tech, honest deals, direct store support.</h1>
            <p>
              Discover curated smartphones, laptops, and everyday electronics at{" "}
              <strong>Ganaraj Electronics</strong> — compare specs, read verified customer
              reviews, and message the shop owner directly.
            </p>
            <div className="hero-actions">
              <a className="btn btn-hero" href="#catalog">
                Shop the Collection <span aria-hidden="true">↓</span>
              </a>
              <Link className="btn btn-hero-secondary" to="/auth">
                Join &amp; Enquire
              </Link>
            </div>
            <div className="hero-trust-row">
              <span>✓ 100% Genuine Warranty</span>
              <span>✓ Direct Owner Replies</span>
              <span>✓ Verified Customer Ratings</span>
            </div>
          </div>

          <div className="hero-art" aria-hidden="true">
            <div className="hero-orbit hero-orbit-back" />
            <div className="hero-orbit hero-orbit-front" />
            <div className="hero-device">
              <span className="device-camera" />
              <span className="device-screen">
                <GanarajLogo size={56} showText={false} />
                <span className="device-brand-name">GANARAJ</span>
                <span className="device-brand-sub">ELECTRONICS</span>
              </span>
            </div>
            <div className="hero-spark hero-spark-one">✦</div>
            <div className="hero-spark hero-spark-two">✦</div>
          </div>

          <div className="hero-footnote">
            <span className="hero-footnote-dot" />
            {totalProducts > 0
              ? `${totalProducts} products ready to explore`
              : "Browse our latest collection"}
          </div>
        </div>

        {/* Storefront Catalog */}
        <section className="catalog-section" id="catalog">
          <div className="section-heading">
            <div>
              <span className="section-kicker">GANARAJ ELECTRONICS CATALOGUE</span>
              <h2>Find your next favourite</h2>
              <p>Filter by category, sort by best deals or ratings, and save items to your shortlist.</p>
            </div>
            {!loading && !error && (
              <span className="catalog-count">
                Showing {visibleProducts.length} of {totalProducts}{" "}
                {totalProducts === 1 ? "product" : "products"}
              </span>
            )}
          </div>

          {/* Interactive Category Pills */}
          <div className="category-pills" role="tablist" aria-label="Product categories">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={category === cat && !onlySaved}
                className={`category-pill ${category === cat && !onlySaved ? "active" : ""}`}
                onClick={() => {
                  setCategory(cat);
                  setOnlySaved(false);
                }}
              >
                {cat}
              </button>
            ))}
            <button
              type="button"
              className={`category-pill saved-pill ${onlySaved ? "active" : ""}`}
              onClick={() => setOnlySaved((prev) => !prev)}
            >
              ♥ Saved ({wishlist.length})
            </button>
          </div>

          {/* Search, Sort & Stock Tools */}
          <div className="catalog-tools">
            <label className="search-field">
              <span className="search-icon" aria-hidden="true">
                ⌕
              </span>
              <span className="sr-only">Search products</span>
              <input
                ref={searchInputRef}
                className="input"
                type="search"
                placeholder="Search products, brands, SKU..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              <kbd>Ctrl K</kbd>
            </label>

            <label className="category-select-label">
              <span className="sr-only">Sort products</span>
              <select
                className="select catalog-category-select"
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
              >
                <option value="featured">Sort: Featured</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
                <option value="discount">Biggest Discount</option>
              </select>
            </label>

            <label className="stock-toggle">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
              />
              <span>In stock only</span>
            </label>
          </div>

          {error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}

          {loading ? (
            <div className="catalog-state" role="status">
              <span className="loading-spinner" />
              <p>Loading Ganaraj Electronics catalogue...</p>
            </div>
          ) : !error && visibleProducts.length === 0 ? (
            <div className="catalog-state empty-state">
              <span className="empty-state-icon" aria-hidden="true">
                ◌
              </span>
              <h3>{products.length ? "No matches found" : "The catalogue is empty"}</h3>
              <p>
                {products.length
                  ? "Try clearing your search or filters to see more products."
                  : "New products will appear here as soon as they are available."}
              </p>
              {(search || category !== "All products" || inStockOnly || onlySaved) && (
                <button
                  className="btn btn-outline"
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setCategory("All products");
                    setInStockOnly(false);
                    setOnlySaved(false);
                  }}
                >
                  Reset all filters
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="product-grid">
                {visibleProducts.map((product) => {
                  const offer = Number(product.offer_percentage) || 0;
                  const outOfStock = Number(product.stock_quantity) <= 0;
                  const isSaved = wishlist.includes(product.id);
                  const hasSecondImage = (product.images?.length || 0) > 1;
                  const displayedImg =
                    hoveredId === product.id && hasSecondImage
                      ? getProductImage(product, 1)
                      : getProductImage(product, 0);

                  return (
                    <article
                      className="card product-card"
                      key={product.id}
                      onMouseEnter={() => setHoveredId(product.id)}
                      onMouseLeave={() => setHoveredId(null)}
                    >
                      <div className="product-img-wrap">
                        <Link
                          className="product-img-link"
                          to={`/products/${product.id}`}
                          aria-label={`View ${product.name}`}
                        >
                          <img
                            src={getImageUrl(displayedImg)}
                            alt={product.name}
                            loading="lazy"
                          />
                        </Link>

                        {offer > 0 && (
                          <span className="offer-badge">{offer}% OFF</span>
                        )}

                        <button
                          type="button"
                          className={`wishlist-btn ${isSaved ? "saved" : ""}`}
                          onClick={() => toggleWishlist(product.id)}
                          aria-label={isSaved ? "Remove from saved" : "Save product"}
                          title={isSaved ? "Saved in shortlist" : "Save to shortlist"}
                        >
                          {isSaved ? "♥" : "♡"}
                        </button>

                        <button
                          type="button"
                          className="quick-view-btn"
                          onClick={() => openQuickView(product)}
                        >
                          Quick View
                        </button>
                      </div>

                      <div className="card-body">
                        <div className="product-meta">
                          <span className="brand-tag">
                            {product.brand || product.category || "Electronics"}
                          </span>
                          <span
                            className={`stock-label ${outOfStock ? "out-of-stock" : ""}`}
                          >
                            <span />
                            {outOfStock ? "Out of stock" : `${product.stock_quantity} in stock`}
                          </span>
                        </div>

                        <h3 className="product-title">
                          <Link to={`/products/${product.id}`}>{product.name}</Link>
                        </h3>

                        <StarRating
                          value={product.average_rating || 0}
                          count={product.review_count || 0}
                          size="sm"
                        />

                        <p className="product-description">
                          {product.description || "A quality pick from Ganaraj Electronics."}
                        </p>

                        <div className="price-row">
                          <span className="selling-price">
                            {formatPrice(product.selling_price)}
                          </span>
                          {Number(product.mrp) > Number(product.selling_price) && (
                            <span className="mrp-price">{formatPrice(product.mrp)}</span>
                          )}
                        </div>

                        <div className="card-actions-row">
                          <Link
                            className="btn btn-primary btn-sm"
                            to={`/products/${product.id}`}
                            style={{ flex: 1 }}
                          >
                            View &amp; Enquire
                          </Link>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => openQuickView(product)}
                          >
                            Preview
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {totalPages > 1 && (
                <div className="pagination-bar">
                  <button
                    type="button"
                    className="btn btn-outline"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    ← Previous
                  </button>
                  <span className="pagination-info">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    type="button"
                    className="btn btn-outline"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  >
                    Next →
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </section>

      {/* Interactive Quick View Modal */}
      {quickViewProduct && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={quickViewProduct.name}
          onClick={(e) => {
            if (e.target === e.currentTarget) setQuickViewProduct(null);
          }}
        >
          <div className="modal-card">
            <button
              type="button"
              className="modal-close"
              onClick={() => setQuickViewProduct(null)}
              aria-label="Close preview"
            >
              ✕
            </button>

            <div className="modal-grid">
              <div>
                <img
                  className="modal-main-img"
                  src={getImageUrl(quickViewImg)}
                  alt={quickViewProduct.name}
                />
                {quickViewProduct.images?.length > 1 && (
                  <div className="thumb-row">
                    {quickViewProduct.images.map((img) => (
                      <img
                        key={img.id}
                        src={getImageUrl(img.image_url)}
                        alt="Thumbnail"
                        className={`thumb-img ${quickViewImg === img.image_url ? "active" : ""}`}
                        onClick={() => setQuickViewImg(img.image_url)}
                      />
                    ))}
                  </div>
                )}
              </div>

              <div className="modal-info">
                <span className="brand-tag">
                  {quickViewProduct.brand} • {quickViewProduct.category}
                </span>
                <h2>{quickViewProduct.name}</h2>
                <StarRating
                  value={quickViewProduct.average_rating || 0}
                  count={quickViewProduct.review_count || 0}
                />

                <div className="price-row" style={{ margin: "14px 0" }}>
                  <span className="selling-price" style={{ fontSize: "1.6rem" }}>
                    {formatPrice(quickViewProduct.selling_price)}
                  </span>
                  {Number(quickViewProduct.mrp) > Number(quickViewProduct.selling_price) && (
                    <span className="mrp-price">{formatPrice(quickViewProduct.mrp)}</span>
                  )}
                  {Number(quickViewProduct.offer_percentage) > 0 && (
                    <span className="status-pill status-REPLIED">
                      {Number(quickViewProduct.offer_percentage)}% OFF
                    </span>
                  )}
                </div>

                <p className="modal-desc">{quickViewProduct.description}</p>

                {Object.keys(quickViewProduct.specifications || {}).length > 0 && (
                  <div className="modal-specs">
                    {Object.entries(quickViewProduct.specifications)
                      .slice(0, 4)
                      .map(([k, v]) => (
                        <div className="modal-spec-chip" key={k}>
                          <span>{k}:</span> <strong>{String(v)}</strong>
                        </div>
                      ))}
                  </div>
                )}

                <div className="modal-actions">
                  <Link
                    to={`/products/${quickViewProduct.id}`}
                    className="btn btn-primary"
                    style={{ flex: 1 }}
                    onClick={() => setQuickViewProduct(null)}
                  >
                    Full Details, Reviews &amp; Enquiry →
                  </Link>
                  <button
                    type="button"
                    className={`btn btn-outline ${
                      wishlist.includes(quickViewProduct.id) ? "saved-outline" : ""
                    }`}
                    onClick={() => toggleWishlist(quickViewProduct.id)}
                  >
                    {wishlist.includes(quickViewProduct.id) ? "♥ Saved" : "♡ Save"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
