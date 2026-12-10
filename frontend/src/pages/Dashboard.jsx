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
  User,
} from "lucide-react";
import API from "../services/api";

function Dashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState({});
  const [accounts, setAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [totalDeposits, setTotalDeposits] = useState(0);
  const [totalWithdrawals, setTotalWithdrawals] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    const token = localStorage.getItem("access_token");

    if (!token) {
      navigate("/");
      return;
    }

    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }

    const fetchDashboardData = async () => {
      try {
        const accountResponse = await API.get("/api/accounts/my-accounts");
        const accountList = accountResponse.data.accounts || [];

        setAccounts(accountList);

        const historyResponses = await Promise.all(
          accountList.map((account) =>
            API.get(`/api/transactions/history/${account.id}`)
          )
        );

        const allTransactions = historyResponses.flatMap(
          (response) => response.data.transactions || []
        );

        allTransactions.sort(
          (a, b) => new Date(b.date) - new Date(a.date)
        );

        // Calculate Total Deposits
const deposits = allTransactions
  .filter(
    (transaction) =>
      transaction.type?.toLowerCase() === "deposit"
  )
  .reduce(
    (total, transaction) =>
      total + Number(transaction.amount || 0),
    0
  );

        // Calculate Total Withdrawals
const withdrawals = allTransactions
  .filter(
    (transaction) =>
      transaction.type?.toLowerCase() === "withdrawal"
  )
  .reduce(
    (total, transaction) =>
      total + Number(transaction.amount || 0),
    0
  );

        setTotalDeposits(deposits);
        setTotalWithdrawals(withdrawals);

        setTransactions(allTransactions.slice(0, 5));
      } catch (error) {
        console.error("Dashboard loading error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [navigate]);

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
          <span>
  <span>SG</span>
  <span>Bank</span>
</span>
        </div>

        <nav className="sidebar-nav">
          <Link to="/dashboard" className="nav-link active">
            <LayoutDashboard size={19} />
            Dashboard
          </Link>

          <Link to="/accounts" className="nav-link">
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

          <Link to="/profile" className="nav-link">
            <User size={19} />
            My Profile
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
            <h1>Dashboard</h1>
            <p>Welcome to your banking dashboard.</p>
          </div>

          <div className="user-profile">
            <User size={20} />
            <span>{user.full_name || "User"}</span>
          </div>
        </header>

        <section className="welcome-section">
          <h2>Hello, {user.full_name || "Welcome"}!</h2>
          <p>Manage your bank account and transactions easily.</p>
        </section>

        {/* Dashboard Statistics */}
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

          <div className="stat-card">
            <div className="stat-icon">
              <ArrowDownToLine size={23} />
            </div>
            <p>Total Deposits</p>
            <h2>
              {loading
                ? "Loading..."
                : `Rs. ${totalDeposits.toLocaleString()}`}
            </h2>
          </div>

          <div className="stat-card">
            <div className="stat-icon">
              <ArrowUpFromLine size={23} />
            </div>
            <p>Total Withdrawals</p>
            <h2>
              {loading
                ? "Loading..."
                : `Rs. ${totalWithdrawals.toLocaleString()}`}
            </h2>
          </div>
        </section>

        <section className="accounts-section">
          <h2>My Bank Accounts</h2>

          {loading ? (
            <p>Loading accounts...</p>
          ) : accounts.length === 0 ? (
            <p>No bank account found.</p>
          ) : (
            <div className="account-grid">
              {accounts.map((account) => (
                <div className="account-card" key={account.id}>
                  <div className="account-card-top">
                    <Landmark size={25} />
                    <span>{account.account_type}</span>
                  </div>

                  <p>Account Number</p>
                  <h3>{account.account_number}</h3>

                  <p>Available Balance</p>
                  <h2>
                    Rs. {Number(account.balance).toLocaleString()}
                  </h2>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="quick-actions">
          <h2>Quick Actions</h2>

          <div className="quick-actions-grid">
            <Link to="/transactions" className="quick-action">
              <ArrowDownToLine size={22} />
              <span>Deposit Money</span>
            </Link>

            <Link to="/transactions" className="quick-action">
              <ArrowUpFromLine size={22} />
              <span>Withdraw Money</span>
            </Link>

            <Link to="/transactions" className="quick-action">
              <History size={22} />
              <span>Transaction History</span>
            </Link>
          </div>
        </section>

        <section className="recent-transactions">
          <div className="recent-transactions-header">
            <h2>Recent Transactions</h2>
            <Link to="/transactions">View All</Link>
          </div>

          {loading ? (
            <p>Loading transactions...</p>
          ) : transactions.length === 0 ? (
            <p>No transactions found.</p>
          ) : (
            <div className="recent-transactions-list">
              {transactions.map((transaction, index) => {
              const isDeposit =
  transaction.type?.toLowerCase() === "deposit";

                return (
                  <div
                    className="recent-transaction-item"
                    key={transaction.id || index}
                  >
                    <div className="transaction-info">
                      <div
                        className={`transaction-icon ${
                          isDeposit ? "deposit-icon" : "withdraw-icon"
                        }`}
                      >
                        {isDeposit ? (
                          <ArrowDownToLine size={20} />
                        ) : (
                          <ArrowUpFromLine size={20} />
                        )}
                      </div>

                      <div>
                        <h3>{transaction.type}</h3>
                        <p>
                          {transaction.date
                            ? new Date(transaction.date).toLocaleDateString()
                            : "Date unavailable"}
                        </p>
                      </div>
                    </div>

                    <strong
                      className={
                        isDeposit ? "deposit-amount" : "withdraw-amount"
                      }
                    >
                      {isDeposit ? "+" : "-"} Rs.{" "}
                      {Number(transaction.amount).toLocaleString()}
                    </strong>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default Dashboard;
