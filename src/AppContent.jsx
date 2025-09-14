import { useState, useEffect } from "react";
import {
  googleLogout,
  useGoogleLogin,
} from "@react-oauth/google";
import axios from "axios";
import "./App.css";

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;


function AppContent() {
  const [user, setUser] = useState(null);
  const [contacts, setContacts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [profile, setProfile] = useState(null);
  const [timer, setTimer] = useState(180);
  const [loading, setLoading] = useState(false);
  const [contactsLoading, setContactsLoading] = useState(false);

  const login = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setLoading(true);
      setUser(tokenResponse);

      try {
        // Fetch user profile
        const res = await axios.get(
          "https://www.googleapis.com/oauth2/v3/userinfo",
          {
            headers: {
              Authorization: `Bearer ${tokenResponse.access_token}`,
            },
          }
        );
        setProfile(res.data);

        // Fetch contacts
        await fetchContacts(tokenResponse.access_token);
      } catch (err) {
        console.error("Error during login process:", err);
      } finally {
        setLoading(false);
      }
    },
    onError: (err) => console.error("Login Failed:", err),
    scope: "https://www.googleapis.com/auth/contacts.readonly profile email",
    flow: "implicit",
  });

  const fetchContacts = async (accessToken) => {
    setContactsLoading(true);
    try {
      const res = await axios.get(
        "https://people.googleapis.com/v1/people/me/connections",
        {
          params: {
            personFields: "names,emailAddresses,phoneNumbers",
            pageSize: 1000,
          },
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );
      setContacts(res.data.connections || []);
    } catch (error) {
      console.error("Error fetching contacts:", error);
    } finally {
      setContactsLoading(false);
    }
  };

  const handleLogout = () => {
    googleLogout();
    setUser(null);
    setContacts([]);
    setProfile(null);
    setTimer(180);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      // Create a more elegant notification
      const notification = document.createElement("div");
      notification.textContent = `Copied: ${text}`;
      notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #10b981, #059669);
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        z-index: 1000;
        font-weight: 600;
        font-size: 14px;
        opacity: 0;
        transform: translateX(100%);
        transition: all 0.3s ease;
      `;

      document.body.appendChild(notification);

      // Animate in
      setTimeout(() => {
        notification.style.opacity = "1";
        notification.style.transform = "translateX(0)";
      }, 10);

      // Animate out and remove
      setTimeout(() => {
        notification.style.opacity = "0";
        notification.style.transform = "translateX(100%)";
        setTimeout(() => document.body.removeChild(notification), 300);
      }, 2000);
    });
  };

  const filteredContacts = contacts.filter((contact) => {
    const name = contact.names?.[0]?.displayName?.toLowerCase() || "";
    const email = contact.emailAddresses?.[0]?.value?.toLowerCase() || "";
    const phone = contact.phoneNumbers?.[0]?.value?.toLowerCase() || "";
    return (
      name.includes(searchTerm.toLowerCase()) ||
      email.includes(searchTerm.toLowerCase()) ||
      phone.includes(searchTerm.toLowerCase())
    );
  });

  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  // Auto-logout and timer logic
  useEffect(() => {
    if (user) {
      setTimer(180);
      const countdown = setInterval(() => {
        setTimer((prev) => {
          if (prev <= 1) {
            handleLogout();
            window.location.reload();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(countdown);
    }
  }, [user]);

  return (
    <div className="main-bg">
      {/* Navbar */}
      <nav className="navbar">
        <div className="logo">
          <div
            style={{
              width: "32px",
              height: "32px",
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              borderRadius: "8px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "white",
              fontWeight: "700",
              fontSize: "14px",
            }}
          >
            <img
              src="/atcc-b.png" // Use your logo image path here
              alt="Logo"
              style={{
                width: "28px",
                height: "28px",
                objectFit: "cover",
              }}
            />
          </div>
          <span className="gradient-text">Google Contacts</span>
        </div>

        {user && (
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div className="timer-lock">
              <span>🔒</span>
              <span>Auto logout: {formatTimer(timer)}</span>
            </div>
            <button onClick={handleLogout} className="logout-btn">
              Logout
            </button>
          </div>
        )}
      </nav>

      {/* Main Content */}
      {!user ? (
        <div className="login-section">
          <div className="login-container glass-effect">
            <h1 className="login-title">Welcome Back</h1>
            <p className="login-subtitle">
              Access your Google contacts with a beautiful, modern interface
            </p>
            <button onClick={login} className="btn-primary" disabled={loading}>
              {loading ? (
                <>
                  <div className="loading-spinner"></div>
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      fill="currentColor"
                    />
                    <path
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      fill="currentColor"
                    />
                    <path
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      fill="currentColor"
                    />
                    <path
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      fill="currentColor"
                    />
                  </svg>
                  <span>Sign in with Google</span>
                </>
              )}
            </button>
          </div>
        </div>
      ) : profile ? (
        <>
          {/* Hero Section */}
          <div className="hero glass-effect">
            <div className="hero-content">
              <div className="user-info">
                <img src={profile.picture} alt={profile.name} className="pfp" />
                <div className="user-details">
                  <h2>{profile.name}</h2>
                  <p>{profile.email}</p>
                </div>
              </div>

              <div className="search-container">
                <input
                  type="text"
                  placeholder="Search contacts..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="search-bar"
                />
                <div className="search-icon">🔍</div>
              </div>
            </div>
          </div>

          {/* Contacts Section */}
          <div className="contacts-section glass-effect">
            <div className="contacts-header">
              <h3 className="contacts-title">
                Your Contacts ({filteredContacts.length})
              </h3>
              <p className="contacts-subtitle">
                {contactsLoading
                  ? "Loading contacts..."
                  : "Manage and search through your contacts"}
              </p>
            </div>

            {contactsLoading ? (
              <div className="no-contacts">
                <div
                  className="loading-spinner"
                  style={{
                    margin: "0 auto 16px",
                    width: "40px",
                    height: "40px",
                  }}
                ></div>
                <p>Loading your contacts...</p>
              </div>
            ) : (
              <>
                {/* Desktop Table */}
                <div className="contacts-table-wrapper">
                  <table className="contacts-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Phone</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredContacts.length === 0 ? (
                        <tr>
                          <td colSpan="3" className="no-contacts">
                            {searchTerm
                              ? "No contacts found matching your search"
                              : "No contacts available"}
                          </td>
                        </tr>
                      ) : (
                        filteredContacts.map((person, index) => {
                          const name = person.names?.[0]?.displayName || "-";
                          const email =
                            person.emailAddresses?.[0]?.value || "-";
                          const phone = person.phoneNumbers?.[0]?.value || "-";

                          return (
                            <tr key={index}>
                              <td style={{ fontWeight: "600" }}>{name}</td>
                              <td>{email}</td>
                              <td>
                                {phone !== "-" ? (
                                  <>
                                    <span>{phone}</span>
                                    <button
                                      onClick={() => copyToClipboard(phone)}
                                      className="copy-btn"
                                      title="Copy phone number"
                                    >
                                      📋
                                    </button>
                                  </>
                                ) : (
                                  "-"
                                )}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Cards */}
                <div className="contacts-list-mobile">
                  {filteredContacts.length === 0 ? (
                    <div className="no-contacts">
                      {searchTerm
                        ? "No contacts found matching your search"
                        : "No contacts available"}
                    </div>
                  ) : (
                    filteredContacts.map((person, index) => {
                      const name = person.names?.[0]?.displayName || "-";
                      const email = person.emailAddresses?.[0]?.value || "-";
                      const phone = person.phoneNumbers?.[0]?.value || "-";

                      return (
                        <div key={index} className="contact-card">
                          <div className="contact-info">
                            <div>
                              <div className="contact-label">Name</div>
                              <div className="contact-value">{name}</div>
                            </div>
                            <div>
                              <div className="contact-label">Email</div>
                              <div className="contact-value">{email}</div>
                            </div>
                            <div>
                              <div className="contact-label">Phone</div>
                              <div className="contact-value">
                                {phone !== "-" ? (
                                  <>
                                    <span>{phone}</span>
                                    <button
                                      onClick={() => copyToClipboard(phone)}
                                      className="copy-btn"
                                      title="Copy phone number"
                                    >
                                      📋
                                    </button>
                                  </>
                                ) : (
                                  "-"
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </>
            )}
          </div>
        </>
      ) : null}

      {/* Footer */}
      <footer
        className="footer glass-effect"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "1px 35px",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
          }}
        >
          <span style={{ fontWeight: "bold", fontSize: "1.2rem" }}>ATCC</span>
          <span
            style={{ fontSize: "0.7rem", color: "#7c3aed", marginTop: "4px" }}
          >
            V 1.0.0
          </span>
        </div>
        <div style={{ fontWeight: "500", fontSize: "1rem", color: "#7c3aed" }}>
          By Vikas, Vidhi, Bhavy
        </div>
      </footer>
    </div>
  );
}

export default AppContent;
