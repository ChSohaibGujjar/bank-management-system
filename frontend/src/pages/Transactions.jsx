import { useEffect, useState } from "react";
import API from "../services/api";
import jsPDF from "jspdf";

import {
  ArrowDownToLine,
  ArrowUpFromLine,
  History,
  Wallet,
  Printer,
  CheckCircle,
  Receipt,
  Search,
  Filter,
  X,
  Download,
  Eye,
  FileDown,
} from "lucide-react";

function Transactions() {
  const [accounts, setAccounts] = useState([]);
  const [accountId, setAccountId] = useState("");
  const [amount, setAmount] = useState("");
  const [activeTab, setActiveTab] = useState("deposit");
  const [history, setHistory] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [receipt, setReceipt] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [transactionFilter, setTransactionFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("");

  const [selectedTransaction, setSelectedTransaction] = useState(null);

  useEffect(() => {
    const fetchAccounts = async () => {
      try {
        const response = await API.get("/api/accounts/my-accounts");
        const list = response.data.accounts || [];

        setAccounts(list);

        if (list.length > 0) {
          setAccountId(String(list[0].id));
        }
      } catch (err) {
        setError("Unable to load bank accounts.");
      }
    };

    fetchAccounts();
  }, []);

  const fetchHistory = async (id = accountId) => {
    if (!id) return;

    setError("");
    setLoading(true);

    try {
      const response = await API.get(
        `/api/transactions/history/${id}`
      );

      setHistory(response.data.transactions || []);
    } catch (err) {
      setError("Unable to load transaction history.");
    } finally {
      setLoading(false);
    }
  };

  const handleTransaction = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");
    setReceipt(null);
    setLoading(true);

    try {
      const endpoint =
        activeTab === "deposit"
          ? "/api/transactions/deposit"
          : "/api/transactions/withdraw";

      const response = await API.post(endpoint, {
        account_id: Number(accountId),
        amount: Number(amount),
      });

      const transaction = response.data.transaction || {};

      const selectedAccount = accounts.find(
        (account) => String(account.id) === String(accountId)
      );

      setReceipt({
        id: transaction.id || transaction.transaction_id || null,
        type:
          transaction.type ||
          (activeTab === "deposit" ? "Deposit" : "Withdrawal"),
        account_number:
          transaction.account_number ||
          selectedAccount?.account_number ||
          "N/A",
        amount: Number(transaction.amount ?? amount),
        date: transaction.date || new Date().toISOString(),
        new_balance: transaction.new_balance ?? null,
      });

      setMessage(response.data.message);
      setAmount("");

      const historyResponse = await API.get(
        `/api/transactions/history/${accountId}`
      );

      setHistory(historyResponse.data.transactions || []);

      const accountResponse = await API.get("/api/accounts/my-accounts");
      setAccounts(accountResponse.data.accounts || []);

    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Transaction failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const changeTab = (tab) => {
    setActiveTab(tab);
    setMessage("");
    setError("");
    setReceipt(null);
    setSelectedTransaction(null);

    if (tab === "history") {
      fetchHistory();
    }
  };

  const printReceipt = () => {
    window.print();
  };

  // Generate and Download PDF Receipt
  const downloadReceiptPDF = (data) => {
    if (!data) return;

    const doc = new jsPDF();

    const pageWidth = doc.internal.pageSize.getWidth();
    const centerX = pageWidth / 2;

    const transactionType = data.type || "Transaction";
    const transactionId = data.id || "transaction";

    // Header
    doc.setFillColor(37, 99, 235);
    doc.rect(0, 0, pageWidth, 42, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(23);
    doc.setFont("helvetica", "bold");
    doc.text("SecureBank", centerX, 18, { align: "center" });

    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.text("Transaction Receipt", centerX, 29, {
      align: "center",
    });

    // Success Status
    doc.setTextColor(22, 163, 74);
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text("TRANSACTION SUCCESSFUL", centerX, 57, {
      align: "center",
    });

    // Amount
    doc.setTextColor(100, 116, 139);
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.text(`${transactionType} Amount`, centerX, 72, {
      align: "center",
    });

    doc.setTextColor(15, 23, 42);
    doc.setFontSize(25);
    doc.setFont("helvetica", "bold");
    doc.text(
      `Rs. ${Number(data.amount).toLocaleString("en-PK")}`,
      centerX,
      84,
      { align: "center" }
    );

    // Divider
    doc.setDrawColor(226, 232, 240);
    doc.line(20, 96, pageWidth - 20, 96);

    // Transaction Details
    const details = [
      ["Transaction ID", transactionId],
      ["Transaction Type", transactionType],
      ["Account Number", data.account_number || "N/A"],
      [
        "Transaction Date",
        data.date ? new Date(data.date).toLocaleString() : "N/A",
      ],
      [
        "Description",
        data.description || "N/A",
      ],
      [
        "Updated Balance",
        data.new_balance !== null && data.new_balance !== undefined
          ? `Rs. ${Number(data.new_balance).toLocaleString("en-PK")}`
          : "Not available",
      ],
      ["Status", "Successful"],
    ];

    let y = 112;

    details.forEach(([label, value]) => {
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(100, 116, 139);
      doc.text(label, 22, y);

      doc.setFont("helvetica", "bold");
      doc.setTextColor(30, 41, 59);

      const valueText = doc.splitTextToSize(
        String(value),
        85
      );

      doc.text(valueText, pageWidth - 22, y, {
        align: "right",
      });

      y += Math.max(15, valueText.length * 5);
    });

    // Footer
    doc.setDrawColor(226, 232, 240);
    doc.line(20, y + 5, pageWidth - 20, y + 5);

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(100, 116, 139);

    doc.text(
      "Thank you for banking with SecureBank.",
      centerX,
      y + 17,
      { align: "center" }
    );

    doc.setFontSize(8);
    doc.text(
      "This is a system-generated receipt.",
      centerX,
      y + 24,
      { align: "center" }
    );

    // Download PDF
    const fileName = `SecureBank-${transactionType}-Receipt-${transactionId}.pdf`;

    doc.save(fileName);
  };

  const clearFilters = () => {
    setSearchTerm("");
    setTransactionFilter("all");
    setDateFilter("");
  };

  // Filter Transactions
  const filteredHistory = history.filter((item) => {
    const matchesSearch = String(item.id)
      .toLowerCase()
      .includes(searchTerm.trim().toLowerCase());

    const matchesType =
      transactionFilter === "all" ||
      item.type?.toLowerCase() === transactionFilter;

    let matchesDate = true;

    if (dateFilter && item.date) {
      const transactionDate = new Date(item.date);

      const year = transactionDate.getFullYear();
      const month = String(
        transactionDate.getMonth() + 1
      ).padStart(2, "0");
      const day = String(
        transactionDate.getDate()
      ).padStart(2, "0");

      matchesDate = `${year}-${month}-${day}` === dateFilter;
    }

    return matchesSearch && matchesType && matchesDate;
  });

  // Export Transactions to CSV
  const exportTransactions = () => {
    if (filteredHistory.length === 0) {
      alert("No transactions available to export.");
      return;
    }

    const headers = [
      "Transaction ID",
      "Account Number",
      "Type",
      "Amount",
      "Description",
      "Date",
    ];

    const selectedAccount = accounts.find(
      (account) => String(account.id) === String(accountId)
    );

    const rows = filteredHistory.map((item) => [
      item.id,
      selectedAccount?.account_number || "N/A",
      item.type,
      item.amount,
      item.description,
      item.date,
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((row) =>
        row
          .map((value) =>
            `"${String(value ?? "").replace(/"/g, '""')}"`
          )
          .join(",")
      ),
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "bank-transactions.csv";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  // Open Transaction Details
  const viewTransaction = (item) => {
    const selectedAccount = accounts.find(
      (account) => String(account.id) === String(accountId)
    );

    setSelectedTransaction({
      ...item,
      account_number: selectedAccount?.account_number || "N/A",
    });
  };

  const closeTransactionDetails = () => {
    setSelectedTransaction(null);
  };

  return (
    <div className="transactions-page">

      <div className="transactions-header">
        <div>
          <h1>Transactions</h1>
          <p>Manage your deposits, withdrawals and history.</p>
        </div>

        <Wallet size={30} />
      </div>

      <div className="transaction-tabs">
        <button
          className={activeTab === "deposit" ? "selected" : ""}
          onClick={() => changeTab("deposit")}
        >
          <ArrowDownToLine size={18} />
          Deposit
        </button>

        <button
          className={activeTab === "withdraw" ? "selected" : ""}
          onClick={() => changeTab("withdraw")}
        >
          <ArrowUpFromLine size={18} />
          Withdraw
        </button>

        <button
          className={activeTab === "history" ? "selected" : ""}
          onClick={() => changeTab("history")}
        >
          <History size={18} />
          History
        </button>
      </div>

      {message && (
        <div className="success-message">
          {message}
        </div>
      )}

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {activeTab !== "history" ? (
        <>
          <div className="transaction-card">
            <h2>
              {activeTab === "deposit"
                ? "Deposit Money"
                : "Withdraw Money"}
            </h2>

            <p>Select your account and enter the amount.</p>

            <form onSubmit={handleTransaction}>
              <label>Bank Account</label>

              <select
                value={accountId}
                onChange={(e) => setAccountId(e.target.value)}
                required
              >
                {accounts.map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.account_number} - {account.account_type}
                  </option>
                ))}
              </select>

              <label>Amount (PKR)</label>

              <input
                type="number"
                min="0.01"
                step="0.01"
                placeholder="Enter amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />

              <button
                type="submit"
                className="primary-button"
                disabled={loading || accounts.length === 0}
              >
                {loading
                  ? "Processing..."
                  : activeTab === "deposit"
                  ? "Deposit Money"
                  : "Withdraw Money"}
              </button>
            </form>

            {accounts.length === 0 && (
              <p>No bank account available.</p>
            )}
          </div>

          {/* Transaction Receipt */}
          {receipt && (
            <div className="receipt-card">
              <div className="receipt-header">
                <CheckCircle size={38} />
                <h2>Transaction Successful!</h2>
                <p>Your transaction has been completed.</p>
              </div>

              <div className="receipt-brand">
                <LandmarkIcon />
                <h2>SG Bank</h2>
                <span>Transaction Receipt</span>
              </div>

              <div className="receipt-divider"></div>

              <div className="receipt-amount">
                <p>{receipt.type} Amount</p>
                <h1>
                  Rs. {receipt.amount.toLocaleString()}
                </h1>
              </div>

              <div className="receipt-details">
                <div>
                  <span>Transaction ID</span>
                  <strong>{receipt.id ?? "Not provided"}</strong>
                </div>

                <div>
                  <span>Transaction Type</span>
                  <strong>{receipt.type}</strong>
                </div>

                <div>
                  <span>Account Number</span>
                  <strong>{receipt.account_number}</strong>
                </div>

                <div>
                  <span>Transaction Date</span>
                  <strong>
                    {new Date(receipt.date).toLocaleString()}
                  </strong>
                </div>

                <div>
                  <span>Updated Balance</span>
                  <strong>
                    {receipt.new_balance !== null
                      ? `Rs. ${Number(receipt.new_balance).toLocaleString()}`
                      : "Not provided"}
                  </strong>
                </div>

                <div>
                  <span>Status</span>
                  <strong className="receipt-status">Successful</strong>
                </div>
              </div>

              <div className="receipt-footer">
                <p>Thank you for banking with SecureBank.</p>
                <p>This is a system-generated receipt.</p>
              </div>

              <div className="receipt-actions">
                <button
                  type="button"
                  className="print-receipt-button"
                  onClick={printReceipt}
                >
                  <Printer size={18} />
                  Print Receipt
                </button>

                <button
                  type="button"
                  className="download-pdf-button"
                  onClick={() => downloadReceiptPDF(receipt)}
                >
                  <FileDown size={18} />
                  Download PDF
                </button>
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="transaction-card">
          <h2>Transaction History</h2>

          <label>Select Account</label>

          <select
            value={accountId}
            onChange={(e) => {
              setAccountId(e.target.value);
              setSelectedTransaction(null);
              fetchHistory(e.target.value);
            }}
          >
            {accounts.map((account) => (
              <option key={account.id} value={account.id}>
                {account.account_number}
              </option>
            ))}
          </select>

          {/* Search and Filters */}
          <div className="history-filters">

            <div className="history-search">
              <Search size={19} />

              <input
                type="text"
                placeholder="Search by Transaction ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="history-filter">
              <Filter size={18} />

              <select
                value={transactionFilter}
                onChange={(e) => setTransactionFilter(e.target.value)}
              >
                <option value="all">All Transactions</option>
                <option value="deposit">Deposits</option>
                <option value="withdrawal">Withdrawals</option>
              </select>
            </div>

            <div className="history-date-filter">
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                aria-label="Filter by date"
              />
            </div>

            <button
              type="button"
              className="clear-filter-button"
              onClick={clearFilters}
            >
              <X size={16} />
              Clear Filters
            </button>

          </div>

          <p className="filter-results">
            Showing {filteredHistory.length} of {history.length} transactions
          </p>

          {/* Export CSV */}
          <button
            type="button"
            className="history-export-button"
            onClick={exportTransactions}
            disabled={filteredHistory.length === 0}
          >
            <Download size={18} />
            Export CSV
          </button>

          {/* Transaction History Table */}
          <div className="history-table-wrapper">
            {loading ? (
              <p className="no-history">Loading transactions...</p>
            ) : filteredHistory.length === 0 ? (
              <p className="no-history">
                No matching transactions found.
              </p>
            ) : (
              <table className="history-table">
                <thead>
                  <tr>
                    <th>Transaction ID</th>
                    <th>Account Number</th>
                    <th>Date</th>
                    <th>Type</th>
                    <th>Description</th>
                    <th>Amount</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredHistory.map((item) => {
                    const isDeposit =
                      item.type?.toLowerCase() === "deposit";

                    const selectedAccount = accounts.find(
                      (account) =>
                        String(account.id) === String(accountId)
                    );

                    return (
                      <tr key={item.id}>
                        <td>#{item.id}</td>

                        <td>
                          {selectedAccount?.account_number || "N/A"}
                        </td>

                        <td>
                          {item.date
                            ? new Date(item.date).toLocaleString()
                            : "N/A"}
                        </td>

                        <td>
                          <span
                            className={`history-type ${
                              isDeposit
                                ? "deposit-type"
                                : "withdraw-type"
                            }`}
                          >
                            {item.type}
                          </span>
                        </td>

                        <td>{item.description}</td>

                        <td
                          className={
                            isDeposit
                              ? "deposit-text"
                              : "withdraw-text"
                          }
                        >
                          {isDeposit ? "+" : "-"} Rs.{" "}
                          {Number(item.amount).toLocaleString()}
                        </td>

                        <td>
                          <div className="history-action-buttons">
                            <button
                              type="button"
                              className="view-transaction-button"
                              onClick={() => viewTransaction(item)}
                            >
                              <Eye size={16} />
                              View
                            </button>

                            <button
                              type="button"
                              className="history-pdf-button"
                              title="Download PDF Receipt"
                              onClick={() => {
                                const selectedAccount = accounts.find(
                                  (account) =>
                                    String(account.id) === String(accountId)
                                );

                                downloadReceiptPDF({
                                  ...item,
                                  account_number:
                                    selectedAccount?.account_number || "N/A",
                                  new_balance: null,
                                });
                              }}
                            >
                              <FileDown size={16} />
                              PDF
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

          <button
            className="secondary-button"
            onClick={() => fetchHistory()}
            disabled={loading}
          >
            Refresh History
          </button>
        </div>
      )}

      {/* Transaction Details Modal */}
      {selectedTransaction && (
        <div
          className="transaction-modal-overlay"
          onClick={closeTransactionDetails}
        >
          <div
            className="transaction-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="transaction-modal-header">
              <div>
                <h2>Transaction Details</h2>
                <p>Complete transaction information</p>
              </div>

              <button
                type="button"
                className="transaction-modal-close"
                onClick={closeTransactionDetails}
                aria-label="Close modal"
              >
                <X size={21} />
              </button>
            </div>

            <div className="transaction-modal-icon">
              <Receipt size={30} />
            </div>

            <div className="transaction-modal-amount">
              <span>Transaction Amount</span>

              <h1>
                Rs.{" "}
                {Number(selectedTransaction.amount).toLocaleString()}
              </h1>

              <span
                className={`history-type ${
                  selectedTransaction.type?.toLowerCase() === "deposit"
                    ? "deposit-type"
                    : "withdraw-type"
                }`}
              >
                {selectedTransaction.type}
              </span>
            </div>

            <div className="transaction-modal-details">
              <div>
                <span>Transaction ID</span>
                <strong>#{selectedTransaction.id}</strong>
              </div>

              <div>
                <span>Account Number</span>
                <strong>{selectedTransaction.account_number}</strong>
              </div>

              <div>
                <span>Description</span>
                <strong>
                  {selectedTransaction.description || "N/A"}
                </strong>
              </div>

              <div>
                <span>Date & Time</span>
                <strong>
                  {selectedTransaction.date
                    ? new Date(selectedTransaction.date).toLocaleString()
                    : "N/A"}
                </strong>
              </div>

              <div>
                <span>Transaction Status</span>
                <strong className="receipt-status">Successful</strong>
              </div>
            </div>

            <button
              type="button"
              className="transaction-modal-done"
              onClick={closeTransactionDetails}
            >
              Close Details
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

function LandmarkIcon() {
  return <Receipt size={30} />;
}

export default Transactions;
