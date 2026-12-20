import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL } from "../api";
import {
  ReceiptText,
  FileText,
  Wallet,
  Users,
  Plus,
  ArrowUpRight,
  CalendarDays,
  CreditCard,
  IndianRupee,
  TrendingUp,
  Clock3,
  RefreshCw,
  X,
  MessageCircle,
} from "lucide-react";

import ProjectBillsSection from "./ProjectBillsSection";

const routes = {
  Invoices: "/invoice",
  Quotations: "/Quotation",
  Expenses: "/Expenses",
  Clients: "/Clients",
  Projects: "/projects",
};

const formatCurrency = (amount = 0) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

const isDraftInvoice = (invoice) =>
  String(invoice?.status || "")
    .trim()
    .toLowerCase() === "draft";

const getPaidAmount = (invoice) => {
  if (isDraftInvoice(invoice)) return 0;

  const payments = Array.isArray(invoice?.payments) ? invoice.payments : [];

  if (payments.length) {
    return payments.reduce(
      (sum, payment) => sum + Math.max(0, Number(payment?.amount) || 0),
      0,
    );
  }

  const recordedPaid = Number(invoice?.paidAmount);
  if (Number.isFinite(recordedPaid) && recordedPaid > 0) return recordedPaid;

  const status = String(invoice?.status || "")
    .trim()
    .toLowerCase();
  if (["paid", "refunded", "partially refunded"].includes(status)) {
    return Number(invoice?.total || 0);
  }

  return 0;
};

const getReceivedAmount = (invoice) =>
  Math.max(
    0,
    getPaidAmount(invoice) - Math.max(0, Number(invoice?.refundedAmount) || 0),
  );

const getOutstandingAmount = (invoice) =>
  isDraftInvoice(invoice)
    ? 0
    : Math.max(0, Number(invoice?.total || 0) - getPaidAmount(invoice));

const getExpenseTotal = (expense) =>
  Math.max(0, Number(expense?.amount || 0)) +
  Math.max(0, Number(expense?.gst || 0));

const shortDate = (value) => {
  if (!value) return "—";

  const parsed = new Date(value);

  return Number.isNaN(parsed.getTime())
    ? "—"
    : parsed.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
};

const daysUntil = (value) => {
  const due = new Date(value);

  if (Number.isNaN(due.getTime())) return null;

  const today = new Date();

  today.setHours(0, 0, 0, 0);
  due.setHours(0, 0, 0, 0);

  return Math.round((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
};

const timeOf = (value) => {
  const time = new Date(value).getTime();

  return Number.isNaN(time) ? 0 : time;
};

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  iconColor,
  onClick,
}) {
  const Tag = onClick ? "button" : "div";

  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={`min-w-0 rounded-2xl border border-slate-200/80 bg-white p-5 text-left sm:p-6 ${
        onClick
          ? "cursor-pointer transition hover:border-blue-200 hover:shadow-sm focus:outline-none focus:ring-4 focus:ring-blue-100"
          : ""
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">{title}</p>

          <h3 className="mt-3 text-2xl font-semibold text-slate-900">
            {value}
          </h3>

          <p className="mt-2 text-xs text-slate-400">{description}</p>

          {onClick && (
            <p className="mt-2 text-xs font-medium text-blue-600">
              Click to view details
            </p>
          )}
        </div>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconColor}`}
        >
          <Icon size={21} strokeWidth={1.8} />
        </div>
      </div>
    </Tag>
  );
}

