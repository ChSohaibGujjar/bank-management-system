import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Landmark,
  LayoutDashboard,
  Wallet,
  ArrowDownToLine,
  ArrowUpFromLine,
  History,
  LogOut,
  Plus,
  User,
  CreditCard,
} from "lucide-react";
import API from "../services/api";

function MyAccounts() {
  const navigate = useNavigate();

  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [accountType, setAccountType] = useState("Savings");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchAccounts = async () => {
    try {
      const response = await API.get("/api/accounts/my-accounts");
      setAccounts(response.data.accounts || []);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Unable to load bank accounts."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!localStorage.getItem("access_token")) {
      navigate("/");
      return;
    }

    fetchAccounts();
  }, [navigate]);

  const handleCreateAccount = async (e) => {
    e.preventDefault();

    setCreating(true);
    setMessage("");
    setError("");

    try {
      const response = await API.post("/api/accounts/create", {
        account_type: accountType,
      });

      setMessage(
        response.data.message || "Bank account created successfully!"
      );

      setLoading(true);
      await fetchAccounts();
    } catch (err) {
      setError(
        err.response?.data?.detail || "Unable to create bank account."
      );
    } finally {
      setCreating(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");
    navigate("/");
  };

  const totalBalance = accounts.reduce(
    (total, account) => total + Number(account.balance || 0),
    0
  );

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <Landmark size={28} />
        <span><span>SG</span><span>Bank</span></span>
        </div>

        <nav className="sidebar-nav">
          <Link to="/dashboard" className="nav-link">
            <LayoutDashboard size={19} />
            Dashboard
          </Link>

          <Link to="/accounts" className="nav-link active">
            <Wallet size={19} />
            My Accounts
          </Link>

          <Link to="/transactions" className="nav-link">
            <ArrowDownToLine size={19} />
            Deposit Money
          </Link>

          <Link to="/transactions" className="nav-link">
            <ArrowUpFromLine size={19} />
            Withdraw Money
          </Link>

          <Link to="/transactions" className="nav-link">
            <History size={19} />
            Transactions
          </Link>
        </nav>

        <button className="logout-button" onClick={logout}>
          <LogOut size={19} />
          Logout
        </button>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <h1>My Accounts</h1>
            <p>Manage all your bank accounts in one place.</p>
          </div>

          <div className="user-profile">
            <User size={20} />
            <span>My Banking</span>
          </div>
        </header>

        <section className="stats-grid">
          <div className="stat-card balance-card">
            <div className="stat-icon">
              <Wallet size={23} />
            </div>
            <p>Total Balance</p>
            <h2>
              Rs. {loading ? "Loading..." : totalBalance.toLocaleString()}
            </h2>
          </div>

          <div className="stat-card">
            <div className="stat-icon">
              <Landmark size={23} />
            </div>
            <p>Total Accounts</p>
            <h2>{loading ? "..." : accounts.length}</h2>
          </div>
        </section>

        <section className="accounts-section">
          <h2>My Bank Accounts</h2>

          {loading ? (
            <p>Loading accounts...</p>
          ) : accounts.length === 0 ? (
            <p>No bank accounts found. Create your first account below.</p>
          ) : (
            <div className="account-grid">
              {accounts.map((account) => (
                <div
  className="account-card clickable-account"
  key={account.id}
  onClick={() => navigate(`/accounts/${account.id}`)}
  role="button"
  tabIndex={0}
  onKeyDown={(e) => {
    if (e.key === "Enter") {
      navigate(`/accounts/${account.id}`);
    }
  }}
>
                  <div className="account-card-top">
                    <CreditCard size={25} />
                    <span>{account.account_type}</span>
                  </div>

                  <p>Account Number</p>
                  <h3>{account.account_number}</h3>

                  <p>Available Balance</p>
                  <h2>
                    Rs. {Number(account.balance || 0).toLocaleString()}
                  </h2>

                  <p>Account ID: {account.id}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="create-account-section">
          <h2>
            <Plus size={23} />
            Create New Bank Account
          </h2>

          <p>Choose an account type to open a new demo bank account.</p>

          {message && <div className="success-message">{message}</div>}
          {error && <div className="error-message">{error}</div>}

          <form onSubmit={handleCreateAccount}>
            <label htmlFor="accountType">Account Type</label>

            <select
              id="accountType"
              value={accountType}
              onChange={(e) => setAccountType(e.target.value)}
            >
              <option value="Savings">Savings Account</option>
              <option value="Current">Current Account</option>
            </select>

            <button type="submit" disabled={creating}>
              {creating ? "Creating Account..." : "Create Bank Account"}
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}

export default MyAccounts;
