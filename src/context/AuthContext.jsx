import React, { createContext, useContext, useState } from "react";
import { apiRequest } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("user");
    try {
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [role, setRole] = useState(() => {
    return localStorage.getItem("role") || null;
  });

  const [wishlist, setWishlist] = useState(() => {
    const saved = localStorage.getItem("ge_wishlist");
    try {
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const loginSession = (accessToken, userObj, userRole, refreshToken = null) => {
    localStorage.setItem("access_token", accessToken);
    if (refreshToken) {
      localStorage.setItem("refresh_token", refreshToken);
    }
    localStorage.setItem("user", JSON.stringify(userObj));
    localStorage.setItem("role", userRole);
    setUser(userObj);
    setRole(userRole);
  };

  const updateUserSession = (userObj) => {
    localStorage.setItem("user", JSON.stringify(userObj));
    setUser(userObj);
  };

  const logoutSession = async () => {
    const refreshToken = localStorage.getItem("refresh_token");
    const currentRole = localStorage.getItem("role");
    if (refreshToken && currentRole) {
      const endpoint =
        currentRole === "ADMIN" ? "/admin/auth/logout" : "/auth/logout";
      try {
        await apiRequest(endpoint, {
          method: "POST",
          body: JSON.stringify({ refresh_token: refreshToken }),
        });
      } catch {
        // Proceed with local logout even if token already expired
      }
    }
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user");
    localStorage.removeItem("role");
    setUser(null);
    setRole(null);
  };

  const toggleWishlist = (productId) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      const next = exists
        ? prev.filter((id) => id !== productId)
        : [...prev, productId];
      localStorage.setItem("ge_wishlist", JSON.stringify(next));
      return next;
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        wishlist,
        loginSession,
        updateUserSession,
        logoutSession,
        toggleWishlist,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