// Shows the full data behind a dashboard number.
// detail = { title, subtitle, summary: [{label, value}], actions: [{label, onClick}],
//            sections: [{ heading, columns: [{label, right}], rows: [{cells, negative}],
//                         total: {label, value}, empty }] }
function DetailModal({ detail, onClose }) {
  if (!detail) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-slate-950/50 p-4 sm:items-center"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl rounded-2xl bg-white p-5 shadow-2xl sm:p-6"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-5 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-slate-900">{detail.title}</h2>

            {detail.subtitle && (
              <p className="mt-1 text-sm text-slate-500">{detail.subtitle}</p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          >
            <X size={19} />
          </button>
        </div>

        {detail.summary?.length > 0 && (
          <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {detail.summary.map((item) => (
              <div key={item.label} className="rounded-xl bg-slate-50 p-3">
                <p className="text-xs text-slate-400">{item.label}</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        )}

        {detail.actions?.length > 0 && (
          <div className="mb-5 flex flex-wrap gap-2">
            {detail.actions.map((action) => (
              <button
                key={action.label}
                type="button"
                onClick={action.onClick}
                className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                {action.label}
              </button>
            ))}
          </div>
        )}

        <div className="space-y-6">
          {(detail.sections || []).map((section, sectionIndex) => (
            <div key={sectionIndex}>
              {section.heading && (
                <h3 className="mb-2 text-sm font-semibold text-slate-800">
                  {section.heading}
                </h3>
              )}

              {section.rows.length === 0 ? (
                <p className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-400">
                  {section.empty || "No records found."}
                </p>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-slate-100">
                  <table className="w-full min-w-[520px] text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500">
                      <tr>
                        {section.columns.map((column) => (
                          <th
                            key={column.label}
                            className={`px-3 py-2.5 font-semibold ${
                              column.right ? "text-right" : ""
                            }`}
                          >
                            {column.label}
                          </th>
                        ))}
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {section.rows.map((row, rowIndex) => (
                        <tr key={rowIndex}>
                          {row.cells.map((cell, cellIndex) => (
                            <td
                              key={cellIndex}
                              className={`px-3 py-2.5 ${
                                section.columns[cellIndex]?.right
                                  ? "text-right font-medium"
                                  : "text-slate-600"
                              } ${
                                row.negative &&
                                section.columns[cellIndex]?.right
                                  ? "text-red-600"
                                  : section.columns[cellIndex]?.right
                                    ? "text-slate-900"
                                    : ""
                              }`}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>

                    {section.total && (
                      <tfoot>
                        <tr className="border-t-2 border-slate-200 bg-slate-50">
                          <td
                            colSpan={section.columns.length - 1}
                            className="px-3 py-3 font-semibold text-slate-800"
                          >
                            {section.total.label}
                          </td>
                          <td className="px-3 py-3 text-right font-bold text-slate-900">
                            {section.total.value}
                          </td>
                        </tr>
                      </tfoot>
                    )}
                  </table>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function EmptyState({ title, description }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100">
        <FileText size={22} className="text-slate-400" />
      </div>

      <p className="text-sm font-semibold text-slate-700">{title}</p>

      <p className="mt-1 max-w-sm text-xs text-slate-400">{description}</p>
    </div>
  );
}

export default function Home() {
  const navigate = useNavigate();

  const [invoices, setInvoices] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [hosting, setHosting] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [detail, setDetail] = useState(null);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const [invoiceResponse, expenseResponse, hostingResponse] =
        await Promise.all([
          fetch(`${API_URL}/api/invoices`),
          fetch(`${API_URL}/api/expenses`),
          fetch(`${API_URL}/api/hosting`),
        ]);

      const invoiceData = invoiceResponse.ok
        ? await invoiceResponse.json()
        : [];

      const expenseData = expenseResponse.ok
        ? await expenseResponse.json()
        : [];

      const hostingData = hostingResponse.ok
        ? await hostingResponse.json()
        : [];

      if (!invoiceResponse.ok || !expenseResponse.ok || !hostingResponse.ok) {
        throw new Error(
          "Unable to load all dashboard data. Please refresh and try again.",
        );
      }

      setInvoices(Array.isArray(invoiceData) ? invoiceData : []);
      setExpenses(Array.isArray(expenseData) ? expenseData : []);
      setHosting(Array.isArray(hostingData) ? hostingData : []);
    } catch (err) {
      setError(err.message || "Unable to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const totals = useMemo(() => {
    const revenue = invoices.reduce(
      (sum, invoice) => sum + getReceivedAmount(invoice),
      0,
    );

    const invoiceValue = invoices.reduce(
      (sum, invoice) =>
        sum + (isDraftInvoice(invoice) ? 0 : Number(invoice?.total || 0)),
      0,
    );

    const refunded = invoices.reduce(
      (sum, invoice) =>
        sum +
        (isDraftInvoice(invoice) ? 0 : Number(invoice?.refundedAmount || 0)),
      0,
    );

    const expenseTotal = expenses.reduce(
      (sum, expense) => sum + getExpenseTotal(expense),
      0,
    );

    const outstanding = invoices.reduce(
      (sum, invoice) => sum + getOutstandingAmount(invoice),
      0,
    );

    return {
      revenue,
      invoiceValue,
      refunded,
      expenseTotal,
      profit: revenue - expenseTotal,
      outstanding,
    };
  }, [invoices, expenses]);

  const invoiceStats = useMemo(() => {
    let paid = 0;
    let pending = 0;
    let refunded = 0;

    invoices.forEach((invoice) => {
      const status = String(invoice?.status || "").toLowerCase();
      if (status === "draft") return;

      if (status === "paid") {
        paid += 1;
      }

      if (
        status === "unpaid" ||
        status === "pending" ||
        status === "overdue" ||
        status === "partial" ||
        status === "partially paid"
      ) {
        pending += 1;
      }

      if (status === "refunded" || status === "partially refunded") {
        refunded += 1;
      }
    });

    const collectionRate =
      totals.invoiceValue > 0
        ? Math.round((totals.revenue / totals.invoiceValue) * 100)
        : 0;

    return {
      total: invoices.length,
      paid,
      pending,
      refunded,
      collectionRate,
    };
  }, [invoices, totals]);

  const monthlyData = useMemo(() => {
    const months = [];

    for (let i = 5; i >= 0; i -= 1) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);

      months.push({
        key: `${date.getFullYear()}-${date.getMonth()}`,
        label: date.toLocaleDateString("en-IN", {
          month: "short",
        }),
        revenue: 0,
        expense: 0,
      });
    }

    invoices.forEach((invoice) => {
      if (isDraftInvoice(invoice)) return;

      const payments = Array.isArray(invoice?.payments) ? invoice.payments : [];

      if (payments.length) {
        payments.forEach((payment) => {
          const date = new Date(
            payment?.date || invoice?.issue || invoice?.createdAt,
          );
          if (Number.isNaN(date.getTime())) return;
          const key = `${date.getFullYear()}-${date.getMonth()}`;
          const month = months.find((item) => item.key === key);
          if (month) month.revenue += Math.max(0, Number(payment?.amount) || 0);
        });
      } else {
        const date = new Date(invoice?.issue || invoice?.createdAt);
        if (!Number.isNaN(date.getTime())) {
          const key = `${date.getFullYear()}-${date.getMonth()}`;
          const month = months.find((item) => item.key === key);
          if (month) month.revenue += getPaidAmount(invoice);
        }
      }

      const refunds = Array.isArray(invoice?.refunds) ? invoice.refunds : [];
      if (refunds.length) {
        refunds.forEach((refund) => {
          const date = new Date(
            refund?.date || invoice?.updatedAt || invoice?.issue,
          );
          if (Number.isNaN(date.getTime())) return;
          const key = `${date.getFullYear()}-${date.getMonth()}`;
          const month = months.find((item) => item.key === key);
          if (month) month.revenue -= Math.max(0, Number(refund?.amount) || 0);
        });
      } else if (Number(invoice?.refundedAmount || 0) > 0) {
        const date = new Date(
          invoice?.updatedAt || invoice?.issue || invoice?.createdAt,
        );
        if (!Number.isNaN(date.getTime())) {
          const key = `${date.getFullYear()}-${date.getMonth()}`;
          const month = months.find((item) => item.key === key);
          if (month) month.revenue -= Number(invoice.refundedAmount || 0);
        }
      }
    });

    expenses.forEach((expense) => {
      const date = new Date(expense?.date);

      if (Number.isNaN(date.getTime())) {
        return;
      }

      const key = `${date.getFullYear()}-${date.getMonth()}`;
      const month = months.find((item) => item.key === key);

      if (month) {
        month.expense += getExpenseTotal(expense);
      }
    });

    return months;
  }, [invoices, expenses]);

  const maxChartValue = Math.max(
    1,
    ...monthlyData.flatMap((item) => [item.revenue, item.expense]),
  );

  // Hosting and maintenance reminders: anything unpaid, overdue/expired,
  // or inside its reminder window (default 30 days).
  const upcomingHosting = useMemo(() => {
    return hosting
      .map((item) => {
        const days = daysUntil(item?.due);
        const window = Number(item?.remind) > 0 ? Number(item.remind) : 30;

        if (days === null) return null;

        let label = "Renewal soon";

        if (days < 0) label = item?.paid ? "Expired" : "Overdue";
        else if (!item?.paid) label = "Unpaid";

        const needsAttention = !item?.paid || days <= window;

        return needsAttention ? { item, days, label } : null;
      })
      .filter(Boolean)
      .sort((a, b) => a.days - b.days)
      .slice(0, 6);
  }, [hosting]);

  // Five most recent bills (invoices), newest first
  const recentBills = useMemo(
    () =>
      [...invoices]
        .sort(
          (a, b) =>
            timeOf(b?.issue || b?.createdAt) - timeOf(a?.issue || a?.createdAt),
        )
        .slice(0, 5),
    [invoices],
  );

  const clientOf = (invoice) => invoice?.client?.name || "—";

  const invoiceStatusText = (invoice) => {
    if (isDraftInvoice(invoice)) return "Draft";

    const status = String(invoice?.status || "").trim();

    if (status) return status;

    return getOutstandingAmount(invoice) > 0 ? "Unpaid" : "Paid";
  };

  const invoiceRow = (invoice) => ({
    cells: [
      invoice?.number || "Invoice",
      clientOf(invoice),
      shortDate(invoice?.issue || invoice?.createdAt),
      invoiceStatusText(invoice),
      formatCurrency(invoice?.total),
      formatCurrency(getReceivedAmount(invoice)),
      formatCurrency(getOutstandingAmount(invoice)),
    ],
  });

  const invoiceColumns = [
    { label: "Invoice" },
    { label: "Client" },
    { label: "Date" },
    { label: "Status" },
    { label: "Total", right: true },
    { label: "Received", right: true },
    { label: "Balance", right: true },
  ];

  const paymentRowsFor = (invoice, inRange = () => true) => {
    const rows = [];
    const payments = Array.isArray(invoice?.payments) ? invoice.payments : [];

    if (payments.length) {
      payments.forEach((payment) => {
        const date = payment?.date || invoice?.issue || invoice?.createdAt;
        const amount = Math.max(0, Number(payment?.amount) || 0);

        if (amount > 0 && inRange(date)) {
          rows.push({
            time: timeOf(date),
            cells: [
              shortDate(date),
              invoice?.number || "Invoice",
              clientOf(invoice),
              payment?.mode || "—",
              formatCurrency(amount),
            ],
          });
        }
      });
    } else {
      const amount = getPaidAmount(invoice);
      const date = invoice?.issue || invoice?.createdAt;

      if (amount > 0 && inRange(date)) {
        rows.push({
          time: timeOf(date),
          cells: [
            shortDate(date),
            invoice?.number || "Invoice",
            clientOf(invoice),
            "—",
            formatCurrency(amount),
          ],
        });
      }
    }

    return rows;
  };

  const refundRowsFor = (invoice, inRange = () => true) => {
    const refunded = Math.max(0, Number(invoice?.refundedAmount) || 0);
    const refunds = Array.isArray(invoice?.refunds) ? invoice.refunds : [];
    const lastRefund = refunds[refunds.length - 1];
    const date = lastRefund?.date || invoice?.updatedAt || invoice?.issue;

    if (refunded <= 0 || !inRange(date)) return [];

    return [
      {
        time: timeOf(date),
        negative: true,
        cells: [
          shortDate(date),
          invoice?.number || "Invoice",
          clientOf(invoice),
          "Refund",
          `- ${formatCurrency(refunded)}`,
        ],
      },
    ];
  };

  const paymentColumns = [
    { label: "Date" },
    { label: "Invoice" },
    { label: "Client" },
    { label: "Mode" },
    { label: "Amount", right: true },
  ];

  const expenseColumns = [
    { label: "Date" },
    { label: "Vendor" },
    { label: "Category" },
    { label: "Amount", right: true },
    { label: "GST", right: true },
    { label: "Total", right: true },
  ];

  const expenseRowsFor = (inRange = () => true) =>
    [...expenses]
      .filter((expense) => inRange(expense?.date))
      .sort((a, b) => timeOf(b?.date) - timeOf(a?.date))
      .map((expense) => ({
        cells: [
          shortDate(expense?.date),
          expense?.vendor || "—",
          expense?.category || "—",
          formatCurrency(expense?.amount),
          formatCurrency(expense?.gst),
          formatCurrency(getExpenseTotal(expense)),
        ],
      }));

  const sortRows = (rows) =>
    rows
      .sort((a, b) => b.time - a.time)
      .map(({ cells, negative }) => ({ cells, negative }));

  const openRevenue = () => {
    const rows = [];

    invoices.forEach((invoice) => {
      if (isDraftInvoice(invoice)) return;
      rows.push(...paymentRowsFor(invoice), ...refundRowsFor(invoice));
    });

    setDetail({
      title: "Total revenue",
      subtitle: "Every payment received, minus refunds.",
      sections: [
        {
          columns: paymentColumns,
          rows: sortRows(rows),
          total: {
            label: "Total revenue",
            value: formatCurrency(totals.revenue),
          },
          empty: "No payments have been recorded yet.",
        },
      ],
    });
  };

  const openExpenses = () => {
    setDetail({
      title: "Total expenses",
      subtitle: "All recorded expenses, GST included.",
      sections: [
        {
          columns: expenseColumns,
          rows: expenseRowsFor(),
          total: {
            label: "Total expenses",
            value: formatCurrency(totals.expenseTotal),
          },
          empty: "No expenses have been recorded yet.",
        },
      ],
    });
  };

  const openProfit = () => {
    setDetail({
      title: "Net profit",
      subtitle: "Revenue received minus expenses.",
      summary: [
        { label: "Revenue received", value: formatCurrency(totals.revenue) },
        { label: "Expenses", value: formatCurrency(totals.expenseTotal) },
        { label: "Net profit", value: formatCurrency(totals.profit) },
      ],
      actions: [
        { label: "View revenue details", onClick: openRevenue },
        { label: "View expense details", onClick: openExpenses },
      ],
      sections: [],
    });
  };

  const openOutstanding = () => {
    const rows = invoices
      .filter((invoice) => getOutstandingAmount(invoice) > 0)
      .sort((a, b) => getOutstandingAmount(b) - getOutstandingAmount(a))
      .map(invoiceRow);

    setDetail({
      title: "Outstanding",
      subtitle: "Invoices that still have a balance to collect.",
      sections: [
        {
          columns: invoiceColumns,
          rows,
          total: {
            label: "Total outstanding",
            value: formatCurrency(totals.outstanding),
          },
          empty: "Nothing is pending. All invoices are settled.",
        },
      ],
    });
  };

  const openInvoiceGroup = (kind) => {
    const matches = (invoice) => {
      const status = String(invoice?.status || "").toLowerCase();

      if (status === "draft") return false;
      if (kind === "all") return true;
      if (kind === "paid") return status === "paid";
      if (kind === "refunded") {
        return status === "refunded" || status === "partially refunded";
      }

      return [
        "unpaid",
        "pending",
        "overdue",
        "partial",
        "partially paid",
      ].includes(status);
    };

    const titles = {
      all: "All invoices",
      paid: "Paid invoices",
      pending: "Pending invoices",
      refunded: "Refunded invoices",
    };

    const list = invoices.filter(matches);

    setDetail({
      title: titles[kind],
      subtitle: `${list.length} invoice${list.length === 1 ? "" : "s"}`,
      sections: [
        {
          columns: invoiceColumns,
          rows: list.map(invoiceRow),
          total:
            kind === "all"
              ? {
                  label: "Total invoice value",
                  value: formatCurrency(totals.invoiceValue),
                }
              : undefined,
          empty: "No invoices in this group.",
        },
      ],
    });
  };

  const openBill = (invoice) => {
    const paymentRows = sortRows(paymentRowsFor(invoice)).reverse();

    setDetail({
      title: invoice?.number || "Invoice",
      subtitle: `${clientOf(invoice)} · ${shortDate(
        invoice?.issue || invoice?.createdAt,
      )}`,
      summary: [
        { label: "Status", value: invoiceStatusText(invoice) },
        { label: "Total", value: formatCurrency(invoice?.total) },
        {
          label: "Received",
          value: formatCurrency(getReceivedAmount(invoice)),
        },
        {
          label: "Balance",
          value: formatCurrency(getOutstandingAmount(invoice)),
        },
        ...(invoice?.due
          ? [{ label: "Due date", value: shortDate(invoice.due) }]
          : []),
      ],
      actions: [
        {
          label: "Open invoices page",
          onClick: () => navigate(routes.Invoices),
        },
      ],
      sections: [
        {
          heading: `Payment records (${paymentRows.length})`,
          columns: paymentColumns,
          rows: paymentRows,
          empty: "No payments recorded for this invoice yet.",
        },
      ],
    });
  };

  const openMonth = (month) => {
    const sameMonth = (value) => {
      const date = new Date(value);

      return (
        !Number.isNaN(date.getTime()) &&
        `${date.getFullYear()}-${date.getMonth()}` === month.key
      );
    };

    const revenueRows = [];

    invoices.forEach((invoice) => {
      if (isDraftInvoice(invoice)) return;
      revenueRows.push(
        ...paymentRowsFor(invoice, sameMonth),
        ...refundRowsFor(invoice, sameMonth),
      );
    });

    setDetail({
      title: `${month.label} — revenue and expenses`,
      subtitle: "Payments received and expenses recorded in this month.",
      summary: [
        { label: "Revenue received", value: formatCurrency(month.revenue) },
        { label: "Expenses", value: formatCurrency(month.expense) },
      ],
      sections: [
        {
          heading: "Revenue",
          columns: paymentColumns,
          rows: sortRows(revenueRows),
          empty: "No payments in this month.",
        },
        {
          heading: "Expenses",
          columns: expenseColumns,
          rows: expenseRowsFor(sameMonth),
          empty: "No expenses in this month.",
        },
      ],
    });
  };

  const hostingWhatsapp = (item, days) => {
    let number = String(item?.phone || "")
      .replace(/\D/g, "")
      .replace(/^0+/, "");

    if (number.length === 10) number = `91${number}`;
    if (number.length < 11) return;

    const when =
      days < 0
        ? `expired ${-days} day${days === -1 ? "" : "s"} ago`
        : days === 0
          ? "expires today"
          : `expires in ${days} day${days === 1 ? "" : "s"}`;

    const text = `Hello ${item?.client || ""}, your ${String(
      item?.type || "Hosting",
    ).toLowerCase()} plan for ${item?.domain || "your domain"} ${when} (${shortDate(
      item?.due,
    )}). Please contact us to renew. Thank you.`;

    window.open(
      `https://wa.me/${number}?text=${encodeURIComponent(text)}`,
      "_blank",
    );
  };

  const now = new Date();

  const hour = now.getHours();

  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  const todayLabel = now.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const quickActions = [
    {
      title: "Create invoice",
      description: "Create a new client invoice.",
      icon: ReceiptText,
      color: "bg-blue-50 text-blue-600",
      page: "Invoices",
    },
    {
      title: "New quotation",
      description: "Prepare a project quotation.",
      icon: FileText,
      color: "bg-violet-50 text-violet-600",
      page: "Quotations",
    },
    {
      title: "Record expense",
      description: "Add a business expense.",
      icon: Wallet,
      color: "bg-orange-50 text-orange-600",
      page: "Expenses",
    },
    {
      title: "Manage clients",
      description: "View and manage client records.",
      icon: Users,
      color: "bg-emerald-50 text-emerald-600",
      page: "Clients",
    },
  ];

  const formatDate = (date) => {
    if (!date) return "—";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) {
      return "—";
    }

    return parsed.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getDaysRemaining = (date) => {
    const today = new Date();
    const due = new Date(date);

    today.setHours(0, 0, 0, 0);
    due.setHours(0, 0, 0, 0);

    return Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  };

  return (
    <div className="min-w-0 text-slate-900">
      <div className="mx-auto w-full max-w-[1600px] space-y-7">
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm text-slate-500">{todayLabel}</p>

            <h1 className="mt-1.5 text-2xl font-bold tracking-tight sm:text-[30px]">
              {greeting}, Admin
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Welcome to your finance dashboard.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={loadDashboard}
              disabled={loading}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
              title="Refresh dashboard"
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            </button>

            <button
              onClick={() => navigate(routes.Invoices)}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              <Plus size={17} />
              New invoice
            </button>
          </div>
        </section>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total revenue"
            value={formatCurrency(totals.revenue)}
            description={`${invoices.length} invoice${invoices.length === 1 ? "" : "s"} recorded`}
            icon={IndianRupee}
            iconColor="bg-blue-50 text-blue-600"
            onClick={openRevenue}
          />

          <StatCard
            title="Total expenses"
            value={formatCurrency(totals.expenseTotal)}
            description={`${expenses.length} expense${expenses.length === 1 ? "" : "s"} recorded`}
            icon={CreditCard}
            iconColor="bg-orange-50 text-orange-600"
            onClick={openExpenses}
          />

          <StatCard
            title="Net profit"
            value={formatCurrency(totals.profit)}
            description="Revenue received minus expenses"
            icon={TrendingUp}
            iconColor="bg-emerald-50 text-emerald-600"
            onClick={openProfit}
          />

          <StatCard
            title="Outstanding"
            value={formatCurrency(totals.outstanding)}
            description="Pending invoice amount"
            icon={Wallet}
            iconColor="bg-violet-50 text-violet-600"
            onClick={openOutstanding}
          />
        </section>

        <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <div className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 xl:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold">Financial overview</h3>

                <p className="mt-1 text-sm text-slate-400">
                  Revenue received and expenses over the last six months.
                </p>
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2">
                <CalendarDays size={15} className="text-slate-400" />

                <span className="text-xs text-slate-500">Last 6 months</span>
              </div>
            </div>

            {loading ? (
              <div className="flex h-64 items-center justify-center text-sm text-slate-400">
                Loading financial data...
              </div>
            ) : invoices.length === 0 && expenses.length === 0 ? (
              <EmptyState
                title="No financial records yet"
                description="Create an invoice or record an expense to see your financial performance here."
              />
            ) : (
              <div className="mt-8">
                <div className="flex h-64 items-end gap-3 border-b border-slate-100 px-2 sm:gap-6">
                  {monthlyData.map((item) => {
                    const revenueHeight = (item.revenue / maxChartValue) * 100;

                    const expenseHeight = (item.expense / maxChartValue) * 100;

                    return (
                      <button
                        type="button"
                        key={item.key}
                        onClick={() => openMonth(item)}
                        title={`${item.label}: view details`}
                        className="flex h-full min-w-0 flex-1 items-end justify-center gap-1.5 rounded-t-md hover:bg-slate-50"
                      >
                        <div className="flex h-full w-full max-w-12 items-end justify-end">
                          <div
                            className="w-full rounded-t-md bg-blue-500 transition-all"
                            style={{
                              height: `${Math.max(
                                revenueHeight,
                                item.revenue > 0 ? 3 : 0,
                              )}%`,
                            }}
                            title={`Revenue: ${formatCurrency(item.revenue)}`}
                          />
                        </div>

                        <div className="flex h-full w-full max-w-12 items-end justify-start">
                          <div
                            className="w-full rounded-t-md bg-orange-400 transition-all"
                            style={{
                              height: `${Math.max(
                                expenseHeight,
                                item.expense > 0 ? 3 : 0,
                              )}%`,
                            }}
                            title={`Expenses: ${formatCurrency(item.expense)}`}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3 flex gap-3 sm:gap-6">
                  {monthlyData.map((item) => (
                    <div
                      key={item.key}
                      className="min-w-0 flex-1 text-center text-xs text-slate-400"
                    >
                      {item.label}
                    </div>
                  ))}
                </div>

                <div className="mt-5 flex flex-wrap gap-5 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
                    <span className="text-slate-500">Revenue received</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-orange-400" />
                    <span className="text-slate-500">Expenses</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold">Invoice summary</h3>

                <p className="mt-1 text-sm text-slate-400">
                  Your payment overview.
                </p>
              </div>

              <button
                onClick={() => navigate(routes.Invoices)}
                aria-label="View invoices"
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-50 hover:text-slate-700"
              >
                <ArrowUpRight size={18} />
              </button>
            </div>

            {loading ? (
              <div className="flex h-52 items-center justify-center text-sm text-slate-400">
                Loading invoice data...
              </div>
            ) : invoices.length === 0 ? (
              <EmptyState
                title="No invoice data"
                description="Invoice statistics will appear here once invoices are created."
              />
            ) : (
              <div className="mt-7 space-y-5">
                <button
                  type="button"
                  onClick={() => openInvoiceGroup("all")}
                  className="block w-full rounded-xl bg-slate-50 p-4 text-left transition hover:bg-slate-100"
                >
                  <p className="text-xs text-slate-400">Total invoice value</p>

                  <p className="mt-1 text-xl font-semibold text-slate-900">
                    {formatCurrency(totals.invoiceValue)}
                  </p>
                </button>

                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => openInvoiceGroup("paid")}
                    className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-sm transition hover:bg-slate-50"
                  >
                    <span className="text-slate-500">Paid</span>

                    <span className="font-semibold text-emerald-600">
                      {invoiceStats.paid}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => openInvoiceGroup("pending")}
                    className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-sm transition hover:bg-slate-50"
                  >
                    <span className="text-slate-500">Pending</span>

                    <span className="font-semibold text-amber-600">
                      {invoiceStats.pending}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => openInvoiceGroup("refunded")}
                    className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-sm transition hover:bg-slate-50"
                  >
                    <span className="text-slate-500">Refunded</span>

                    <span className="font-semibold text-red-500">
                      {invoiceStats.refunded}
                    </span>
                  </button>
                </div>

                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => openInvoiceGroup("all")}
                  onKeyDown={(event) =>
                    event.key === "Enter" && openInvoiceGroup("all")
                  }
                  className="cursor-pointer"
                >
                  <div className="mb-2 flex items-center justify-between text-xs">
                    <span className="text-slate-400">Collection rate</span>

                    <span className="font-semibold text-slate-700">
                      {invoiceStats.collectionRate}%
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-blue-500 transition-all"
                      style={{
                        width: `${Math.min(100, invoiceStats.collectionRate)}%`,
                      }}
                    />
                  </div>
                </div>

                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => openInvoiceGroup("refunded")}
                  onKeyDown={(event) =>
                    event.key === "Enter" && openInvoiceGroup("refunded")
                  }
                  className="cursor-pointer border-t border-slate-100 pt-4 text-xs text-slate-400 hover:text-slate-600"
                >
                  Refunded amount:{" "}
                  <span className="font-medium text-red-500">
                    {formatCurrency(totals.refunded)}
                  </span>
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-base font-semibold">Recent bills</h3>

              <p className="mt-1 text-sm text-slate-400">
                Your latest invoices. Click a bill to see its payment records.
              </p>
            </div>

            <button
              onClick={() => navigate(routes.Invoices)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              View all invoices
              <ArrowUpRight size={15} />
            </button>
          </div>

          {loading ? (
            <div className="mt-5 rounded-xl bg-slate-50 px-4 py-6 text-center text-sm text-slate-400">
              Loading bills...
            </div>
          ) : recentBills.length === 0 ? (
            <div className="mt-5 rounded-xl bg-slate-50 px-4 py-6 text-center text-sm text-slate-400">
              No bills yet. Create an invoice to see it here.
            </div>
          ) : (
            <div className="mt-5 space-y-3">
              {recentBills.map((invoice) => {
                const balance = getOutstandingAmount(invoice);

                return (
                  <button
                    type="button"
                    key={invoice._id || invoice.number}
                    onClick={() => openBill(invoice)}
                    className="flex w-full flex-col gap-3 rounded-xl border border-slate-100 p-4 text-left transition hover:border-blue-200 hover:bg-slate-50/60 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-800">
                        {invoice.number || "Invoice"}
                        <span className="ml-2 font-normal text-slate-400">
                          {clientOf(invoice)}
                        </span>
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        {shortDate(invoice.issue || invoice.createdAt)}
                        {Array.isArray(invoice.payments) &&
                        invoice.payments.length > 1
                          ? ` · ${invoice.payments.length} payments`
                          : ""}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-4">
                      <div className="text-right">
                        <p className="text-sm font-semibold text-slate-900">
                          {formatCurrency(invoice.total)}
                        </p>

                        <p
                          className={`mt-0.5 text-xs ${
                            balance > 0 ? "text-rose-600" : "text-emerald-600"
                          }`}
                        >
                          {balance > 0
                            ? `${formatCurrency(balance)} due`
                            : "Settled"}
                        </p>
                      </div>

                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                        {invoiceStatusText(invoice)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-base font-semibold">
                Hosting &amp; maintenance reminders
              </h3>

              <p className="mt-1 text-sm text-slate-400">
                Plans that are unpaid, overdue, expired or due for renewal soon.
              </p>
            </div>

            <button
              onClick={() => navigate("/Hosting")}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              View hosting
              <ArrowUpRight size={15} />
            </button>
          </div>

          {upcomingHosting.length === 0 ? (
            <div className="mt-5 rounded-xl bg-slate-50 px-4 py-6 text-center text-sm text-slate-400">
              No hosting or maintenance plans need attention right now.
            </div>
          ) : (
            <div className="mt-5 space-y-3">
              {upcomingHosting.map(({ item, days, label }) => (
                <div
                  key={item._id}
                  onClick={() => navigate("/Hosting")}
                  className="flex cursor-pointer flex-col gap-3 rounded-xl border border-slate-100 p-4 transition hover:border-blue-200 hover:bg-slate-50/60 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-800">
                      {item.client || "Unknown client"}
                      <span className="ml-2 rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-500">
                        {item.type || "Hosting"}
                      </span>
                    </p>

                    <p className="mt-1 truncate text-xs text-slate-400">
                      {item.domain || "No domain"} · {item.plan || "Plan"}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <div className="text-right">
                      <p className="text-xs text-slate-400">Due</p>

                      <p className="mt-0.5 text-sm font-medium text-slate-700">
                        {shortDate(item.due)}
                      </p>
                    </div>

                    <div
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                        days <= 7
                          ? "bg-red-50 text-red-600"
                          : "bg-amber-50 text-amber-600"
                      }`}
                    >
                      <Clock3 size={13} />

                      {days < 0
                        ? `${label} · ${-days}d ago`
                        : days === 0
                          ? `${label} · Today`
                          : `${label} · ${days}d`}
                    </div>

                    {item.phone && (
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          hostingWhatsapp(item, days);
                        }}
                        title="Send WhatsApp reminder"
                        className="rounded-lg border border-emerald-200 bg-emerald-50 p-2 text-emerald-700 hover:bg-emerald-100"
                      >
                        <MessageCircle size={15} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <ProjectBillsSection />

        <section>
          <div className="mb-4">
            <h3 className="text-base font-semibold">Quick actions</h3>

            <p className="mt-1 text-sm text-slate-400">
              Access your everyday tasks.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {quickActions.map(
              ({ title, description, icon: Icon, color, page }) => (
                <button
                  key={title}
                  onClick={() => navigate(routes[page])}
                  className="group flex min-w-0 items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 text-left transition hover:border-blue-200 hover:shadow-sm"
                >
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${color}`}
                  >
                    <Icon size={21} strokeWidth={1.8} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-800">
                      {title}
                    </p>

                    <p className="mt-1 text-xs leading-5 text-slate-400">
                      {description}
                    </p>
                  </div>

                  <ArrowUpRight
                    size={17}
                    className="shrink-0 text-slate-300 transition group-hover:text-blue-600"
                  />
                </button>
              ),
            )}
          </div>
        </section>

        <footer className="flex flex-col justify-between gap-2 border-t border-slate-200/80 py-5 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>© {now.getFullYear()} Pegal Agency. Finance workspace.</p>

          <span>Finance dashboard</span>
        </footer>

        <DetailModal detail={detail} onClose={() => setDetail(null)} />
      </div>
    </div>
  );
}
