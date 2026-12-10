import { useEffect, useState } from "react";
import API from "../services/api";
import { Eye, EyeOff, Lock, User } from "lucide-react";

function Profile() {
  const [profile, setProfile] = useState({
    full_name: "",
    email: "",
    phone: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Change Password States
  const [passwordData, setPasswordData] = useState({
    current_password: "",
    new_password: "",
    confirm_password: "",
  });

  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  // Fetch Profile
  const fetchProfile = async () => {
    try {
      const response = await API.get("/api/profile/");
      setProfile(response.data.profile);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Profile load nahi ho saki."
      );
    } finally {
      setLoading(false);
    }
  };

  // Profile Input Change
  const handleChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    });
  };

  // Update Profile
  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const response = await API.put("/api/profile/", {
        full_name: profile.full_name,
        phone: profile.phone,
      });

      setProfile(response.data.profile);

      localStorage.setItem(
        "user",
        JSON.stringify(response.data.profile)
      );

      setMessage("Profile successfully updated!");
    } catch (err) {
      setError(
        err.response?.data?.detail || "Profile update nahi ho saki."
      );
    } finally {
      setSaving(false);
    }
  };

  // Password Input Change
  const handlePasswordChange = (e) => {
    setPasswordData({
      ...passwordData,
      [e.target.name]: e.target.value,
    });
  };

  // Change Password
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    setPasswordMessage("");
    setPasswordError("");

    if (passwordData.new_password.length < 8) {
      setPasswordError(
        "New password kam az kam 8 characters ka hona chahiye."
      );
      return;
    }

    if (
      passwordData.new_password !== passwordData.confirm_password
    ) {
      setPasswordError("New password aur confirm password match nahi karte.");
      return;
    }

    setPasswordSaving(true);

    try {
      const response = await API.post(
        "/api/auth/change-password",
        null,
        {
          params: {
            current_password: passwordData.current_password,
            new_password: passwordData.new_password,
          },
        }
      );

      setPasswordMessage(
        response.data.message || "Password successfully changed!"
      );

      setPasswordData({
        current_password: "",
        new_password: "",
        confirm_password: "",
      });
    } catch (err) {
      setPasswordError(
        err.response?.data?.detail || "Password change nahi ho saka."
      );
    } finally {
      setPasswordSaving(false);
    }
  };

  if (loading) {
    return <div className="page-loading">Loading profile...</div>;
  }

  return (
    <div className="profile-page">

      <div className="page-header">
        <h1>My Profile</h1>
        <p>Manage your personal information and security settings.</p>
      </div>

      {/* Personal Information */}
      <div className="profile-card">

        <div className="profile-avatar">
          {profile.full_name?.charAt(0).toUpperCase()}
        </div>

        <h2>
          <User size={21} /> Personal Information
        </h2>

        <p>Update your personal details.</p>

        {message && (
          <div className="success-message">{message}</div>
        )}

        {error && (
          <div className="error-message">{error}</div>
        )}

        <form onSubmit={handleSubmit}>

          <label>Full Name</label>
          <input
            type="text"
            name="full_name"
            value={profile.full_name}
            onChange={handleChange}
            required
          />

          <label>Email Address</label>
          <input
            type="email"
            value={profile.email}
            readOnly
            disabled
          />

          <label>Phone Number</label>
          <input
            type="text"
            name="phone"
            value={profile.phone || ""}
            onChange={handleChange}
            placeholder="Enter phone number"
          />

          <button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Update Profile"}
          </button>

        </form>
      </div>

      {/* Change Password */}
      <div className="profile-card password-card">

        <h2>
          <Lock size={21} /> Change Password
        </h2>

        <p>Securely change your account password.</p>

        {passwordMessage && (
          <div className="success-message">
            {passwordMessage}
          </div>
        )}

        {passwordError && (
          <div className="error-message">
            {passwordError}
          </div>
        )}

        <form onSubmit={handlePasswordSubmit}>

          <label>Current Password</label>

          <div className="password-input-wrapper">
            <input
              type={showCurrent ? "text" : "password"}
              name="current_password"
              value={passwordData.current_password}
              onChange={handlePasswordChange}
              placeholder="Enter current password"
              required
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowCurrent(!showCurrent)}
              aria-label="Toggle current password visibility"
            >
              {showCurrent ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>

          <label>New Password</label>

          <div className="password-input-wrapper">
            <input
              type={showNew ? "text" : "password"}
              name="new_password"
              value={passwordData.new_password}
              onChange={handlePasswordChange}
              placeholder="Enter new password"
              required
              minLength={8}
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowNew(!showNew)}
              aria-label="Toggle new password visibility"
            >
              {showNew ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>

          <label>Confirm New Password</label>

          <div className="password-input-wrapper">
            <input
              type={showConfirm ? "text" : "password"}
              name="confirm_password"
              value={passwordData.confirm_password}
              onChange={handlePasswordChange}
              placeholder="Confirm new password"
              required
              minLength={8}
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowConfirm(!showConfirm)}
              aria-label="Toggle confirm password visibility"
            >
              {showConfirm ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>

          <button type="submit" disabled={passwordSaving}>
            {passwordSaving ? "Updating..." : "Change Password"}
          </button>

        </form>
      </div>

    </div>
  );
}

export default Profile;
