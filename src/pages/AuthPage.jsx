import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";
import GanarajLogo from "../components/GanarajLogo";

export default function AuthPage() {
  const [tab, setTab] = useState("customer_login"); // customer_login | register | admin_login | admin_register | forgot_password
  const { loginSession } = useAuth();
  const navigate = useNavigate();

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);

  // Login State
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");

  // Registration State (All sections stay visible when registering!)
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [phone, setPhone] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Forgot Password State
  const [forgotRole, setForgotRole] = useState("CUSTOMER");
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotOtpSent, setForgotOtpSent] = useState(false);
  const [forgotOtp, setForgotOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [forgotCooldown, setForgotCooldown] = useState(0);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  useEffect(() => {
    if (forgotCooldown <= 0) return;
    const timer = setTimeout(() => setForgotCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [forgotCooldown]);

  const switchTab = (nextTab) => {
    setTab(nextTab);
    setError("");
    setSuccess("");
  };

  const resetRegistrationFlow = () => {
    setOtpSent(false);
    setOtpVerified(false);
    setOtp("");
    setResendCooldown(0);
    setError("");
    setSuccess("");
  };

  const handleCustomerLogin = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const data = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({ identifier, password }),
      });

      let customerObj = data.customer;
      if (!customerObj && data.access_token) {
        localStorage.setItem("access_token", data.access_token);
        try {
          customerObj = await apiRequest("/customer/profile");
        } catch {
          customerObj = { username: identifier };
        }
      }

      loginSession(
        data.access_token,
        customerObj || { username: identifier },
        "CUSTOMER",
        data.refresh_token
      );
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const data = await apiRequest("/admin/auth/login", {
        method: "POST",
        body: JSON.stringify({ identifier, password }),
      });
      loginSession(
        data.access_token,
        data.admin || { username: identifier },
        "ADMIN",
        data.refresh_token
      );
      navigate("/admin");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const isAdminReg = tab === "admin_register";
  const sendOtpEndpoint = isAdminReg ? "/admin/auth/send-otp" : "/auth/send-otp";
  const verifyOtpEndpoint = isAdminReg ? "/admin/auth/verify-otp" : "/auth/verify-otp";
  const registerEndpoint = isAdminReg ? "/admin/auth/register" : "/auth/register";

  const handleSendOtp = async (e) => {
    if (e) e.preventDefault();
    if (!fullName.trim() || !username.trim() || !email.trim()) {
      setError("Please fill in Full Name, Username, and Email first.");
      return;
    }
    setError("");
    setSuccess("");
    setBusy(true);
    try {
      const data = await apiRequest(sendOtpEndpoint, {
        method: "POST",
        body: JSON.stringify({
          full_name: fullName.trim(),
          username: username.trim(),
          email: email.trim(),
        }),
      });
      setSuccess(data.message || `OTP sent to ${email}`);
      setOtpSent(true);
      setOtpVerified(false);
      setResendCooldown(30);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setBusy(true);
    try {
      const data = await apiRequest(verifyOtpEndpoint, {
        method: "POST",
        body: JSON.stringify({ email: email.trim(), otp: otp.trim() }),
      });
      setSuccess(data.message || "Email verified! Now complete your phone & password below.");
      setOtpVerified(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (regPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      await apiRequest(registerEndpoint, {
        method: "POST",
        body: JSON.stringify({
          full_name: fullName.trim(),
          username: username.trim(),
          email: email.trim(),
          phone_number: phone.trim(),
          password: regPassword,
          confirm_password: confirmPassword,
        }),
      });
      setSuccess(
        isAdminReg
          ? "Owner account registered! Please log in."
          : "Registration complete! Please log in."
      );
      setTab(isAdminReg ? "admin_login" : "customer_login");
      resetRegistrationFlow();
      setPhone("");
      setRegPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleForgotSendOtp = async (e) => {
    if (e) e.preventDefault();
    if (!forgotEmail.trim()) {
      setError("Please enter your registered email address.");
      return;
    }
    setError("");
    setSuccess("");
    setBusy(true);
    const endpoint =
      forgotRole === "ADMIN"
        ? "/admin/auth/forgot-password/send-otp"
        : "/auth/forgot-password/send-otp";
    try {
      const data = await apiRequest(endpoint, {
        method: "POST",
        body: JSON.stringify({ email: forgotEmail.trim() }),
      });
      setSuccess(data.message || `Password reset OTP sent to ${forgotEmail}`);
      setForgotOtpSent(true);
      setForgotCooldown(30);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleForgotReset = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (newPassword !== confirmNewPassword) {
      setError("New passwords do not match.");
      return;
    }
    setBusy(true);
    const endpoint =
      forgotRole === "ADMIN"
        ? "/admin/auth/forgot-password/reset"
        : "/auth/forgot-password/reset";
    try {
      const data = await apiRequest(endpoint, {
        method: "POST",
        body: JSON.stringify({
          email: forgotEmail.trim(),
          otp: forgotOtp.trim(),
          new_password: newPassword,
          confirm_new_password: confirmNewPassword,
        }),
      });
      setSuccess(data.message || "Password reset successful! Please log in.");
      setTab(forgotRole === "ADMIN" ? "admin_login" : "customer_login");
      setForgotOtpSent(false);
      setForgotOtp("");
      setNewPassword("");
      setConfirmNewPassword("");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const isRegisterView = tab === "register" || tab === "admin_register";

  return (
    <div className="container auth-container">
      <div className="auth-header-brand">
        <GanarajLogo size={42} subtitle="Account &amp; Store Access" />
      </div>

      <div className="panel auth-panel">
        <div className="tabs auth-tabs">
          <button
            type="button"
            className={`tab-btn ${tab === "customer_login" ? "active" : ""}`}
            onClick={() => switchTab("customer_login")}
          >
            Customer Login
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === "register" ? "active" : ""}`}
            onClick={() => switchTab("register")}
          >
            Customer Register
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === "admin_login" ? "active" : ""}`}
            onClick={() => switchTab("admin_login")}
          >
            Owner Login
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === "admin_register" ? "active" : ""}`}
            onClick={() => switchTab("admin_register")}
          >
            Owner Register
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        {(tab === "customer_login" || tab === "admin_login") && (
          <form onSubmit={tab === "customer_login" ? handleCustomerLogin : handleAdminLogin}>
            <div className="form-group">
              <label>Email or Username</label>
              <input
                className="input"
                type="text"
                placeholder="Enter your email or username"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input
                className="input"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button className="btn btn-primary" type="submit" disabled={busy} style={{ width: "100%" }}>
              {busy
                ? "Signing in..."
                : tab === "customer_login"
                ? "Login as Customer"
                : "Login as Shop Owner"}
            </button>

            <div className="auth-links-row">
              <button
                type="button"
                className="link-btn"
                onClick={() => {
                  setForgotRole(tab === "admin_login" ? "ADMIN" : "CUSTOMER");
                  switchTab("forgot_password");
                }}
              >
                Forgot password?
              </button>
              <button
                type="button"
                className="link-btn"
                onClick={() =>
                  switchTab(tab === "admin_login" ? "admin_register" : "register")
                }
              >
                Create new account →
              </button>
            </div>
          </form>
        )}

        {/* All Registration Sections Stay Visible Throughout Registration */}
        {isRegisterView && (
          <div className="reg-all-visible">
            <div className="reg-progress-bar">
              <span className={`reg-step-pill ${otpSent ? "done" : "current"}`}>
                1. Basic Details {otpSent ? "✓" : ""}
              </span>
              <span
                className={`reg-step-pill ${
                  otpVerified ? "done" : otpSent ? "current" : ""
                }`}
              >
                2. Email OTP {otpVerified ? "✓" : ""}
              </span>
              <span className={`reg-step-pill ${otpVerified ? "current" : ""}`}>
                3. Phone &amp; Password
              </span>
            </div>

            {/* Section 1: Basic Info + Send OTP */}
            <form onSubmit={handleSendOtp} className="reg-section-card">
              <div className="reg-section-head">
                <h3>1. {isAdminReg ? "Owner" : "Customer"} Details</h3>
                {otpSent && (
                  <button
                    type="button"
                    className="link-btn"
                    onClick={resetRegistrationFlow}
                  >
                    Edit details
                  </button>
                )}
              </div>

              <div className="reg-grid-2">
                <div className="form-group">
                  <label>Full Name</label>
                  <input
                    className="input"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    disabled={otpSent}
                    placeholder="e.g. Rohan Patil"
                    minLength={3}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Username</label>
                  <input
                    className="input"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    disabled={otpSent}
                    placeholder="e.g. rohan_patil"
                    minLength={3}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Email Address</label>
                <input
                  className="input"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={otpSent}
                  placeholder="you@example.com"
                  required
                />
              </div>

              <div className="reg-btn-row">
                <button
                  className="btn btn-primary"
                  type="submit"
                  disabled={busy || otpSent}
                >
                  {otpSent ? "OTP Sent ✓" : busy ? "Sending..." : "Send OTP"}
                </button>
              </div>
            </form>

            {/* Section 2: Verify OTP & Resend OTP (Always visible!) */}
            <form
              onSubmit={handleVerifyOtp}
              className={`reg-section-card ${!otpSent ? "reg-section-muted" : ""}`}
            >
              <div className="reg-section-head">
                <h3>2. Verify Email OTP</h3>
                {otpVerified && (
                  <span className="status-pill status-REPLIED">Verified ✓</span>
                )}
              </div>

              <div className="form-group">
                <label>
                  6-Digit OTP {email ? `for ${email}` : "(send OTP in Step 1 first)"}
                </label>
                <input
                  className="input"
                  type="text"
                  maxLength={6}
                  pattern="\d{6}"
                  placeholder="Enter 6-digit OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  disabled={!otpSent || otpVerified}
                  required
                />
              </div>

              <div className="reg-btn-row">
                <button
                  className="btn btn-primary"
                  type="submit"
                  disabled={!otpSent || otpVerified || busy}
                >
                  {otpVerified ? "OTP Verified ✓" : "Verify OTP"}
                </button>
                <button
                  type="button"
                  className="btn btn-outline"
                  disabled={!otpSent || otpVerified || resendCooldown > 0 || busy}
                  onClick={() => handleSendOtp()}
                >
                  {resendCooldown > 0
                    ? `Resend OTP (${resendCooldown}s)`
                    : "Resend OTP"}
                </button>
              </div>
            </form>

            {/* Section 3: Phone & Password (Always visible!) */}
            <form
              onSubmit={handleRegisterSubmit}
              className={`reg-section-card ${!otpVerified ? "reg-section-muted" : ""}`}
            >
              <div className="reg-section-head">
                <h3>3. Phone &amp; Password</h3>
              </div>

              <div className="form-group">
                <label>Phone Number</label>
                <input
                  className="input"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  minLength={10}
                  maxLength={15}
                  disabled={!otpVerified}
                  required
                />
              </div>

              <div className="reg-grid-2">
                <div className="form-group">
                  <label>Password</label>
                  <input
                    className="input"
                    type="password"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Min 8 characters"
                    minLength={8}
                    disabled={!otpVerified}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Confirm Password</label>
                  <input
                    className="input"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    minLength={8}
                    disabled={!otpVerified}
                    required
                  />
                </div>
              </div>

              <button
                className="btn btn-primary"
                type="submit"
                disabled={!otpVerified || busy}
                style={{ width: "100%" }}
              >
                {busy ? "Creating account..." : "Complete Registration"}
              </button>
            </form>
          </div>
        )}

        {/* Forgot Password Flow */}
        {tab === "forgot_password" && (
          <div>
            <div className="reg-section-head" style={{ marginBottom: "12px" }}>
              <h3>
                Reset {forgotRole === "ADMIN" ? "Owner" : "Customer"} Password
              </h3>
              <button
                type="button"
                className="link-btn"
                onClick={() =>
                  switchTab(
                    forgotRole === "ADMIN" ? "admin_login" : "customer_login"
                  )
                }
              >
                ← Back to Login
              </button>
            </div>

            <form onSubmit={handleForgotSendOtp} className="reg-section-card">
              <div className="form-group">
                <label>Account Type</label>
                <select
                  className="select"
                  value={forgotRole}
                  onChange={(e) => setForgotRole(e.target.value)}
                >
                  <option value="CUSTOMER">Customer Account</option>
                  <option value="ADMIN">Shop Owner Account</option>
                </select>
              </div>
              <div className="form-group">
                <label>Registered Email</label>
                <input
                  className="input"
                  type="email"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="Enter your registered email"
                  required
                />
              </div>
              <div className="reg-btn-row">
                <button className="btn btn-primary" type="submit" disabled={busy}>
                  {forgotOtpSent ? "OTP Sent" : "Send Reset OTP"}
                </button>
                {forgotOtpSent && (
                  <button
                    type="button"
                    className="btn btn-outline"
                    disabled={forgotCooldown > 0 || busy}
                    onClick={() => handleForgotSendOtp()}
                  >
                    {forgotCooldown > 0
                      ? `Resend OTP (${forgotCooldown}s)`
                      : "Resend OTP"}
                  </button>
                )}
              </div>
            </form>

            <form
              onSubmit={handleForgotReset}
              className={`reg-section-card ${!forgotOtpSent ? "reg-section-muted" : ""}`}
            >
              <div className="form-group">
                <label>6-Digit Reset OTP</label>
                <input
                  className="input"
                  maxLength={6}
                  value={forgotOtp}
                  onChange={(e) => setForgotOtp(e.target.value)}
                  disabled={!forgotOtpSent}
                  required
                />
              </div>
              <div className="reg-grid-2">
                <div className="form-group">
                  <label>New Password</label>
                  <input
                    className="input"
                    type="password"
                    minLength={8}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    disabled={!forgotOtpSent}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Confirm New Password</label>
                  <input
                    className="input"
                    type="password"
                    minLength={8}
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    disabled={!forgotOtpSent}
                    required
                  />
                </div>
              </div>
              <button
                className="btn btn-primary"
                type="submit"
                disabled={!forgotOtpSent || busy}
                style={{ width: "100%" }}
              >
                Reset Password
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
