import React, { useCallback, useEffect, useState } from "react";
import { apiRequest, getImageUrl } from "../api/client";

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState("enquiries");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Create Product State
  const [sku, setSku] = useState("");
  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [mrp, setMrp] = useState("");
  const [offerPercentage, setOfferPercentage] = useState("0");
  const [stockQuantity, setStockQuantity] = useState("10");
  const [specRows, setSpecRows] = useState([{ key: "Warranty", value: "1 Year" }]);
  const [files, setFiles] = useState([]);

  // Manage Products State
  const [products, setProducts] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [editFiles, setEditFiles] = useState([]);

  // Enquiries State
  const [enquiries, setEnquiries] = useState([]);
  const [enqTotal, setEnqTotal] = useState(0);
  const [enqPage, setEnqPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");
  const [productFilter, setProductFilter] = useState("");
  const [replyTexts, setReplyTexts] = useState({});

  const loadEnquiries = useCallback(async () => {
    try {
      const params = new URLSearchParams({ page: String(enqPage), page_size: "10" });
      if (statusFilter) params.set("status_filter", statusFilter);
      if (productFilter.trim()) params.set("product_id", productFilter.trim());
      const data = await apiRequest(`/enquiries/admin/all?${params.toString()}`);
      setEnquiries(data.enquiries || []);
      setEnqTotal(data.total || (data.enquiries || []).length);
    } catch (err) {
      setError(err.message);
    }
  }, [enqPage, productFilter, statusFilter]);

  const loadProducts = useCallback(async () => {
    try {
      const data = await apiRequest("/products/?page=1&page_size=50");
      setProducts(Array.isArray(data) ? data : data.products || []);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    loadEnquiries();
  }, [loadEnquiries]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const addSpecRow = () => setSpecRows([...specRows, { key: "", value: "" }]);

  const updateSpecRow = (idx, field, val) => {
    const updated = [...specRows];
    updated[idx][field] = val;
    setSpecRows(updated);
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    const specsObject = {};
    specRows.forEach((row) => {
      if (row.key.trim()) specsObject[row.key.trim()] = row.value;
    });

    try {
      const product = await apiRequest("/products/", {
        method: "POST",
        body: JSON.stringify({
          sku,
          name,
          brand,
          category,
          description,
          specifications: specsObject,
          mrp: Number(mrp),
          offer_percentage: Number(offerPercentage),
          stock_quantity: Number(stockQuantity),
        }),
      });

      if (files.length > 0) {
        const formData = new FormData();
        Array.from(files).forEach((file) => formData.append("files", file));
        await apiRequest(`/products/${product.id}/images`, {
          method: "POST",
          body: formData,
        });
      }

      setMessage(`Product "${product.name}" created successfully!`);
      setSku("");
      setName("");
      setBrand("");
      setCategory("");
      setDescription("");
      setMrp("");
      setFiles([]);
      loadProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  const startEditProduct = (product) => {
    setEditingProduct(product);
    setEditForm({
      name: product.name || "",
      brand: product.brand || "",
      category: product.category || "",
      description: product.description || "",
      mrp: product.mrp || "",
      offer_percentage: product.offer_percentage || "0",
      stock_quantity: product.stock_quantity ?? 0,
      is_active: product.is_active !== false,
    });
    setEditFiles([]);
  };

  const handleUpdateProduct = async (e) => {
    e.preventDefault();
    if (!editingProduct) return;
    setError("");
    setMessage("");
    try {
      await apiRequest(`/products/${editingProduct.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          name: editForm.name,
          brand: editForm.brand,
          category: editForm.category,
          description: editForm.description,
          mrp: Number(editForm.mrp),
          offer_percentage: Number(editForm.offer_percentage),
          stock_quantity: Number(editForm.stock_quantity),
          is_active: Boolean(editForm.is_active),
        }),
      });

      if (editFiles.length > 0) {
        const formData = new FormData();
        Array.from(editFiles).forEach((file) => formData.append("files", file));
        await apiRequest(`/products/${editingProduct.id}/images`, {
          method: "POST",
          body: formData,
        });
      }

      setMessage(`Updated "${editForm.name}" successfully!`);
      setEditingProduct(null);
      loadProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSetPrimaryImage = async (productId, imageId) => {
    setError("");
    try {
      await apiRequest(`/products/${productId}/images/${imageId}/primary`, {
        method: "PATCH",
      });
      setMessage("Primary image updated!");
      await loadProducts();
      const refreshed = await apiRequest(`/products/${productId}`);
      setEditingProduct(refreshed);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteImage = async (productId, imageId) => {
    setError("");
    try {
      await apiRequest(`/products/${productId}/images/${imageId}`, {
        method: "DELETE",
      });
      setMessage("Image deleted!");
      await loadProducts();
      const refreshed = await apiRequest(`/products/${productId}`);
      setEditingProduct(refreshed);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteProduct = async (productId, productName) => {
    if (!window.confirm(`Delete "${productName}" permanently?`)) return;
    setError("");
    setMessage("");
    try {
      await apiRequest(`/products/${productId}`, { method: "DELETE" });
      setMessage(`Deleted "${productName}"`);
      if (editingProduct?.id === productId) setEditingProduct(null);
      loadProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleReplySubmit = async (enquiryId) => {
    const reply = replyTexts[enquiryId];
    if (!reply || reply.trim().length < 2) return;
    setError("");
    try {
      await apiRequest(`/enquiries/admin/${enquiryId}/reply`, {
        method: "POST",
        body: JSON.stringify({ admin_reply: reply }),
      });
      setMessage(`Replied to enquiry #${enquiryId}`);
      loadEnquiries();
    } catch (err) {
      setError(err.message);
    }
  };

  const enqTotalPages = Math.max(1, Math.ceil(enqTotal / 10));

  return (
    <div className="container">
      <h1 style={{ marginBottom: "16px" }}>Shop Owner Dashboard</h1>

      <div className="tabs">
        <button
          className={`tab-btn ${activeTab === "enquiries" ? "active" : ""}`}
          onClick={() => setActiveTab("enquiries")}
        >
          Customer Enquiries ({enqTotal})
        </button>
        <button
          className={`tab-btn ${activeTab === "manage_products" ? "active" : ""}`}
          onClick={() => setActiveTab("manage_products")}
        >
          Manage Products ({products.length})
        </button>
        <button
          className={`tab-btn ${activeTab === "add_product" ? "active" : ""}`}
          onClick={() => setActiveTab("add_product")}
        >
          + Upload New Product
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      {activeTab === "add_product" && (
        <form className="panel" onSubmit={handleCreateProduct}>
          <h2 style={{ marginBottom: "16px" }}>Upload Product with Offers &amp; Images</h2>
          <div className="reg-grid-2">
            <div className="form-group">
              <label>SKU (Unique Code)</label>
              <input className="input" value={sku} onChange={(e) => setSku(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Product Name</label>
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Brand</label>
              <input className="input" value={brand} onChange={(e) => setBrand(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Category</label>
              <input className="input" value={category} onChange={(e) => setCategory(e.target.value)} required />
            </div>
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea className="textarea" value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>

          <div className="reg-grid-3">
            <div className="form-group">
              <label>MRP (₹)</label>
              <input className="input" type="number" step="0.01" value={mrp} onChange={(e) => setMrp(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Offer Discount (%)</label>
              <input className="input" type="number" step="0.01" value={offerPercentage} onChange={(e) => setOfferPercentage(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Stock Quantity</label>
              <input className="input" type="number" value={stockQuantity} onChange={(e) => setStockQuantity(e.target.value)} required />
            </div>
          </div>

          <div className="form-group">
            <label>Specifications</label>
            {specRows.map((row, idx) => (
              <div key={idx} style={{ display: "flex", gap: "8px", marginBottom: "8px" }}>
                <input
                  className="input"
                  placeholder="Key (e.g. RAM)"
                  value={row.key}
                  onChange={(e) => updateSpecRow(idx, "key", e.target.value)}
                />
                <input
                  className="input"
                  placeholder="Value (e.g. 8GB)"
                  value={row.value}
                  onChange={(e) => updateSpecRow(idx, "value", e.target.value)}
                />
              </div>
            ))}
            <button type="button" className="btn btn-outline" onClick={addSpecRow}>
              + Add Specification
            </button>
          </div>

          <div className="form-group">
            <label>Product Images (Max 10)</label>
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={(e) => setFiles(e.target.files)}
            />
          </div>

          <button className="btn btn-primary" type="submit">
            Publish Product
          </button>
        </form>
      )}

      {activeTab === "manage_products" && (
        <div>
          {editingProduct && (
            <form className="panel" onSubmit={handleUpdateProduct}>
              <div className="reg-section-head" style={{ marginBottom: "14px" }}>
                <h2>Editing: {editingProduct.name}</h2>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setEditingProduct(null)}
                >
                  Cancel
                </button>
              </div>

              <div className="reg-grid-2">
                <div className="form-group">
                  <label>Product Name</label>
                  <input
                    className="input"
                    value={editForm.name}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Brand</label>
                  <input
                    className="input"
                    value={editForm.brand}
                    onChange={(e) => setEditForm({ ...editForm, brand: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Category</label>
                  <input
                    className="input"
                    value={editForm.category}
                    onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Active on Storefront</label>
                  <select
                    className="select"
                    value={String(editForm.is_active)}
                    onChange={(e) =>
                      setEditForm({ ...editForm, is_active: e.target.value === "true" })
                    }
                  >
                    <option value="true">Active (Visible)</option>
                    <option value="false">Hidden</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  className="textarea"
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                />
              </div>

              <div className="reg-grid-3">
                <div className="form-group">
                  <label>MRP (₹)</label>
                  <input
                    className="input"
                    type="number"
                    step="0.01"
                    value={editForm.mrp}
                    onChange={(e) => setEditForm({ ...editForm, mrp: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Offer (%)</label>
                  <input
                    className="input"
                    type="number"
                    step="0.01"
                    value={editForm.offer_percentage}
                    onChange={(e) =>
                      setEditForm({ ...editForm, offer_percentage: e.target.value })
                    }
                  />
                </div>
                <div className="form-group">
                  <label>Stock Quantity</label>
                  <input
                    className="input"
                    type="number"
                    value={editForm.stock_quantity}
                    onChange={(e) =>
                      setEditForm({ ...editForm, stock_quantity: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              {/* Manage Existing Images */}
              <div className="form-group">
                <label>Manage Existing Images</label>
                <div className="admin-image-grid">
                  {(editingProduct.images || []).map((img) => (
                    <div className="admin-image-tile" key={img.id}>
                      <img src={getImageUrl(img.image_url)} alt="Product" />
                      <div className="admin-image-actions">
                        {img.is_primary ? (
                          <span className="status-pill status-REPLIED">Primary</span>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => handleSetPrimaryImage(editingProduct.id, img.id)}
                          >
                            Set Primary
                          </button>
                        )}
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDeleteImage(editingProduct.id, img.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label>Upload More Images</label>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={(e) => setEditFiles(e.target.files)}
                />
              </div>

              <button className="btn btn-primary" type="submit">
                Save Product Changes
              </button>
            </form>
          )}

          <div className="admin-product-list">
            {products.map((p) => (
              <div className="panel admin-product-row" key={p.id}>
                <div className="admin-product-info">
                  <img
                    src={getImageUrl(
                      p.images?.find((i) => i.is_primary)?.image_url ||
                        p.images?.[0]?.image_url
                    )}
                    alt={p.name}
                    className="admin-thumb"
                  />
                  <div>
                    <h3>{p.name}</h3>
                    <p className="muted-text">
                      SKU: {p.sku} • ₹{Number(p.selling_price).toLocaleString("en-IN")} •{" "}
                      {p.stock_quantity} in stock
                    </p>
                  </div>
                </div>
                <div className="admin-row-actions">
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => startEditProduct(p)}
                  >
                    Edit &amp; Images
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDeleteProduct(p.id, p.name)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "enquiries" && (
        <div>
          <div className="filter-bar">
            <select
              className="select"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setEnqPage(1);
              }}
            >
              <option value="">All Statuses</option>
              <option value="OPEN">OPEN</option>
              <option value="REPLIED">REPLIED</option>
            </select>
            <input
              className="input"
              type="number"
              placeholder="Filter by Product ID..."
              value={productFilter}
              onChange={(e) => {
                setProductFilter(e.target.value);
                setEnqPage(1);
              }}
            />
          </div>

          {enquiries.length === 0 ? (
            <div className="panel">
              <p className="muted-text">No enquiries match the selected filters.</p>
            </div>
          ) : (
            enquiries.map((enq) => (
              <div className="panel" key={enq.id}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: "12px" }}>
                  <h3>
                    {enq.subject} (Product #{enq.product_id})
                  </h3>
                  <span className={`status-pill status-${enq.status}`}>{enq.status}</span>
                </div>
                <p style={{ margin: "8px 0" }}>{enq.message}</p>

                {enq.admin_reply ? (
                  <div className="reply-box">
                    <strong>Your Reply:</strong>
                    <p>{enq.admin_reply}</p>
                  </div>
                ) : (
                  <div style={{ display: "flex", gap: "8px", marginTop: "12px" }}>
                    <input
                      className="input"
                      placeholder="Write your reply to the customer..."
                      value={replyTexts[enq.id] || ""}
                      onChange={(e) =>
                        setReplyTexts({ ...replyTexts, [enq.id]: e.target.value })
                      }
                    />
                    <button
                      className="btn btn-primary"
                      onClick={() => handleReplySubmit(enq.id)}
                    >
                      Reply
                    </button>
                  </div>
                )}
              </div>
            ))
          )}

          {enqTotalPages > 1 && (
            <div className="pagination-bar">
              <button
                type="button"
                className="btn btn-outline"
                disabled={enqPage <= 1}
                onClick={() => setEnqPage((p) => Math.max(1, p - 1))}
              >
                ← Previous
              </button>
              <span className="pagination-info">
                Page {enqPage} of {enqTotalPages}
              </span>
              <button
                type="button"
                className="btn btn-outline"
                disabled={enqPage >= enqTotalPages}
                onClick={() => setEnqPage((p) => Math.min(enqTotalPages, p + 1))}
              >
                Next →
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
