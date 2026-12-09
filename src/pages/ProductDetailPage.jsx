import React, { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiRequest, getImageUrl } from "../api/client";
import { useAuth } from "../context/AuthContext";
import StarRating from "../components/StarRating";

export default function ProductDetailPage() {
  const { id } = useParams();
  const { user, role, wishlist, toggleWishlist } = useAuth();

  const [product, setProduct] = useState(null);
  const [selectedImage, setSelectedImage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Reviews State
  const [reviewsData, setReviewsData] = useState({
    total: 0,
    average_rating: 0,
    reviews: [],
  });
  const [reviewPage, setReviewPage] = useState(1);
  const reviewPageSize = 5;
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [ratingInput, setRatingInput] = useState(5);
  const [commentInput, setCommentInput] = useState("");
  const [reviewMsg, setReviewMsg] = useState("");
  const [reviewErr, setReviewErr] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  // Enquiry Form State
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [enquiryMsg, setEnquiryMsg] = useState("");
  const [enquiryErr, setEnquiryErr] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadProduct = useCallback(async () => {
    try {
      const data = await apiRequest(`/products/${id}`);
      setProduct(data);
      setSelectedImage((prev) => {
        if (prev && data.images?.some((img) => img.image_url === prev)) return prev;
        return (
          data.images?.find((img) => img.is_primary)?.image_url ||
          data.images?.[0]?.image_url ||
          ""
        );
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  const loadReviews = useCallback(async () => {
    setReviewsLoading(true);
    try {
      const data = await apiRequest(
        `/products/${id}/reviews?page=${reviewPage}&page_size=${reviewPageSize}`
      );
      setReviewsData({
        total: data.total || 0,
        average_rating: data.average_rating || 0,
        reviews: data.reviews || [],
      });
      if (user?.id && Array.isArray(data.reviews)) {
        const mine = data.reviews.find((r) => r.customer_id === user.id);
        if (mine) {
          setRatingInput(mine.rating);
          setCommentInput(mine.comment || "");
        }
      }
    } catch {
      // Keep reviews empty on error without breaking product view
    } finally {
      setReviewsLoading(false);
    }
  }, [id, reviewPage, user?.id]);

  useEffect(() => {
    loadProduct();
  }, [loadProduct]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewErr("");
    setReviewMsg("");
    setReviewSubmitting(true);

    try {
      await apiRequest(`/products/${id}/reviews`, {
        method: "POST",
        body: JSON.stringify({
          rating: Number(ratingInput),
          comment: commentInput.trim() ? commentInput.trim() : null,
        }),
      });
      setReviewMsg("Thank you! Your rating and review have been saved.");
      await Promise.all([loadReviews(), loadProduct()]);
    } catch (err) {
      setReviewErr(err.message);
    } finally {
      setReviewSubmitting(false);
    }
  };

  const handleEnquirySubmit = async (e) => {
    e.preventDefault();
    setEnquiryErr("");
    setEnquiryMsg("");
    setSubmitting(true);

    try {
      await apiRequest("/enquiries/", {
        method: "POST",
        body: JSON.stringify({
          product_id: Number(id),
          subject,
          message,
        }),
      });
      setEnquiryMsg("Your enquiry has been sent to the shop owner!");
      setSubject("");
      setMessage("");
    } catch (err) {
      setEnquiryErr(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container catalog-state">
        <span className="loading-spinner" />
        <p>Loading product details...</p>
      </div>
    );
  }
  if (error) return <div className="container alert alert-error">{error}</div>;
  if (!product) return null;

  const isSaved = wishlist.includes(product.id);
  const reviewTotalPages = Math.max(1, Math.ceil(reviewsData.total / reviewPageSize));

  return (
    <div className="container">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Storefront</Link>
        <span aria-hidden="true">/</span>
        <span>{product.category}</span>
        <span aria-hidden="true">/</span>
        <strong>{product.name}</strong>
      </nav>

      <div className="panel detail-layout">
        {/* Image Gallery */}
        <div>
          <div className="gallery-main-wrap">
            <img
              className="gallery-main"
              src={getImageUrl(selectedImage)}
              alt={product.name}
            />
            {Number(product.offer_percentage) > 0 && (
              <span className="offer-badge">{Number(product.offer_percentage)}% OFF</span>
            )}
          </div>
          <div className="thumb-row">
            {product.images?.map((img) => (
              <img
                key={img.id}
                src={getImageUrl(img.image_url)}
                alt="Thumbnail"
                className={`thumb-img ${selectedImage === img.image_url ? "active" : ""}`}
                onClick={() => setSelectedImage(img.image_url)}
              />
            ))}
          </div>
        </div>

        {/* Product Info */}
        <div>
          <div className="detail-top-meta">
            <span className="brand-tag">
              {product.brand} • {product.category}
            </span>
            <button
              type="button"
              className={`btn btn-outline btn-sm ${isSaved ? "saved-outline" : ""}`}
              onClick={() => toggleWishlist(product.id)}
            >
              {isSaved ? "♥ Saved" : "♡ Save Item"}
            </button>
          </div>

          <h1 style={{ marginTop: "8px" }}>{product.name}</h1>
          <div className="detail-rating-row">
            <StarRating
              value={reviewsData.average_rating || product.average_rating || 0}
              count={reviewsData.total || product.review_count || 0}
            />
            <span className="sku-chip">SKU: {product.sku}</span>
          </div>

          <div className="price-row" style={{ margin: "16px 0" }}>
            <span className="selling-price" style={{ fontSize: "1.95rem" }}>
              ₹{Number(product.selling_price).toLocaleString("en-IN")}
            </span>
            {Number(product.offer_percentage) > 0 && (
              <>
                <span className="mrp-price">
                  ₹{Number(product.mrp).toLocaleString("en-IN")}
                </span>
                <span className="status-pill status-REPLIED">
                  Save {Number(product.offer_percentage)}% (₹
                  {Number(product.discount_amount).toLocaleString("en-IN")})
                </span>
              </>
            )}
          </div>

          <p className="detail-description">{product.description}</p>

          <div className="availability-box">
            <span
              className={`stock-label ${
                product.stock_quantity <= 0 ? "out-of-stock" : ""
              }`}
            >
              <span />
              {product.stock_quantity > 0
                ? `In Stock — ${product.stock_quantity} units available at Ganaraj Electronics`
                : "Currently Out of Stock"}
            </span>
          </div>

          {/* Specifications Table */}
          <h3 style={{ marginTop: "24px" }}>Specifications</h3>
          <table className="specs-table">
            <tbody>
              {Object.entries(product.specifications || {}).map(([key, val]) => (
                <tr key={key}>
                  <th>{key}</th>
                  <td>{String(val)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Ratings & Comments Section */}
      <div className="detail-bottom-grid">
        <div className="panel" id="reviews">
          <div className="section-subhead">
            <div>
              <h2>Ratings &amp; Customer Reviews</h2>
              <p className="muted-text">
                Share your experience with {product.name}
              </p>
            </div>
            <div className="rating-summary-pill">
              <span className="rating-big">
                {Number(reviewsData.average_rating || 0).toFixed(1)}
              </span>
              <div>
                <StarRating value={reviewsData.average_rating || 0} size="sm" />
                <small>{reviewsData.total} review{reviewsData.total === 1 ? "" : "s"}</small>
              </div>
            </div>
          </div>

          {role === "CUSTOMER" ? (
            <form onSubmit={handleReviewSubmit} className="review-form">
              {reviewMsg && <div className="alert alert-success">{reviewMsg}</div>}
              {reviewErr && <div className="alert alert-error">{reviewErr}</div>}

              <div className="form-group">
                <label>Your Rating ({ratingInput} / 5)</label>
                <StarRating
                  value={ratingInput}
                  interactive
                  onChange={setRatingInput}
                  size="lg"
                />
              </div>

              <div className="form-group">
                <label>Your Comment (Optional)</label>
                <textarea
                  className="textarea"
                  rows={3}
                  maxLength={5000}
                  placeholder="Write what you liked or any feedback about performance, build quality, or value..."
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                />
              </div>

              <button
                className="btn btn-primary"
                type="submit"
                disabled={reviewSubmitting}
              >
                {reviewSubmitting ? "Submitting..." : "Submit Rating & Review"}
              </button>
            </form>
          ) : (
            <div className="review-login-prompt">
              <p>Log in as a Customer to rate this product and post a review.</p>
              <Link to="/auth" className="btn btn-outline btn-sm">
                Login to Review
              </Link>
            </div>
          )}

          <div className="reviews-list">
            {reviewsLoading ? (
              <p className="muted-text">Loading reviews...</p>
            ) : reviewsData.reviews.length === 0 ? (
              <p className="muted-text">
                No reviews yet. Be the first customer to review this product!
              </p>
            ) : (
              reviewsData.reviews.map((rev) => (
                <div className="review-card" key={rev.id}>
                  <div className="review-card-head">
                    <div>
                      <StarRating value={rev.rating} size="sm" />
                      <span className="review-author">
                        Customer #{rev.customer_id}
                        {user?.id === rev.customer_id ? " (You)" : ""}
                      </span>
                    </div>
                    <span className="review-date">
                      {new Date(rev.updated_at || rev.created_at).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                  {rev.comment && <p className="review-comment">{rev.comment}</p>}
                </div>
              ))
            )}

            {reviewTotalPages > 1 && (
              <div className="pagination-bar" style={{ marginTop: "14px" }}>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  disabled={reviewPage <= 1}
                  onClick={() => setReviewPage((p) => Math.max(1, p - 1))}
                >
                  ← Prev
                </button>
                <span className="pagination-info">
                  Page {reviewPage} / {reviewTotalPages}
                </span>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  disabled={reviewPage >= reviewTotalPages}
                  onClick={() => setReviewPage((p) => Math.min(reviewTotalPages, p + 1))}
                >
                  Next →
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Product Enquiry Section */}
        <div className="panel">
          <h2>Have a question about this product?</h2>
          <p className="muted-text" style={{ marginTop: "4px" }}>
            Send a direct enquiry to the Ganaraj Electronics shop owner.
          </p>

          {role === "CUSTOMER" ? (
            <form onSubmit={handleEnquirySubmit} style={{ marginTop: "16px" }}>
              {enquiryMsg && <div className="alert alert-success">{enquiryMsg}</div>}
              {enquiryErr && <div className="alert alert-error">{enquiryErr}</div>}

              <div className="form-group">
                <label>Subject</label>
                <input
                  className="input"
                  type="text"
                  placeholder="e.g., Warranty details or bulk discount"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  required
                  minLength={3}
                />
              </div>

              <div className="form-group">
                <label>Your Enquiry Message</label>
                <textarea
                  className="textarea"
                  rows={4}
                  placeholder="Ask the shop owner about availability, delivery, or specs..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                  minLength={5}
                />
              </div>

              <button className="btn btn-primary" type="submit" disabled={submitting}>
                {submitting ? "Sending..." : "Send Enquiry"}
              </button>
            </form>
          ) : (
            <div style={{ marginTop: "16px" }}>
              <p style={{ marginBottom: "12px", color: "#64748b" }}>
                Please log in as a Customer to send an enquiry to the shop owner.
              </p>
              <Link to="/auth" className="btn btn-primary">
                Login to Make Enquiry
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
