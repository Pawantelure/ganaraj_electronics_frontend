import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function ProfilePage() {
  const { role, updateUserSession } = useAuth();
  const [profile, setProfile] = useState(null);
  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [loading, setLoading] = useState(true);
  const [profileMsg, setProfileMsg] = useState("");
  const [profileErr, setProfileErr] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  // Password Change State
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [passMsg, setPassMsg] = useState("");
  const [passErr, setPassErr] = useState("");
  const [savingPass, setSavingPass] = useState(false);

  useEffect(() => {
    if (role !== "CUSTOMER") {
      setLoading(false);
      return;
    }
    async function loadProfile() {
      try {
        const data = await apiRequest("/customer/profile");
        setProfile(data);
        setFullName(data.full_name || "");
        setPhoneNumber(data.phone_number || "");
        updateUserSession(data);
      } catch (err) {
        setProfileErr(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadProfile();
  }, [role]);

  if (role !== "CUSTOMER") {
    return (
      <div className="container">
        <div className="panel">
          <h2>Customer Profile</h2>
          <p className="muted-text" style={{ margin: "10px 0 16px" }}>
            Please log in with a Customer account to view and edit your profile.
          </p>
          <Link to="/auth" className="btn btn-primary">
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileMsg("");
    setProfileErr("");
    setSavingProfile(true);
    try {
      const updated = await apiRequest("/customer/profile", {
        method: "PUT",
        body: JSON.stringify({
          full_name: fullName.trim(),
          phone_number: phoneNumber.trim(),
        }),
      });
      setProfile(updated);
      updateUserSession(updated);
      setProfileMsg("Profile updated successfully!");
    } catch (err) {
      setProfileErr(err.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPassMsg("");
    setPassErr("");
    if (newPassword !== confirmNewPassword) {
      setPassErr("New passwords do not match.");
      return;
    }
    setSavingPass(true);
    try {
      const res = await apiRequest("/customer/change-password", {
        method: "POST",
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword,
          confirm_new_password: confirmNewPassword,
        }),
      });
      setPassMsg(res.message || "Password changed successfully!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
    } catch (err) {
      setPassErr(err.message);
    } finally {
      setSavingPass(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: "820px" }}>
      <h1 style={{ marginBottom: "18px" }}>My Customer Profile</h1>

      {loading ? (
        <div className="catalog-state">
          <span className="loading-spinner" />
          <p>Loading profile...</p>
        </div>
      ) : (
        <div className="detail-bottom-grid">
          <form className="panel" onSubmit={handleProfileSave}>
            <h2 style={{ marginBottom: "12px" }}>Personal Details</h2>
            {profileMsg && <div className="alert alert-success">{profileMsg}</div>}
            {profileErr && <div className="alert alert-error">{profileErr}</div>}

            {profile && (
              <div className="profile-readonly">
                <div>
                  <small>Username</small>
                  <strong>{profile.username}</strong>
                </div>
                <div>
                  <small>Email</small>
                  <strong>{profile.email}</strong>
                </div>
              </div>
            )}

            <div className="form-group">
              <label>Full Name</label>
              <input
                className="input"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                minLength={3}
                required
              />
            </div>

            <div className="form-group">
              <label>Phone Number</label>
              <input
                className="input"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                minLength={10}
                maxLength={15}
                required
              />
            </div>

            <button className="btn btn-primary" type="submit" disabled={savingProfile}>
              {savingProfile ? "Saving..." : "Update Profile"}
            </button>
          </form>

          <form className="panel" onSubmit={handleChangePassword}>
            <h2 style={{ marginBottom: "12px" }}>Change Password</h2>
            {passMsg && <div className="alert alert-success">{passMsg}</div>}
            {passErr && <div className="alert alert-error">{passErr}</div>}

            <div className="form-group">
              <label>Current Password</label>
              <input
                className="input"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>New Password</label>
              <input
                className="input"
                type="password"
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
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
                required
              />
            </div>

            <button className="btn btn-primary" type="submit" disabled={savingPass}>
              {savingPass ? "Updating..." : "Change Password"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
