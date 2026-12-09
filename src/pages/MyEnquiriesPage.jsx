import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";

export default function MyEnquiriesPage() {
  const [enquiries, setEnquiries] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadMyEnquiries() {
      setLoading(true);
      try {
        const data = await apiRequest(`/enquiries/my?page=${page}&page_size=${pageSize}`);
        setEnquiries(data.enquiries || []);
        setTotal(data.total || (data.enquiries || []).length);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadMyEnquiries();
  }, [page]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="container">
      <div className="section-heading" style={{ marginBottom: "20px" }}>
        <div>
          <span className="section-kicker">CUSTOMER SUPPORT</span>
          <h1>My Product Enquiries</h1>
        </div>
        <span className="catalog-count">{total} total enquiries</span>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="catalog-state">
          <span className="loading-spinner" />
          <p>Loading enquiries...</p>
        </div>
      ) : enquiries.length === 0 ? (
        <div className="panel empty-state">
          <h3>No enquiries yet</h3>
          <p>Browse our products and ask the shop owner any question!</p>
          <Link to="/" className="btn btn-primary" style={{ marginTop: "10px" }}>
            Browse Products
          </Link>
        </div>
      ) : (
        <>
          {enquiries.map((enq) => (
            <div className="panel" key={enq.id}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
                <h3>{enq.subject}</h3>
                <span className={`status-pill status-${enq.status}`}>{enq.status}</span>
              </div>

              <p style={{ fontSize: "0.85rem", color: "#64748b", margin: "4px 0 10px" }}>
                <Link to={`/products/${enq.product_id}`} style={{ color: "#2563eb", fontWeight: 600 }}>
                  View Product #{enq.product_id}
                </Link>{" "}
                • {new Date(enq.created_at).toLocaleString()}
              </p>

              <p>{enq.message}</p>

              {enq.admin_reply && (
                <div className="reply-box">
                  <strong>Shop Owner Reply:</strong>
                  <p style={{ marginTop: "4px" }}>{enq.admin_reply}</p>
                </div>
              )}
            </div>
          ))}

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
    </div>
  );
}
