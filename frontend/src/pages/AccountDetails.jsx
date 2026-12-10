import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  Landmark,
  LayoutDashboard,
  Wallet,
  ArrowDownToLine,
  ArrowUpFromLine,
  History,
  LogOut,
  User,
  CreditCard,
  ArrowLeft,
} from "lucide-react";
import API from "../services/api";

function AccountDetails() {
  const navigate = useNavigate();
  const { accountId } = useParams();

  const [account, setAccount] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!localStorage.getItem("access_token")) {
      navigate("/");
      return;
    }

    const fetchAccountDetails = async () => {
      try {
        const accountResponse = await API.get(
          `/api/accounts/${accountId}`
        );

        setAccount(
          accountResponse.data.account || accountResponse.data
        );

        const historyResponse = await API.get(
          `/api/transactions/history/${accountId}`
        );

        setTransactions(historyResponse.data.transactions || []);
      } catch (err) {
        setError(
          err.response?.data?.detail ||
            "Unable to load account details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAccountDetails();
  }, [accountId, navigate]);

  const logout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");
    navigate("/");
  };

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <Landmark size={28} />
          <span>SG Bank</span>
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
            <h1>Account Details</h1>
            <p>View your complete bank account information.</p>
          </div>

          <div className="user-profile">
            <User size={20} />
            <span>My Banking</span>
          </div>
        </header>

        <Link to="/accounts" className="back-link">
          <ArrowLeft size={18} />
          Back to My Accounts
        </Link>

        {loading ? (
          <p>Loading account details...</p>
        ) : error ? (
          <p className="error-message">{error}</p>
        ) : account ? (
          <>
            <section className="account-details-card">
              <div className="account-card-top">
                <CreditCard size={28} />
                <span>{account.account_type}</span>
              </div>

              <p>Account Number</p>
              <h2>{account.account_number}</h2>

              <p>Available Balance</p>
              <h1>
                Rs. {Number(account.balance || 0).toLocaleString()}
              </h1>

              <p>Account ID: {account.id}</p>
              <p>Account Type: {account.account_type}</p>
            </section>

            <section className="recent-transactions">
              <h2>Account Transaction History</h2>

              {transactions.length === 0 ? (
                <p>No transactions found for this account.</p>
              ) : (
                <div className="recent-transactions-list">
                  {transactions.map((transaction, index) => {
                    const isDeposit =
                      transaction.transaction_type?.toLowerCase() ===
                      "deposit";

                    return (
                      <div
                        className="recent-transaction-item"
                        key={transaction.id || index}
                      >
                        <div className="transaction-info">
                          <div
                            className={`transaction-icon ${
                              isDeposit
                                ? "deposit-icon"
                                : "withdraw-icon"
                            }`}
                          >
                            {isDeposit ? (
                              <ArrowDownToLine size={20} />
                            ) : (
                              <ArrowUpFromLine size={20} />
                            )}
                          </div>

                          <div>
                            <h3>{transaction.transaction_type}</h3>
                            <p>
                              {transaction.date
                                ? new Date(
                                    transaction.date
                                  ).toLocaleString()
                                : "Date unavailable"}
                            </p>
                          </div>
                        </div>

                        <strong
                          className={
                            isDeposit
                              ? "deposit-amount"
                              : "withdraw-amount"
                          }
                        >
                          {isDeposit ? "+" : "-"} Rs.{" "}
                          {Number(
                            transaction.amount
                          ).toLocaleString()}
                        </strong>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        ) : (
          <p>Account not found.</p>
        )}
      </main>
    </div>
  );
}

export default AccountDetails;
