import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";
import GanarajLogo from "./GanarajLogo";

export default function Footer() {
  const [apiHealthy, setApiHealthy] = useState(null);

  useEffect(() => {
    let active = true;
    apiRequest("/health")
      .then(() => {
        if (active) setApiHealthy(true);
      })
      .catch(() => {
        if (active) setApiHealthy(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <GanarajLogo size={42} variant="light" subtitle="Electronics & Appliances" />
          <p className="footer-desc">
            Your trusted local electronics destination for smartphones, laptops, accessories,
            and expert advice directly from the store owner.
          </p>
        </div>

        <div className="footer-links-col">
          <h4>Quick Links</h4>
          <Link to="/">Browse Catalog</Link>
          <Link to="/auth">Customer Login &amp; Register</Link>
          <Link to="/my-enquiries">My Enquiries</Link>
          <Link to="/profile">My Profile</Link>
        </div>

        <div className="footer-links-col">
          <h4>Store Status</h4>
          <div className="health-indicator">
            <span
              className={`health-dot ${
                apiHealthy === true ? "online" : apiHealthy === false ? "offline" : "checking"
              }`}
            />
            <span>
              {apiHealthy === true
                ? "Store API Online"
                : apiHealthy === false
                ? "Store API Offline"
                : "Checking connection..."}
            </span>
          </div>
          <p className="footer-note">© {new Date().getFullYear()} Ganaraj Electronics</p>
        </div>
      </div>
    </footer>
  );
}
