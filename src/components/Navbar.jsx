import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import GanarajLogo from "./GanarajLogo";

export default function Navbar() {
  const { user, role, wishlist, logoutSession } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logoutSession();
    navigate("/");
  };

  const isActive = (path) => location.pathname === path;

  return (
    <header className="site-header">
      <div className="promo-strip">
        <span>⚡ Welcome to Ganaraj Electronics — Genuine Products, Honest Prices &amp; Direct Owner Support</span>
      </div>
      <nav className="navbar">
        <Link to="/" className="nav-brand-link" aria-label="Ganaraj Electronics Home">
          <GanarajLogo size={36} variant="light" subtitle="Trusted Tech Store" />
        </Link>

        <div className="nav-links">
          <Link to="/" className={`nav-link ${isActive("/") ? "active" : ""}`}>
            Storefront
          </Link>

          {wishlist.length > 0 && (
            <Link to="/#catalog" className="nav-pill-btn" title="Saved items in your shortlist">
              ♥ Saved ({wishlist.length})
            </Link>
          )}

          {role === "CUSTOMER" && (
            <>
              <Link
                to="/my-enquiries"
                className={`nav-link ${isActive("/my-enquiries") ? "active" : ""}`}
              >
                My Enquiries
              </Link>
              <Link
                to="/profile"
                className={`nav-link ${isActive("/profile") ? "active" : ""}`}
              >
                My Profile
              </Link>
            </>
          )}

          {role === "ADMIN" && (
            <Link
              to="/admin"
              className={`nav-link ${isActive("/admin") ? "active" : ""}`}
            >
              Owner Dashboard
            </Link>
          )}

          {user ? (
            <div className="nav-user-group">
              <span className="nav-badge">
                {user.username || user.full_name} • {role === "ADMIN" ? "Owner" : "Customer"}
              </span>
              <button onClick={handleLogout} className="btn btn-outline-light" type="button">
                Logout
              </button>
            </div>
          ) : (
            <Link to="/auth" className="btn btn-primary nav-cta">
              Login / Register
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}
