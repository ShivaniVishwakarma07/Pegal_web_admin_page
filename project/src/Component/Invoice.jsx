// import { useEffect, useMemo, useState } from "react";
// import { API_URL } from "../api";
// import {
//   Plus,
//   Trash2,
//   Printer,
//   Save,
//   MessageCircle,
//   Mail,
//   Check,
//   AlertCircle,
//   Pencil,
//   X,
//   Search,
// } from "lucide-react";

// const LOGO = "/pegal-logo.png";

// const BUSINESS = {
//   name: "Pegal Agency",
//   address: "Your business address",
//   email: "hello@pegal.in",
//   phone: "+91 98765 43210",
//   gstin: "",
// };

// const PAY = {
//   bank: "Account name: Pegal Agency\nAccount number: 0000000000\nIFSC: ABCD0000000",
//   upi: "pegal@upi",
// };

// const NOTES = "Thank you for choosing Pegal Agency.";
// const TERMS =
//   "Payment is due by the due date. Late payments may attract a service charge.";

// const inr = (v) =>
//   new Intl.NumberFormat("en-IN", {
//     style: "currency",
//     currency: "INR",
//     maximumFractionDigits: 2,
//   }).format(v || 0);

// const num = (v) => Math.max(0, Number(v) || 0);

// const today = () => new Date().toLocaleDateString("en-CA");

// const addDays = (d, k) => {
//   const x = new Date(d);
//   x.setDate(x.getDate() + k);
//   return x.toLocaleDateString("en-CA");
// };

// const fmtDate = (d) =>
//   d
//     ? new Date(d).toLocaleDateString("en-IN", {
//         day: "2-digit",
//         month: "short",
//         year: "numeric",
//       })
//     : "";

// const ones = [
//   "",
//   "One",
//   "Two",
//   "Three",
//   "Four",
//   "Five",
//   "Six",
//   "Seven",
//   "Eight",
//   "Nine",
//   "Ten",
//   "Eleven",
//   "Twelve",
//   "Thirteen",
//   "Fourteen",
//   "Fifteen",
//   "Sixteen",
//   "Seventeen",
//   "Eighteen",
//   "Nineteen",
// ];

// const tens = [
//   "",
//   "",
//   "Twenty",
//   "Thirty",
//   "Forty",
//   "Fifty",
//   "Sixty",
//   "Seventy",
//   "Eighty",
//   "Ninety",
// ];

// const two = (n) =>
//   n < 20
//     ? ones[n]
//     : tens[Math.floor(n / 10)] + (n % 10 ? " " + ones[n % 10] : "");

// const three = (n) =>
//   (n > 99
//     ? ones[Math.floor(n / 100)] + " Hundred" + (n % 100 ? " " : "")
//     : "") + (n % 100 ? two(n % 100) : "");

// function inWords(value) {
//   let n = Math.round(value);

//   if (!n) return "Zero Rupees Only";

//   const out = [];

//   for (const [v, l] of [
//     [10000000, "Crore"],
//     [100000, "Lakh"],
//     [1000, "Thousand"],
//   ]) {
//     if (n >= v) {
//       out.push(three(Math.floor(n / v)) + " " + l);
//       n %= v;
//     }
//   }

//   if (n) out.push(three(n));

//   return out.join(" ") + " Rupees Only";
// }

// const input =
//   "w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100";

// const Field = ({ label, children, className = "" }) => (
//   <label className={`block min-w-0 ${className}`}>
//     <span className="mb-1.5 block text-xs font-semibold text-slate-600">
//       {label}
//     </span>
//     {children}
//   </label>
// );

// const Card = ({ title, hint, children }) => (
//   <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
//     <div className="mb-5">
//       <h3 className="text-[15px] font-semibold text-slate-900">{title}</h3>
//       {hint && <p className="mt-0.5 text-xs text-slate-400">{hint}</p>}
//     </div>
//     {children}
//   </section>
// );

// export default function Invoice({ onSave }) {
//   const [meta, setMeta] = useState(() => ({
//     number: "",
//     issue: today(),
//     due: addDays(today(), 7),
//     status: "Unpaid",
//   }));

//   const business = BUSINESS;
//   const pay = PAY;
//   const notes = NOTES;
//   const terms = TERMS;

//   const [client, setClient] = useState({
//     clientId: "",
//     name: "",
//     company: "",
//     email: "",
//     phone: "",
//     address: "",
//     gstin: "",
//   });

//   const [items, setItems] = useState([
//     {
//       id: 1,
//       description: "Website design and development",
//       hsn: "9983",
//       qty: 1,
//       price: 15000,
//       gst: 18,
//     },
//   ]);

//   const [discount, setDiscount] = useState(0);
//   const [discountType, setDiscountType] = useState("percent");
//   const [gstOn, setGstOn] = useState(true);
//   const [supply, setSupply] = useState("intra");
//   const [msg, setMsg] = useState(null);
//   const [savedInvoiceId, setSavedInvoiceId] = useState(null);
//   const [refundAmount, setRefundAmount] = useState("");
//   const [refundReason, setRefundReason] = useState("");
//   const [refunds, setRefunds] = useState([]);
//   const [logoOk, setLogoOk] = useState(true);

//   const [clients, setClients] = useState([]);
//   const [invoices, setInvoices] = useState([]);
//   const [showInvoiceList, setShowInvoiceList] = useState(false);
//   const [invoiceSearch, setInvoiceSearch] = useState("");
//   const [loadingInvoices, setLoadingInvoices] = useState(false);
//   const [saving, setSaving] = useState(false);
//   const [deleting, setDeleting] = useState(false);

//   useEffect(() => {
//     const loadClients = async () => {
//       try {
//         const response = await fetch(`${API_URL}/api/clients`);

//         if (!response.ok) {
//           throw new Error("Failed to load registered clients");
//         }

//         const data = await response.json();
//         setClients(Array.isArray(data) ? data : []);
//       } catch (error) {
//         flash("err", error.message || "Failed to load clients");
//       }
//     };

//     loadClients();
//   }, []);

//   const loadInvoices = async () => {
//     try {
//       setLoadingInvoices(true);

//       const response = await fetch(`${API_URL}/api/invoices`);

//       if (!response.ok) {
//         throw new Error("Failed to load invoices");
//       }

//       const data = await response.json();
//       setInvoices(Array.isArray(data) ? data : []);
//     } catch (error) {
//       flash("err", error.message || "Failed to load invoices");
//     } finally {
//       setLoadingInvoices(false);
//     }
//   };

//   useEffect(() => {
//     loadInvoices();
//   }, []);
//   useEffect(() => {
//     const loadNextInvoiceNumber = async () => {
//       const number = await generateInvoiceNumber();

//       setMeta((prev) => ({
//         ...prev,
//         number,
//       }));
//     };

//     loadNextInvoiceNumber();
//   }, []);

//   const t = useMemo(() => {
//     const lines = items.map((i) => ({
//       ...i,
//       amount: num(i.qty) * num(i.price),
//     }));

//     const sub = lines.reduce((s, l) => s + l.amount, 0);

//     const disc = Math.min(sub, (sub * Math.min(100, num(discount))) / 100);

//     const factor = sub ? (sub - disc) / sub : 0;
//     const taxable = sub - disc;

//     const gst = gstOn
//       ? lines.reduce((s, l) => s + (l.amount * factor * num(l.gst)) / 100, 0)
//       : 0;

//     const raw = taxable + gst;
//     const total = Math.round(raw);

//     return {
//       lines,
//       sub,
//       disc,
//       taxable,
//       gst,
//       round: total - raw,
//       total,
//     };
//   }, [items, discount, discountType, gstOn]);

//   const filteredInvoices = useMemo(() => {
//     const q = invoiceSearch.trim().toLowerCase();

//     if (!q) return invoices;

//     return invoices.filter((invoice) => {
//       return (
//         String(invoice.number || "")
//           .toLowerCase()
//           .includes(q) ||
//         String(invoice.client?.name || "")
//           .toLowerCase()
//           .includes(q) ||
//         String(invoice.client?.company || "")
//           .toLowerCase()
//           .includes(q)
//       );
//     });
//   }, [invoices, invoiceSearch]);

//   const setItem = (id, k, v) =>
//     setItems((c) => c.map((i) => (i.id === id ? { ...i, [k]: v } : i)));

//   const valid = () => {
//     if (!client.name.trim()) return "Enter the client name.";

//     if (!items.some((i) => i.description.trim() && num(i.price) > 0)) {
//       return "Add at least one item with a price.";
//     }

//     if (meta.status !== "Paid" && meta.due < today()) {
//       return "The due date cannot be before today.";
//     }

//     return null;
//   };

//   const flash = (type, text) => {
//     setMsg({ type, text });

//     setTimeout(() => setMsg(null), 3500);
//   };

//   const resetInvoice = async () => {
//     const nextInvoiceNumber = await generateInvoiceNumber();

//     setMeta({
//       number: nextInvoiceNumber,
//       issue: today(),
//       due: addDays(today(), 7),
//       status: "Unpaid",
//     });

//     setClient({
//       clientId: "",
//       name: "",
//       company: "",
//       email: "",
//       phone: "",
//       address: "",
//       gstin: "",
//     });

//     setItems([
//       {
//         id: Date.now(),
//         description: "",
//         qty: 1,
//         price: 0,
//         gst: 18,
//       },
//     ]);

//     setDiscount(0);
//     setDiscountType("percent");
//     setGstOn(true);
//     setSupply("intra");
//     setSavedInvoiceId(null);
//     setRefundAmount("");
//     setRefundReason("");
//     setRefunds([]);
//   };

//   const loadInvoiceForEdit = async (id) => {
//     try {
//       const response = await fetch(`${API_URL}/api/invoices/${id}`);

//       const data = await response.json();

//       if (!response.ok) {
//         throw new Error(data.message || "Failed to load invoice");
//       }

//       if (
//         data.status === "Paid" ||
//         data.status === "Refunded" ||
//         data.status === "Partially Refunded"
//       ) {
//         return flash("err", "Paid or refunded invoices cannot be edited.");
//       }

//       setSavedInvoiceId(data._id);

//       setMeta({
//         number: data.number || "INV-1",
//         issue: data.issue ? String(data.issue).slice(0, 10) : today(),
//         due: data.due ? String(data.due).slice(0, 10) : addDays(today(), 7),
//         status: data.status || "Unpaid",
//       });

//       setClient({
//         clientId: data.client?.clientId?._id || data.client?.clientId || "",
//         name: data.client?.name || "",
//         company: data.client?.company || "",
//         email: data.client?.email || "",
//         phone: data.client?.phone || "",
//         address: data.client?.address || "",
//         gstin: data.client?.gstin || "",
//       });

//       setItems(
//         Array.isArray(data.items) && data.items.length
//           ? data.items.map((item, index) => ({
//               ...item,
//               id: item.id || Date.now() + index,
//               qty: item.qty ?? 1,
//               price: item.price ?? 0,
//               gst: item.gst ?? 18,
//             }))
//           : [
//               {
//                 id: Date.now(),
//                 description: "",
//                 qty: 1,
//                 price: 0,
//                 gst: 18,
//               },
//             ],
//       );

//       setDiscount(data.discount || 0);
//       setDiscountType("percent");
//       setGstOn(data.gstOn !== false);
//       setSupply(data.supply || "intra");
//       setRefunds(data.refunds || []);
//       setRefundAmount("");
//       setRefundReason("");
//       setShowInvoiceList(false);
//       setInvoiceSearch("");

//       flash("ok", `Invoice ${data.number} loaded for editing.`);
//     } catch (error) {
//       flash("err", error.message || "Failed to load invoice");
//     }
//   };

//   const generateInvoiceNumber = async () => {
//     try {
//       const response = await fetch(`${API_URL}/api/invoices`);

//       if (!response.ok) {
//         throw new Error("Failed to fetch invoices");
//       }

//       const data = await response.json();

//       let maxNumber = 0;

//       data.forEach((invoice) => {
//         const match = String(invoice.number || "").match(/^INV-(\d+)$/);

//         if (match) {
//           maxNumber = Math.max(maxNumber, Number(match[1]));
//         }
//       });

//       return `INV-${maxNumber + 1}`;
//     } catch (error) {
//       return `INV-${Date.now().toString().slice(-8)}`;
//     }
//   };

//   const getAvailableInvoiceNumber = async () => {
//     try {
//       const response = await fetch(`${API_URL}/api/invoices`);

//       if (!response.ok) {
//         return `INV-${Date.now().toString().slice(-8)}`;
//       }

//       const data = await response.json();

//       const numbers = new Set(
//         (Array.isArray(data) ? data : []).map((invoice) =>
//           String(invoice.number || ""),
//         ),
//       );

//       if (!numbers.has(meta.number)) {
//         return meta.number;
//       }

//       return await generateInvoiceNumber();
//     } catch {
//       return meta.number || `INV-${Date.now().toString().slice(-8)}`;
//     }
//   };

//   const save = async () => {
//     const err = valid();

//     if (err) {
//       return flash("err", err);
//     }

//     if (saving) return;

//     if (
//       savedInvoiceId &&
//       (meta.status === "Paid" ||
//         meta.status === "Refunded" ||
//         meta.status === "Partially Refunded")
//     ) {
//       return flash("err", "Paid or refunded invoices cannot be edited.");
//     }

//     try {
//       setSaving(true);

//       let invoiceNumber = meta.number;

//       if (!savedInvoiceId) {
//         invoiceNumber = await getAvailableInvoiceNumber();

//         if (!invoiceNumber) {
//           invoiceNumber = `INV-${Date.now().toString().slice(-8)}`;
//         }

//         setMeta((prev) => ({
//           ...prev,
//           number: invoiceNumber,
//         }));
//       }

//       const invoice = {
//         ...meta,
//         number: invoiceNumber,
//         client,
//         items: t.lines,
//         discount: t.disc,
//         gstOn,
//         supply,
//         subtotal: t.sub,
//         gst: t.gst,
//         total: t.total,
//       };

//       let response;

//       if (savedInvoiceId) {
//         response = await fetch(`${API_URL}/api/invoices/${savedInvoiceId}`, {
//           method: "PUT",
//           headers: {
//             "Content-Type": "application/json",
//           },
//           body: JSON.stringify(invoice),
//         });
//       } else {
//         invoice.refundedAmount = 0;
//         invoice.refunds = [];

//         response = await fetch(`${API_URL}/api/invoices`, {
//           method: "POST",
//           headers: {
//             "Content-Type": "application/json",
//           },
//           body: JSON.stringify(invoice),
//         });
//       }

//       let data = await response.json();

//       if (!response.ok) {
//         if (
//           !savedInvoiceId &&
//           response.status === 500 &&
//           String(data.message || "")
//             .toLowerCase()
//             .includes("duplicate")
//         ) {
//           const retryNumber = `INV-${Date.now().toString().slice(-8)}`;

//           const retryInvoice = {
//             ...invoice,
//             number: retryNumber,
//             refundedAmount: 0,
//             refunds: [],
//           };

//           const retryResponse = await fetch(`${API_URL}/api/invoices`, {
//             method: "POST",
//             headers: {
//               "Content-Type": "application/json",
//             },
//             body: JSON.stringify(retryInvoice),
//           });

//           const retryData = await retryResponse.json();

//           if (!retryResponse.ok) {
//             throw new Error(retryData.message || "Failed to save invoice");
//           }

//           data = retryData;
//         } else {
//           throw new Error(data.message || "Failed to save invoice");
//         }
//       }

//       onSave?.(data);

//       await loadInvoices();

//       if (savedInvoiceId) {
//         setSavedInvoiceId(data._id);
//         setRefunds(data.refunds || []);

//         setMeta((prev) => ({
//           ...prev,
//           number: data.number || invoiceNumber,
//           status: data.status || prev.status,
//         }));

//         flash("ok", `Invoice ${data.number || invoiceNumber} updated.`);
//       } else {
//         await resetInvoice();

//         flash(
//           "ok",
//           `Invoice ${data.number || invoiceNumber} saved. New invoice form is ready.`,
//         );
//       }
//     } catch (error) {
//       flash("err", error.message || "Failed to save invoice");
//     } finally {
//       setSaving(false);
//     }
//   };

//   const deleteInvoice = async () => {
//     if (!savedInvoiceId) {
//       return flash("err", "Save the invoice before deleting it.");
//     }

//     if (meta.status !== "Unpaid" || refunds.length > 0) {
//       return flash(
//         "err",
//         "Only unpaid invoices without refunds can be deleted.",
//       );
//     }

//     const confirmed = window.confirm(
//       `Are you sure you want to delete invoice ${meta.number}?`,
//     );

//     if (!confirmed) return;

//     try {
//       setDeleting(true);

//       const response = await fetch(
//         `${API_URL}/api/invoices/${savedInvoiceId}`,
//         {
//           method: "DELETE",
//         },
//       );

//       const data = await response.json();

//       if (!response.ok) {
//         throw new Error(data.message || "Failed to delete invoice");
//       }

//       await loadInvoices();
//       resetInvoice();

//       flash("ok", "Invoice deleted successfully.");
//     } catch (error) {
//       flash("err", error.message || "Failed to delete invoice");
//     } finally {
//       setDeleting(false);
//     }
//   };

//   const refund = async () => {
//     if (!savedInvoiceId) {
//       return flash("err", "Save the invoice before processing a refund.");
//     }

//     const amount = Number(refundAmount);

//     if (!amount || amount <= 0) {
//       return flash("err", "Enter a valid refund amount.");
//     }

//     const alreadyRefunded = refunds.reduce(
//       (sum, item) => sum + Number(item.amount || 0),
//       0,
//     );

//     const remaining = t.total - alreadyRefunded;

//     if (amount > remaining) {
//       return flash("err", `Maximum refundable amount is ${inr(remaining)}.`);
//     }

//     try {
//       const response = await fetch(
//         `${API_URL}/api/invoices/${savedInvoiceId}/refund`,
//         {
//           method: "POST",
//           headers: {
//             "Content-Type": "application/json",
//           },
//           body: JSON.stringify({
//             amount,
//             reason: refundReason.trim(),
//           }),
//         },
//       );

//       const data = await response.json();

//       if (!response.ok) {
//         throw new Error(data.message || "Refund failed");
//       }

//       setMeta((current) => ({
//         ...current,
//         status: data.status,
//       }));

//       setRefunds(data.refunds || []);

//       setRefundAmount("");
//       setRefundReason("");

//       await loadInvoices();

//       flash("ok", "Refund processed successfully.");
//     } catch (error) {
//       flash("err", error.message || "Refund failed.");
//     }
//   };

//   const print = () => {
//     const err = valid();

//     if (err) {
//       return flash("err", err);
//     }

//     window.print();
//   };

//   const share = () => {
//     const err = valid();

//     if (err) {
//       return flash("err", err);
//     }

//     let p = client.phone.replace(/\D/g, "");

//     if (p.length === 10) {
//       p = "91" + p;
//     }

//     if (p.length < 10) {
//       return flash("err", "Enter a valid WhatsApp number.");
//     }

//     const dueText =
//       meta.status !== "Paid" ? ` Due date: ${fmtDate(meta.due)}.` : "";

//     const text = `Hello ${client.name}, here is invoice ${meta.number} from ${business.name} for ${inr(t.total)}.${dueText}${pay.upi ? ` Pay via UPI: ${pay.upi}.` : ""} Thank you.`;

//     window.open(
//       `https://wa.me/${p}?text=${encodeURIComponent(text)}`,
//       "_blank",
//       "noopener,noreferrer",
//     );
//   };

//   const shareEmail = () => {
//     const err = valid();

//     if (err) {
//       return flash("err", err);
//     }

//     if (!client.email.trim()) {
//       return flash("err", "Enter the client's email address.");
//     }

//     const subject = `Invoice ${meta.number} - ${business.name}`;

//     const dueLine =
//       meta.status !== "Paid" ? `Due Date: ${fmtDate(meta.due)}\n` : "";

//     const body = `Hello ${client.name},

// Please find the invoice details below:

// Invoice Number: ${meta.number}
// Amount: ${inr(t.total)}
// ${dueLine}
// Thank you,
// ${business.name}`;

//     const gmailUrl =
//       `https://mail.google.com/mail/?view=cm&fs=1` +
//       `&to=${encodeURIComponent(client.email)}` +
//       `&su=${encodeURIComponent(subject)}` +
//       `&body=${encodeURIComponent(body)}`;

//     window.open(gmailUrl, "_blank", "noopener,noreferrer");
//   };

//   const half = gstOn ? t.gst / 2 : 0;

//   const stamp = {
//     Paid: "text-emerald-600 border-emerald-600",
//     Overdue: "text-rose-600 border-rose-600",
//     Refunded: "text-rose-600 border-rose-600",
//     "Partially Refunded": "text-amber-600 border-amber-600",
//   }[meta.status];

//   return (
//     <div className="invoice-page min-w-0 text-slate-900">
//       <div className="sticky top-0 z-20 -mx-4 mb-6 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 print:hidden">
//         <div className="flex flex-wrap items-center justify-between gap-3">
//           <div className="min-w-0">
//             <h1 className="text-lg font-bold tracking-tight">
//               {savedInvoiceId ? "Edit invoice" : "New invoice"}
//             </h1>

//             <p className="text-xs text-slate-500">
//               {meta.number} · Total{" "}
//               <strong className="text-slate-900">{inr(t.total)}</strong>
//             </p>
//           </div>

//           <div className="flex flex-wrap items-center gap-2">
//             <button
//               onClick={() => {
//                 setShowInvoiceList(true);
//                 setInvoiceSearch("");
//                 loadInvoices();
//               }}
//               className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
//             >
//               <Pencil size={16} /> Edit invoice
//             </button>

//             {savedInvoiceId && (
//               <button
//                 onClick={deleteInvoice}
//                 disabled={
//                   deleting || meta.status !== "Unpaid" || refunds.length > 0
//                 }
//                 className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-40"
//               >
//                 <Trash2 size={16} />
//                 {deleting ? "Deleting..." : "Delete"}
//               </button>
//             )}

//             <button
//               onClick={share}
//               className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-3.5 py-2 text-sm font-semibold text-emerald-950 hover:brightness-95"
//             >
//               <MessageCircle size={16} /> WhatsApp
//             </button>

//             <button
//               onClick={shareEmail}
//               className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
//             >
//               <Mail size={16} /> Email
//             </button>

//             <button
//               onClick={print}
//               className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
//             >
//               <Printer size={16} /> Print / PDF
//             </button>

//             <button
//               onClick={save}
//               disabled={saving}
//               className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
//             >
//               <Save size={16} />
//               {saving
//                 ? "Saving..."
//                 : savedInvoiceId
//                   ? "Update invoice"
//                   : "Save invoice"}
//             </button>
//           </div>
//         </div>

//         {msg && (
//           <div
//             className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${
//               msg.type === "ok"
//                 ? "bg-emerald-50 text-emerald-700"
//                 : "bg-rose-50 text-rose-700"
//             }`}
//             role="status"
//           >
//             {msg.type === "ok" ? (
//               <Check size={16} />
//             ) : (
//               <AlertCircle size={16} />
//             )}{" "}
//             {msg.text}
//           </div>
//         )}
//       </div>

//       <div className="grid min-w-0 grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
//         <div className="min-w-0 space-y-5 print:hidden">
//           <Card title="Invoice details">
//             <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
//               <Field label="Invoice number">
//                 <div
//                   className={`${input} bg-slate-50 font-semibold text-slate-700`}
//                 >
//                   {meta.number}
//                 </div>
//               </Field>

//               <Field label="Status">
//                 <select
//                   className={input}
//                   value={meta.status}
//                   disabled={
//                     !!savedInvoiceId &&
//                     ["Paid", "Refunded", "Partially Refunded"].includes(
//                       meta.status,
//                     )
//                   }
//                   onChange={(e) =>
//                     setMeta({
//                       ...meta,
//                       status: e.target.value,
//                     })
//                   }
//                 >
//                   {[
//                     "Unpaid",
//                     "Paid",
//                     "Partially paid",
//                     "Overdue",
//                     "Draft",
//                     "Refunded",
//                     "Partially Refunded",
//                   ].map((s) => (
//                     <option key={s}>{s}</option>
//                   ))}
//                 </select>
//               </Field>

//               {meta.status !== "Paid" && (
//                 <Field label="Due date">
//                   <input
//                     type="date"
//                     min={today()}
//                     className={input}
//                     value={meta.due ? meta.due.slice(0, 10) : ""}
//                     onChange={(e) =>
//                       setMeta({
//                         ...meta,
//                         due: e.target.value,
//                       })
//                     }
//                   />

//                   <div className="mt-2 flex gap-1.5">
//                     {[7, 15, 30].map((d) => (
//                       <button
//                         key={d}
//                         type="button"
//                         onClick={() =>
//                           setMeta({
//                             ...meta,
//                             due: addDays(today(), d),
//                           })
//                         }
//                         className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
//                       >
//                         Net {d}
//                       </button>
//                     ))}
//                   </div>
//                 </Field>
//               )}
//             </div>
//           </Card>

//           <Card
//             title="Client"
//             hint="Select a registered client or enter details manually"
//           >
//             <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
//               <Field label="Select registered client">
//                 <select
//                   className={input}
//                   value={client.clientId}
//                   onChange={(e) => {
//                     const selected = clients.find(
//                       (c) => c._id === e.target.value,
//                     );

//                     if (selected) {
//                       setClient({
//                         clientId: selected._id,
//                         name: selected.name || "",
//                         company: selected.company || "",
//                         email: selected.email || "",
//                         phone: selected.phone || "",
//                         address: selected.address || "",
//                         gstin: selected.gstin || "",
//                       });
//                     } else {
//                       setClient({
//                         clientId: "",
//                         name: "",
//                         company: "",
//                         email: "",
//                         phone: "",
//                         address: "",
//                         gstin: "",
//                       });
//                     }
//                   }}
//                 >
//                   <option value="">Select a client</option>

//                   {clients.map((c) => (
//                     <option key={c._id} value={c._id}>
//                       {c.name} {c.company ? `- ${c.company}` : ""}
//                     </option>
//                   ))}
//                 </select>
//               </Field>

//               <Field label="Client name *">
//                 <input
//                   className={input}
//                   value={client.name}
//                   onChange={(e) =>
//                     setClient({
//                       ...client,
//                       name: e.target.value,
//                     })
//                   }
//                   placeholder="Full name"
//                 />
//               </Field>

//               <Field label="Company">
//                 <input
//                   className={input}
//                   value={client.company}
//                   onChange={(e) =>
//                     setClient({
//                       ...client,
//                       company: e.target.value,
//                     })
//                   }
//                 />
//               </Field>

//               <Field label="WhatsApp / phone">
//                 <input
//                   className={input}
//                   value={client.phone}
//                   onChange={(e) =>
//                     setClient({
//                       ...client,
//                       phone: e.target.value,
//                     })
//                   }
//                   placeholder="98765 43210"
//                 />
//               </Field>

//               <Field label="Email">
//                 <input
//                   type="email"
//                   className={input}
//                   value={client.email}
//                   onChange={(e) =>
//                     setClient({
//                       ...client,
//                       email: e.target.value,
//                     })
//                   }
//                 />
//               </Field>

//               <Field label="Billing address" className="sm:col-span-2">
//                 <textarea
//                   rows={2}
//                   className={input}
//                   value={client.address}
//                   onChange={(e) =>
//                     setClient({
//                       ...client,
//                       address: e.target.value,
//                     })
//                   }
//                 />
//               </Field>

//               <Field label="Client GSTIN (optional)" className="sm:col-span-2">
//                 <input
//                   className={input}
//                   value={client.gstin}
//                   onChange={(e) =>
//                     setClient({
//                       ...client,
//                       gstin: e.target.value.toUpperCase(),
//                     })
//                   }
//                 />
//               </Field>
//             </div>
//           </Card>

//           <Card title="Items and services">
//             <div className="space-y-3">
//               {items.map((i, idx) => (
//                 <div
//                   key={i.id}
//                   className="rounded-xl border border-slate-200 bg-slate-50/60 p-3"
//                 >
//                   <div className="grid grid-cols-2 gap-3 sm:grid-cols-6">
//                     <Field
//                       label={`Item ${idx + 1}`}
//                       className="col-span-2 sm:col-span-4"
//                     >
//                       <input
//                         className={input}
//                         value={i.description}
//                         onChange={(e) =>
//                           setItem(i.id, "description", e.target.value)
//                         }
//                         placeholder="Service description"
//                       />
//                     </Field>

//                     <Field label="Qty">
//                       <input
//                         type="number"
//                         min="0"
//                         className={input}
//                         value={i.qty}
//                         onChange={(e) => setItem(i.id, "qty", e.target.value)}
//                       />
//                     </Field>

//                     <Field label="Rate (₹)" className="sm:col-span-2">
//                       <input
//                         type="number"
//                         min="0"
//                         className={input}
//                         value={i.price}
//                         onChange={(e) => setItem(i.id, "price", e.target.value)}
//                       />
//                     </Field>

//                     <Field label="GST %">
//                       <select
//                         className={input}
//                         value={i.gst}
//                         disabled={!gstOn}
//                         onChange={(e) =>
//                           setItem(i.id, "gst", Number(e.target.value))
//                         }
//                       >
//                         {[0, 5, 12, 18, 28].map((g) => (
//                           <option key={g} value={g}>
//                             {g}%
//                           </option>
//                         ))}
//                       </select>
//                     </Field>

//                     <div className="col-span-2 flex items-end justify-between sm:col-span-1 sm:justify-end sm:gap-2">
//                       <span className="pb-2.5 text-sm font-semibold sm:hidden">
//                         {inr(num(i.qty) * num(i.price))}
//                       </span>

//                       <button
//                         onClick={() =>
//                           setItems((c) => c.filter((x) => x.id !== i.id))
//                         }
//                         disabled={items.length === 1}
//                         aria-label="Remove item"
//                         className="rounded-lg p-2.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30"
//                       >
//                         <Trash2 size={16} />
//                       </button>
//                     </div>
//                   </div>
//                 </div>
//               ))}
//             </div>

//             <button
//               onClick={() =>
//                 setItems((c) => [
//                   ...c,
//                   {
//                     id: Date.now(),
//                     description: "",
//                     qty: 1,
//                     price: 0,
//                     gst: 18,
//                   },
//                 ])
//               }
//               className="mt-4 inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-100"
//             >
//               <Plus size={16} /> Add item
//             </button>
//           </Card>

//           <Card title="Tax and discount">
//             <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
//               <Field label="Discount">
//                 <div className="flex gap-2">
//                   <input
//                     type="number"
//                     min="0"
//                     className={input}
//                     value={discount}
//                     onChange={(e) => setDiscount(e.target.value)}
//                   />

//                   <div className="flex w-28 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-600">
//                     % off
//                   </div>
//                 </div>
//               </Field>

//               <Field label="Supply type">
//                 <select
//                   className={input}
//                   value={supply}
//                   disabled={!gstOn}
//                   onChange={(e) => setSupply(e.target.value)}
//                 >
//                   <option value="intra">Same state (CGST + SGST)</option>
//                   <option value="inter">Other state (IGST)</option>
//                 </select>
//               </Field>

//               <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 p-3 sm:col-span-2">
//                 <input
//                   type="checkbox"
//                   checked={gstOn}
//                   onChange={(e) => setGstOn(e.target.checked)}
//                   className="h-4 w-4 accent-blue-600"
//                 />

//                 <span className="text-sm font-medium">
//                   Charge GST on this invoice
//                 </span>
//               </label>
//             </div>
//           </Card>
//         </div>

//         <Card title="Refund">
//           <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
//             <Field label="Refund amount (₹)">
//               <input
//                 type="number"
//                 min="0"
//                 className={input}
//                 value={refundAmount}
//                 onChange={(e) => setRefundAmount(e.target.value)}
//                 placeholder="Enter refund amount"
//               />
//             </Field>

//             <Field label="Reason">
//               <input
//                 className={input}
//                 value={refundReason}
//                 onChange={(e) => setRefundReason(e.target.value)}
//                 placeholder="Refund reason"
//               />
//             </Field>

//             <div className="sm:col-span-2">
//               <button
//                 type="button"
//                 onClick={refund}
//                 className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-100"
//               >
//                 Process refund
//               </button>
//             </div>
//           </div>

//           {refunds.length > 0 && (
//             <div className="mt-5 overflow-x-auto">
//               <table className="w-full text-left text-sm">
//                 <thead>
//                   <tr className="border-b border-slate-200 text-xs text-slate-500">
//                     <th className="py-2 pr-3">Date</th>
//                     <th className="py-2 pr-3">Amount</th>
//                     <th className="py-2">Reason</th>
//                   </tr>
//                 </thead>

//                 <tbody>
//                   {refunds.map((item) => (
//                     <tr key={item._id} className="border-b border-slate-100">
//                       <td className="py-2 pr-3">{fmtDate(item.date)}</td>

//                       <td className="py-2 pr-3 font-medium">
//                         {inr(item.amount)}
//                       </td>

//                       <td className="py-2">{item.reason || "-"}</td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           )}
//         </Card>

//         <div className="min-w-0 space-y-5 xl:sticky xl:top-24 print:static">
//           <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm print:hidden">
//             <h3 className="text-[15px] font-semibold text-slate-900">
//               Summary
//             </h3>

//             <div className="mt-4 space-y-2 text-sm">
//               <Row l="Subtotal" v={inr(t.sub)} />

//               {t.disc > 0 && <Row l="Discount" v={`- ${inr(t.disc)}`} />}

//               {gstOn &&
//                 (supply === "intra" ? (
//                   <>
//                     <Row l="CGST" v={inr(half)} />
//                     <Row l="SGST" v={inr(half)} />
//                   </>
//                 ) : (
//                   <Row l="IGST" v={inr(t.gst)} />
//                 ))}

//               {Math.abs(t.round) > 0.004 && (
//                 <Row l="Round off" v={inr(t.round)} />
//               )}
//             </div>

//             <div className="mt-4 rounded-xl bg-[#002F5F] p-4 text-white">
//               <p className="text-xs text-sky-200">Total payable</p>

//               <p className="mt-1 break-words text-2xl font-bold">
//                 {inr(t.total)}
//               </p>

//               <p className="mt-1 text-xs text-sky-200">{inWords(t.total)}</p>
//             </div>
//           </section>

//           <div className="hidden print:block">
//             <article
//               id="invoice-sheet"
//               className="relative mx-auto w-full max-w-[794px] overflow-hidden rounded-xl bg-white text-[13px] leading-relaxed text-slate-700 shadow-xl ring-1 ring-slate-200 print:rounded-none print:shadow-none print:ring-0"
//             >
//               <div className="h-2 bg-gradient-to-r from-[#002F5F] via-[#055C9C] to-[#68B9E3]" />

//               <div className="p-7 sm:p-10">
//                 <div className="flex flex-wrap items-start justify-between gap-6">
//                   <div className="flex items-start gap-3">
//                     {logoOk ? (
//                       <img
//                         src={LOGO}
//                         alt=""
//                         className="h-14 w-14 object-contain"
//                         onError={() => setLogoOk(false)}
//                       />
//                     ) : (
//                       <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#055C9C] text-xl font-bold text-white">
//                         P
//                       </div>
//                     )}

//                     <div>
//                       <p className="text-lg font-bold text-[#002F5F]">
//                         {business.name || "Your business"}
//                       </p>

//                       <p className="max-w-[260px] whitespace-pre-line text-xs text-slate-500">
//                         {business.address}
//                       </p>

//                       <p className="text-xs text-slate-500">
//                         {[business.email, business.phone]
//                           .filter(Boolean)
//                           .join(" | ")}
//                       </p>

//                       {business.gstin && (
//                         <p className="text-xs font-medium text-slate-600">
//                           GSTIN {business.gstin}
//                         </p>
//                       )}
//                     </div>
//                   </div>

//                   <div className="text-right">
//                     <h2 className="text-2xl font-bold tracking-tight text-[#0F86D6]">
//                       {gstOn ? "Tax invoice" : "Invoice"}
//                     </h2>

//                     <p className="mt-1 font-semibold text-slate-900">
//                       {meta.number}
//                     </p>

//                     {meta.status !== "Paid" && (
//                       <p className="text-xs text-slate-500">
//                         Due {fmtDate(meta.due)}
//                       </p>
//                     )}
//                   </div>
//                 </div>

//                 {stamp && (
//                   <div
//                     className={`absolute right-10 top-36 -rotate-12 rounded-md border-2 px-3 py-1 text-lg font-bold opacity-70 ${stamp}`}
//                   >
//                     {meta.status.toUpperCase()}
//                   </div>
//                 )}

//                 <div className="mt-8 rounded-xl bg-slate-50 p-4">
//                   <p className="text-xs font-semibold text-slate-400">
//                     Billed to
//                   </p>

//                   <p className="mt-1 font-semibold text-slate-900">
//                     {client.name || "Client name"}
//                   </p>

//                   {client.company && <p>{client.company}</p>}

//                   <p className="whitespace-pre-line text-xs text-slate-500">
//                     {client.address}
//                   </p>

//                   <p className="text-xs text-slate-500">
//                     {[client.email, client.phone].filter(Boolean).join(" | ")}
//                   </p>

//                   {client.gstin && (
//                     <p className="text-xs font-medium">GSTIN {client.gstin}</p>
//                   )}
//                 </div>

//                 <div className="mt-7 overflow-x-auto">
//                   <table className="w-full min-w-[480px] text-left">
//                     <thead>
//                       <tr className="border-b-2 border-[#002F5F] text-xs text-[#002F5F]">
//                         <th className="py-2 pr-2 font-semibold">Description</th>

//                         <th className="px-2 py-2 text-right font-semibold">
//                           Qty
//                         </th>

//                         <th className="px-2 py-2 text-right font-semibold">
//                           Rate
//                         </th>

//                         {gstOn && (
//                           <th className="px-2 py-2 text-right font-semibold">
//                             GST
//                           </th>
//                         )}

//                         <th className="py-2 pl-2 text-right font-semibold">
//                           Amount
//                         </th>
//                       </tr>
//                     </thead>

//                     <tbody>
//                       {t.lines.map((l) => (
//                         <tr
//                           key={l.id}
//                           className="border-b border-slate-100 align-top"
//                         >
//                           <td className="py-2.5 pr-2">
//                             <span className="font-medium text-slate-900">
//                               {l.description || "Item"}
//                             </span>
//                           </td>

//                           <td className="px-2 py-2.5 text-right">
//                             {num(l.qty)}
//                           </td>

//                           <td className="px-2 py-2.5 text-right">
//                             {inr(num(l.price))}
//                           </td>

//                           {gstOn && (
//                             <td className="px-2 py-2.5 text-right">{l.gst}%</td>
//                           )}

//                           <td className="py-2.5 pl-2 text-right font-medium text-slate-900">
//                             {inr(l.amount)}
//                           </td>
//                         </tr>
//                       ))}
//                     </tbody>
//                   </table>
//                 </div>

//                 <div className="mt-5 flex flex-wrap items-start justify-between gap-6">
//                   <div className="min-w-[200px] max-w-xs flex-1 text-xs">
//                     <p className="font-semibold text-slate-400">
//                       Amount in words
//                     </p>

//                     <p className="mt-1 font-medium text-slate-700">
//                       {inWords(t.total)}
//                     </p>
//                   </div>

//                   <div className="w-full max-w-[280px] space-y-1.5 text-sm">
//                     <Row l="Subtotal" v={inr(t.sub)} />

//                     {t.disc > 0 && <Row l="Discount" v={`- ${inr(t.disc)}`} />}

//                     {gstOn &&
//                       (supply === "intra" ? (
//                         <>
//                           <Row l="CGST" v={inr(half)} />

//                           <Row l="SGST" v={inr(half)} />
//                         </>
//                       ) : (
//                         <Row l="IGST" v={inr(t.gst)} />
//                       ))}

//                     {Math.abs(t.round) > 0.004 && (
//                       <Row l="Round off" v={inr(t.round)} />
//                     )}

//                     <div className="flex items-center justify-between rounded-lg bg-[#002F5F] px-3 py-2.5 text-white">
//                       <span className="text-sm font-medium">Total due</span>

//                       <span className="text-lg font-bold">{inr(t.total)}</span>
//                     </div>
//                   </div>
//                 </div>

//                 {(pay.bank || pay.upi) && (
//                   <div className="mt-7 border-t border-slate-100 pt-4 text-xs">
//                     <p className="font-semibold text-slate-400">
//                       Payment details
//                     </p>

//                     <p className="mt-1 whitespace-pre-line">{pay.bank}</p>

//                     {pay.upi && (
//                       <p className="mt-1 font-medium">UPI: {pay.upi}</p>
//                     )}
//                   </div>
//                 )}

//                 {(notes || terms) && (
//                   <div className="mt-5 grid gap-4 text-xs text-slate-500 sm:grid-cols-2">
//                     {notes && (
//                       <div>
//                         <p className="font-semibold text-slate-400">Notes</p>

//                         <p className="mt-1 whitespace-pre-line">{notes}</p>
//                       </div>
//                     )}

//                     {terms && (
//                       <div>
//                         <p className="font-semibold text-slate-400">Terms</p>

//                         <p className="mt-1 whitespace-pre-line">{terms}</p>
//                       </div>
//                     )}
//                   </div>
//                 )}

//                 <p className="mt-8 text-center text-[11px] text-slate-400">
//                   This is a computer-generated invoice.
//                 </p>
//               </div>
//             </article>
//           </div>
//         </div>
//       </div>

//       {showInvoiceList && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm print:hidden">
//           <div className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl">
//             <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
//               <div>
//                 <h2 className="text-base font-bold text-slate-900">
//                   Select invoice to edit
//                 </h2>

//                 <p className="mt-0.5 text-xs text-slate-500">
//                   Select an unpaid invoice to load it into the editor.
//                 </p>
//               </div>

//               <button
//                 onClick={() => {
//                   setShowInvoiceList(false);
//                   setInvoiceSearch("");
//                 }}
//                 className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
//                 aria-label="Close"
//               >
//                 <X size={18} />
//               </button>
//             </div>

//             <div className="border-b border-slate-100 p-4">
//               <div className="relative">
//                 <Search
//                   size={16}
//                   className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
//                 />

//                 <input
//                   className={`${input} pl-9`}
//                   placeholder="Search invoice number or client..."
//                   value={invoiceSearch}
//                   onChange={(e) => setInvoiceSearch(e.target.value)}
//                 />
//               </div>
//             </div>

//             <div className="max-h-[60vh] overflow-y-auto p-4">
//               {loadingInvoices ? (
//                 <div className="py-10 text-center text-sm text-slate-500">
//                   Loading invoices...
//                 </div>
//               ) : filteredInvoices.length === 0 ? (
//                 <div className="py-10 text-center text-sm text-slate-500">
//                   No invoices found.
//                 </div>
//               ) : (
//                 <div className="space-y-2">
//                   {filteredInvoices.map((invoice) => {
//                     const canEdit =
//                       invoice.status === "Unpaid" &&
//                       Number(invoice.refundedAmount || 0) === 0 &&
//                       (!invoice.refunds || invoice.refunds.length === 0);

//                     return (
//                       <div
//                         key={invoice._id}
//                         className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4 hover:bg-slate-50"
//                       >
//                         <div className="min-w-0">
//                           <p className="font-semibold text-slate-900">
//                             {invoice.number}
//                           </p>

//                           <p className="mt-0.5 text-sm text-slate-600">
//                             {invoice.client?.name || "Unknown client"}
//                           </p>

//                           <p className="mt-1 text-xs text-slate-400">
//                             {fmtDate(invoice.issue)} · {inr(invoice.total)}
//                           </p>
//                         </div>

//                         <div className="flex items-center gap-2">
//                           <span
//                             className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
//                               invoice.status === "Paid"
//                                 ? "bg-emerald-50 text-emerald-700"
//                                 : invoice.status === "Refunded"
//                                   ? "bg-rose-50 text-rose-700"
//                                   : invoice.status === "Partially Refunded"
//                                     ? "bg-amber-50 text-amber-700"
//                                     : "bg-slate-100 text-slate-600"
//                             }`}
//                           >
//                             {invoice.status || "Unpaid"}
//                           </span>

//                           <button
//                             disabled={!canEdit}
//                             onClick={() => loadInvoiceForEdit(invoice._id)}
//                             className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-40"
//                           >
//                             <Pencil size={14} />
//                             Edit
//                           </button>
//                         </div>
//                       </div>
//                     );
//                   })}
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>
//       )}

//       <style>{`
//         @media print {
//           @page { size: A4; margin: 10mm; }
//           body {
//             background: #fff !important;
//             -webkit-print-color-adjust: exact;
//             print-color-adjust: exact;
//           }
//           body * { visibility: hidden; }
//           #invoice-sheet,
//           #invoice-sheet * {
//             visibility: visible;
//           }
//           #invoice-sheet {
//             position: absolute;
//             left: 0;
//             top: 0;
//             width: 100%;
//             max-width: none;
//           }
//         }
//       `}</style>
//     </div>
//   );
// }

// const Row = ({ l, v }) => (
//   <div className="flex justify-between gap-3">
//     <span className="text-slate-500">{l}</span>
//     <span className="font-medium text-slate-900">{v}</span>
//   </div>
// );

// import { useEffect, useMemo, useState } from "react";
// import { API_URL } from "../api";
// import {
//   Plus,
//   Trash2,
//   Printer,
//   Save,
//   MessageCircle,
//   Mail,
//   Check,
//   AlertCircle,
//   Pencil,
//   X,
//   Search,
//   CreditCard,
//   CheckCircle2,
//   Clock3,
//   History,
//   Wallet,
// } from "lucide-react";

// const LOGO = "/pegal-logo.png";

// const BUSINESS = {
//   name: "Pegal Agency",
//   address: "Your business address",
//   email: "hello@pegal.in",
//   phone: "+91 98765 43210",
//   gstin: "",
// };

// const PAY = {
//   bank: "Account name: Pegal Agency\nAccount number: 0000000000\nIFSC: ABCD0000000",
//   upi: "pegal@upi",
// };

// const NOTES = "Thank you for choosing Pegal Agency.";
// const TERMS =
//   "Payment is due by the due date. Late payments may attract a service charge.";

// const inr = (v) =>
//   new Intl.NumberFormat("en-IN", {
//     style: "currency",
//     currency: "INR",
//     maximumFractionDigits: 2,
//   }).format(v || 0);

// const num = (v) => Math.max(0, Number(v) || 0);

// const today = () => new Date().toLocaleDateString("en-CA");

// const addDays = (d, k) => {
//   const x = new Date(d);
//   x.setDate(x.getDate() + k);
//   return x.toLocaleDateString("en-CA");
// };

// const fmtDate = (d) =>
//   d
//     ? new Date(d).toLocaleDateString("en-IN", {
//         day: "2-digit",
//         month: "short",
//         year: "numeric",
//       })
//     : "";

// const ones = [
//   "",
//   "One",
//   "Two",
//   "Three",
//   "Four",
//   "Five",
//   "Six",
//   "Seven",
//   "Eight",
//   "Nine",
//   "Ten",
//   "Eleven",
//   "Twelve",
//   "Thirteen",
//   "Fourteen",
//   "Fifteen",
//   "Sixteen",
//   "Seventeen",
//   "Eighteen",
//   "Nineteen",
// ];

// const tens = [
//   "",
//   "",
//   "Twenty",
//   "Thirty",
//   "Forty",
//   "Fifty",
//   "Sixty",
//   "Seventy",
//   "Eighty",
//   "Ninety",
// ];

// const two = (n) =>
//   n < 20
//     ? ones[n]
//     : tens[Math.floor(n / 10)] + (n % 10 ? " " + ones[n % 10] : "");

// const three = (n) =>
//   (n > 99
//     ? ones[Math.floor(n / 100)] + " Hundred" + (n % 100 ? " " : "")
//     : "") + (n % 100 ? two(n % 100) : "");

// function inWords(value) {
//   let n = Math.round(value);

//   if (!n) return "Zero Rupees Only";

//   const out = [];

//   for (const [v, l] of [
//     [10000000, "Crore"],
//     [100000, "Lakh"],
//     [1000, "Thousand"],
//   ]) {
//     if (n >= v) {
//       out.push(three(Math.floor(n / v)) + " " + l);
//       n %= v;
//     }
//   }

//   if (n) out.push(three(n));

//   return out.join(" ") + " Rupees Only";
// }

// const input =
//   "w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100";

// const Field = ({ label, children, className = "" }) => (
//   <label className={`block min-w-0 ${className}`}>
//     <span className="mb-1.5 block text-xs font-semibold text-slate-600">
//       {label}
//     </span>
//     {children}
//   </label>
// );

// const Card = ({ title, hint, children }) => (
//   <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
//     <div className="mb-5">
//       <h3 className="text-[15px] font-semibold text-slate-900">{title}</h3>
//       {hint && <p className="mt-0.5 text-xs text-slate-400">{hint}</p>}
//     </div>
//     {children}
//   </section>
// );

// export default function Invoice({ onSave }) {
//   const [meta, setMeta] = useState(() => ({
//     number: "",
//     issue: today(),
//     due: addDays(today(), 7),
//     status: "Unpaid",
//   }));

//   const business = BUSINESS;
//   const pay = PAY;
//   const notes = NOTES;
//   const terms = TERMS;

//   const [client, setClient] = useState({
//     clientId: "",
//     name: "",
//     company: "",
//     email: "",
//     phone: "",
//     address: "",
//     gstin: "",
//   });

//   const [items, setItems] = useState([
//     {
//       id: 1,
//       description: "Website design and development",
//       hsn: "9983",
//       qty: 1,
//       price: 15000,
//       gst: 18,
//     },
//   ]);

//   const [discount, setDiscount] = useState(0);
//   const [discountType, setDiscountType] = useState("percent");
//   const [gstOn, setGstOn] = useState(true);
//   const [supply, setSupply] = useState("intra");
//   const [msg, setMsg] = useState(null);
//   const [savedInvoiceId, setSavedInvoiceId] = useState(null);
//   const [refundAmount, setRefundAmount] = useState("");
//   const [refundReason, setRefundReason] = useState("");
//   const [refunds, setRefunds] = useState([]);
//   const [payments, setPayments] = useState([]);
//   const [showPaymentForm, setShowPaymentForm] = useState(false);
//   const [paymentAmount, setPaymentAmount] = useState("");
//   const [paymentDate, setPaymentDate] = useState(today());
//   const [paymentMode, setPaymentMode] = useState("UPI");
//   const [paymentReference, setPaymentReference] = useState("");
//   const [recordingPayment, setRecordingPayment] = useState(false);
//   const [logoOk, setLogoOk] = useState(true);

//   const [clients, setClients] = useState([]);
//   const [invoices, setInvoices] = useState([]);
//   const [showInvoiceList, setShowInvoiceList] = useState(false);
//   const [invoiceSearch, setInvoiceSearch] = useState("");
//   const [loadingInvoices, setLoadingInvoices] = useState(false);
//   const [saving, setSaving] = useState(false);
//   const [deleting, setDeleting] = useState(false);

//   useEffect(() => {
//     const loadClients = async () => {
//       try {
//         const response = await fetch(`${API_URL}/api/clients`);

//         if (!response.ok) {
//           throw new Error("Failed to load registered clients");
//         }

//         const data = await response.json();
//         setClients(Array.isArray(data) ? data : []);
//       } catch (error) {
//         flash("err", error.message || "Failed to load clients");
//       }
//     };

//     loadClients();
//   }, []);

//   const loadInvoices = async () => {
//     try {
//       setLoadingInvoices(true);

//       const response = await fetch(`${API_URL}/api/invoices`);

//       if (!response.ok) {
//         throw new Error("Failed to load invoices");
//       }

//       const data = await response.json();
//       setInvoices(Array.isArray(data) ? data : []);
//     } catch (error) {
//       flash("err", error.message || "Failed to load invoices");
//     } finally {
//       setLoadingInvoices(false);
//     }
//   };

//   useEffect(() => {
//     loadInvoices();
//   }, []);
//   useEffect(() => {
//     const loadNextInvoiceNumber = async () => {
//       const number = await generateInvoiceNumber();

//       setMeta((prev) => ({
//         ...prev,
//         number,
//       }));
//     };

//     loadNextInvoiceNumber();
//   }, []);

//   const t = useMemo(() => {
//     const lines = items.map((i) => ({
//       ...i,
//       amount: num(i.qty) * num(i.price),
//     }));

//     const sub = lines.reduce((s, l) => s + l.amount, 0);

//     const disc = Math.min(sub, (sub * Math.min(100, num(discount))) / 100);

//     const factor = sub ? (sub - disc) / sub : 0;
//     const taxable = sub - disc;

//     const gst = gstOn
//       ? lines.reduce((s, l) => s + (l.amount * factor * num(l.gst)) / 100, 0)
//       : 0;

//     const raw = taxable + gst;
//     const total = Math.round(raw);

//     return {
//       lines,
//       sub,
//       disc,
//       taxable,
//       gst,
//       round: total - raw,
//       total,
//     };
//   }, [items, discount, discountType, gstOn]);

//   const filteredInvoices = useMemo(() => {
//     const q = invoiceSearch.trim().toLowerCase();

//     if (!q) return invoices;

//     return invoices.filter((invoice) => {
//       return (
//         String(invoice.number || "")
//           .toLowerCase()
//           .includes(q) ||
//         String(invoice.client?.name || "")
//           .toLowerCase()
//           .includes(q) ||
//         String(invoice.client?.company || "")
//           .toLowerCase()
//           .includes(q)
//       );
//     });
//   }, [invoices, invoiceSearch]);

//   const setItem = (id, k, v) =>
//     setItems((c) => c.map((i) => (i.id === id ? { ...i, [k]: v } : i)));

//   const valid = () => {
//     if (!client.name.trim()) return "Enter the client name.";

//     if (!items.some((i) => i.description.trim() && num(i.price) > 0)) {
//       return "Add at least one item with a price.";
//     }

//     if (meta.status !== "Paid" && meta.due < today()) {
//       return "The due date cannot be before today.";
//     }

//     return null;
//   };

//   const flash = (type, text) => {
//     setMsg({ type, text });

//     setTimeout(() => setMsg(null), 3500);
//   };

//   const resetInvoice = async () => {
//     const nextInvoiceNumber = await generateInvoiceNumber();

//     setMeta({
//       number: nextInvoiceNumber,
//       issue: today(),
//       due: addDays(today(), 7),
//       status: "Unpaid",
//     });

//     setClient({
//       clientId: "",
//       name: "",
//       company: "",
//       email: "",
//       phone: "",
//       address: "",
//       gstin: "",
//     });

//     setItems([
//       {
//         id: Date.now(),
//         description: "",
//         qty: 1,
//         price: 0,
//         gst: 18,
//       },
//     ]);

//     setDiscount(0);
//     setDiscountType("percent");
//     setGstOn(true);
//     setSupply("intra");
//     setSavedInvoiceId(null);
//     setRefundAmount("");
//     setRefundReason("");
//     setRefunds([]);
//     setPayments([]);
//     setShowPaymentForm(false);
//   };

//   const loadInvoiceForEdit = async (id) => {
//     try {
//       const response = await fetch(`${API_URL}/api/invoices/${id}`);

//       const data = await response.json();

//       if (!response.ok) {
//         throw new Error(data.message || "Failed to load invoice");
//       }

//       if (
//         data.status === "Paid" ||
//         data.status === "Refunded" ||
//         data.status === "Partially Refunded"
//       ) {
//         return flash("err", "Paid or refunded invoices cannot be edited.");
//       }

//       setSavedInvoiceId(data._id);

//       setMeta({
//         number: data.number || "INV-1",
//         issue: data.issue ? String(data.issue).slice(0, 10) : today(),
//         due: data.due ? String(data.due).slice(0, 10) : addDays(today(), 7),
//         status: data.status || "Unpaid",
//       });

//       setClient({
//         clientId: data.client?.clientId?._id || data.client?.clientId || "",
//         name: data.client?.name || "",
//         company: data.client?.company || "",
//         email: data.client?.email || "",
//         phone: data.client?.phone || "",
//         address: data.client?.address || "",
//         gstin: data.client?.gstin || "",
//       });

//       setItems(
//         Array.isArray(data.items) && data.items.length
//           ? data.items.map((item, index) => ({
//               ...item,
//               id: item.id || Date.now() + index,
//               qty: item.qty ?? 1,
//               price: item.price ?? 0,
//               gst: item.gst ?? 18,
//             }))
//           : [
//               {
//                 id: Date.now(),
//                 description: "",
//                 qty: 1,
//                 price: 0,
//                 gst: 18,
//               },
//             ],
//       );

//       setDiscount(data.discount || 0);
//       setDiscountType("percent");
//       setGstOn(data.gstOn !== false);
//       setSupply(data.supply || "intra");
//       setRefunds(data.refunds || []);
//       setPayments(data.payments || []);
//       setShowPaymentForm(false);
//       setRefundAmount("");
//       setRefundReason("");
//       setShowInvoiceList(false);
//       setInvoiceSearch("");

//       flash("ok", `Invoice ${data.number} loaded for editing.`);
//     } catch (error) {
//       flash("err", error.message || "Failed to load invoice");
//     }
//   };

//   const generateInvoiceNumber = async () => {
//     try {
//       const response = await fetch(`${API_URL}/api/invoices`);

//       if (!response.ok) {
//         throw new Error("Failed to fetch invoices");
//       }

//       const data = await response.json();

//       let maxNumber = 0;

//       data.forEach((invoice) => {
//         const match = String(invoice.number || "").match(/^INV-(\d+)$/);

//         if (match) {
//           maxNumber = Math.max(maxNumber, Number(match[1]));
//         }
//       });

//       return `INV-${maxNumber + 1}`;
//     } catch (error) {
//       return `INV-${Date.now().toString().slice(-8)}`;
//     }
//   };

//   const getAvailableInvoiceNumber = async () => {
//     try {
//       const response = await fetch(`${API_URL}/api/invoices`);

//       if (!response.ok) {
//         return `INV-${Date.now().toString().slice(-8)}`;
//       }

//       const data = await response.json();

//       const numbers = new Set(
//         (Array.isArray(data) ? data : []).map((invoice) =>
//           String(invoice.number || ""),
//         ),
//       );

//       if (!numbers.has(meta.number)) {
//         return meta.number;
//       }

//       return await generateInvoiceNumber();
//     } catch {
//       return meta.number || `INV-${Date.now().toString().slice(-8)}`;
//     }
//   };

//   const save = async () => {
//     const err = valid();

//     if (err) {
//       return flash("err", err);
//     }

//     if (saving) return;

//     if (
//       savedInvoiceId &&
//       (meta.status === "Paid" ||
//         meta.status === "Refunded" ||
//         meta.status === "Partially Refunded")
//     ) {
//       return flash("err", "Paid or refunded invoices cannot be edited.");
//     }

//     try {
//       setSaving(true);

//       let invoiceNumber = meta.number;

//       if (!savedInvoiceId) {
//         invoiceNumber = await getAvailableInvoiceNumber();

//         if (!invoiceNumber) {
//           invoiceNumber = `INV-${Date.now().toString().slice(-8)}`;
//         }

//         setMeta((prev) => ({
//           ...prev,
//           number: invoiceNumber,
//         }));
//       }

//       let savedStatus = meta.status;

//       if (savedInvoiceId && payments.length > 0) {
//         const paidSoFar = payments.reduce(
//           (s, p) => s + Number(p.amount || 0),
//           0,
//         );
//         savedStatus = paidSoFar >= t.total ? "Paid" : "Partially paid";
//       }

//       const invoice = {
//         ...meta,
//         status: savedStatus,
//         number: invoiceNumber,
//         client,
//         items: t.lines,
//         discount: t.disc,
//         gstOn,
//         supply,
//         subtotal: t.sub,
//         gst: t.gst,
//         total: t.total,
//       };

//       let response;

//       if (savedInvoiceId) {
//         response = await fetch(`${API_URL}/api/invoices/${savedInvoiceId}`, {
//           method: "PUT",
//           headers: {
//             "Content-Type": "application/json",
//           },
//           body: JSON.stringify(invoice),
//         });
//       } else {
//         invoice.refundedAmount = 0;
//         invoice.refunds = [];

//         response = await fetch(`${API_URL}/api/invoices`, {
//           method: "POST",
//           headers: {
//             "Content-Type": "application/json",
//           },
//           body: JSON.stringify(invoice),
//         });
//       }

//       let data = await response.json();

//       if (!response.ok) {
//         if (
//           !savedInvoiceId &&
//           response.status === 500 &&
//           String(data.message || "")
//             .toLowerCase()
//             .includes("duplicate")
//         ) {
//           const retryNumber = `INV-${Date.now().toString().slice(-8)}`;

//           const retryInvoice = {
//             ...invoice,
//             number: retryNumber,
//             refundedAmount: 0,
//             refunds: [],
//           };

//           const retryResponse = await fetch(`${API_URL}/api/invoices`, {
//             method: "POST",
//             headers: {
//               "Content-Type": "application/json",
//             },
//             body: JSON.stringify(retryInvoice),
//           });

//           const retryData = await retryResponse.json();

//           if (!retryResponse.ok) {
//             throw new Error(retryData.message || "Failed to save invoice");
//           }

//           data = retryData;
//         } else {
//           throw new Error(data.message || "Failed to save invoice");
//         }
//       }

//       onSave?.(data);

//       await loadInvoices();

//       if (savedInvoiceId) {
//         setSavedInvoiceId(data._id);
//         setRefunds(data.refunds || []);
//         setPayments(data.payments || []);

//         setMeta((prev) => ({
//           ...prev,
//           number: data.number || invoiceNumber,
//           status: data.status || prev.status,
//         }));

//         flash("ok", `Invoice ${data.number || invoiceNumber} updated.`);
//       } else {
//         await resetInvoice();

//         flash(
//           "ok",
//           `Invoice ${data.number || invoiceNumber} saved. New invoice form is ready.`,
//         );
//       }
//     } catch (error) {
//       flash("err", error.message || "Failed to save invoice");
//     } finally {
//       setSaving(false);
//     }
//   };

//   const deleteInvoice = async () => {
//     if (!savedInvoiceId) {
//       return flash("err", "Save the invoice before deleting it.");
//     }

//     if (meta.status !== "Unpaid" || refunds.length > 0) {
//       return flash(
//         "err",
//         "Only unpaid invoices without refunds can be deleted.",
//       );
//     }

//     const confirmed = window.confirm(
//       `Are you sure you want to delete invoice ${meta.number}?`,
//     );

//     if (!confirmed) return;

//     try {
//       setDeleting(true);

//       const response = await fetch(
//         `${API_URL}/api/invoices/${savedInvoiceId}`,
//         {
//           method: "DELETE",
//         },
//       );

//       const data = await response.json();

//       if (!response.ok) {
//         throw new Error(data.message || "Failed to delete invoice");
//       }

//       await loadInvoices();
//       resetInvoice();

//       flash("ok", "Invoice deleted successfully.");
//     } catch (error) {
//       flash("err", error.message || "Failed to delete invoice");
//     } finally {
//       setDeleting(false);
//     }
//   };

//   const refund = async () => {
//     if (!savedInvoiceId) {
//       return flash("err", "Save the invoice before processing a refund.");
//     }

//     const amount = Number(refundAmount);

//     if (!amount || amount <= 0) {
//       return flash("err", "Enter a valid refund amount.");
//     }

//     const alreadyRefunded = refunds.reduce(
//       (sum, item) => sum + Number(item.amount || 0),
//       0,
//     );

//     const remaining = t.total - alreadyRefunded;

//     if (amount > remaining) {
//       return flash("err", `Maximum refundable amount is ${inr(remaining)}.`);
//     }

//     try {
//       const response = await fetch(
//         `${API_URL}/api/invoices/${savedInvoiceId}/refund`,
//         {
//           method: "POST",
//           headers: {
//             "Content-Type": "application/json",
//           },
//           body: JSON.stringify({
//             amount,
//             reason: refundReason.trim(),
//           }),
//         },
//       );

//       const data = await response.json();

//       if (!response.ok) {
//         throw new Error(data.message || "Refund failed");
//       }

//       setMeta((current) => ({
//         ...current,
//         status: data.status,
//       }));

//       setRefunds(data.refunds || []);

//       setRefundAmount("");
//       setRefundReason("");

//       await loadInvoices();

//       flash("ok", "Refund processed successfully.");
//     } catch (error) {
//       flash("err", error.message || "Refund failed.");
//     }
//   };

//   const print = () => {
//     const err = valid();

//     if (err) {
//       return flash("err", err);
//     }

//     window.print();
//   };

//   const share = () => {
//     const err = valid();

//     if (err) {
//       return flash("err", err);
//     }

//     let p = client.phone.replace(/\D/g, "");

//     if (p.length === 10) {
//       p = "91" + p;
//     }

//     if (p.length < 10) {
//       return flash("err", "Enter a valid WhatsApp number.");
//     }

//     const dueText =
//       meta.status !== "Paid" ? ` Due date: ${fmtDate(meta.due)}.` : "";

//     const text = `Hello ${client.name}, here is invoice ${meta.number} from ${business.name} for ${inr(t.total)}.${dueText}${pay.upi ? ` Pay via UPI: ${pay.upi}.` : ""} Thank you.`;

//     window.open(
//       `https://wa.me/${p}?text=${encodeURIComponent(text)}`,
//       "_blank",
//       "noopener,noreferrer",
//     );
//   };

//   const shareEmail = () => {
//     const err = valid();

//     if (err) {
//       return flash("err", err);
//     }

//     if (!client.email.trim()) {
//       return flash("err", "Enter the client's email address.");
//     }

//     const subject = `Invoice ${meta.number} - ${business.name}`;

//     const dueLine =
//       meta.status !== "Paid" ? `Due Date: ${fmtDate(meta.due)}\n` : "";

//     const body = `Hello ${client.name},

// Please find the invoice details below:

// Invoice Number: ${meta.number}
// Amount: ${inr(t.total)}
// ${dueLine}
// Thank you,
// ${business.name}`;

//     const gmailUrl =
//       `https://mail.google.com/mail/?view=cm&fs=1` +
//       `&to=${encodeURIComponent(client.email)}` +
//       `&su=${encodeURIComponent(subject)}` +
//       `&body=${encodeURIComponent(body)}`;

//     window.open(gmailUrl, "_blank", "noopener,noreferrer");
//   };

//   const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
//   const paidAmount = round2(
//     payments.reduce((s, p) => s + Number(p.amount || 0), 0),
//   );
//   const dueAmount = Math.max(0, round2(t.total - paidAmount));
//   const paidPercent =
//     t.total > 0 ? Math.min(100, (paidAmount / t.total) * 100) : 0;
//   const duePercent = t.total > 0 ? 100 - paidPercent : 0;
//   const refundedTotal = refunds.reduce((s, r) => s + Number(r.amount || 0), 0);

//   const statusClass =
//     {
//       Unpaid: "bg-amber-50 text-amber-700 border-amber-200",
//       Paid: "bg-emerald-50 text-emerald-700 border-emerald-200",
//       "Partially paid": "bg-orange-50 text-orange-600 border-orange-200",
//       Overdue: "bg-rose-50 text-rose-600 border-rose-200",
//       Draft: "bg-slate-100 text-slate-600 border-slate-200",
//       "Partially Refunded": "bg-amber-50 text-amber-700 border-amber-200",
//       Refunded: "bg-purple-50 text-purple-700 border-purple-200",
//     }[meta.status] || "bg-slate-100 text-slate-600 border-slate-200";

//   useEffect(() => {
//     if (showPaymentForm) {
//       setPaymentAmount(dueAmount ? dueAmount.toFixed(2) : "");
//       setPaymentDate(today());
//     }
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [showPaymentForm]);

//   const openPaymentForm = () => setShowPaymentForm(true);

//   const recordPayment = async () => {
//     if (!savedInvoiceId) {
//       return flash("err", "Save the invoice before recording a payment.");
//     }

//     const amount = Number(paymentAmount);

//     if (!amount || amount <= 0) {
//       return flash("err", "Enter a valid payment amount.");
//     }

//     if (amount > dueAmount + 0.001) {
//       return flash("err", `Maximum payable amount is ${inr(dueAmount)}.`);
//     }

//     try {
//       setRecordingPayment(true);

//       const response = await fetch(
//         `${API_URL}/api/invoices/${savedInvoiceId}/payment`,
//         {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify({
//             amount,
//             date: paymentDate,
//             mode: paymentMode,
//             referenceNo: paymentReference.trim(),
//           }),
//         },
//       );

//       const data = await response.json();

//       if (!response.ok) {
//         throw new Error(data.message || "Failed to record payment");
//       }

//       setPayments(data.payments || []);
//       setMeta((prev) => ({ ...prev, status: data.status || prev.status }));
//       setShowPaymentForm(false);
//       setPaymentReference("");
//       await loadInvoices();
//       flash("ok", "Payment recorded.");
//     } catch (error) {
//       flash("err", error.message || "Failed to record payment");
//     } finally {
//       setRecordingPayment(false);
//     }
//   };

//   const half = gstOn ? t.gst / 2 : 0;

//   const stamp = {
//     Paid: "text-emerald-600 border-emerald-600",
//     Overdue: "text-rose-600 border-rose-600",
//     Refunded: "text-rose-600 border-rose-600",
//     "Partially Refunded": "text-amber-600 border-amber-600",
//   }[meta.status];

//   return (
//     <div className="invoice-page min-w-0 text-slate-900">
//       <div className="sticky top-0 z-20 -mx-4 mb-6 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 print:hidden">
//         <div className="flex flex-wrap items-center justify-between gap-3">
//           <div className="min-w-0">
//             <div className="flex flex-wrap items-center gap-3">
//               <h1 className="text-lg font-bold tracking-tight">
//                 {savedInvoiceId ? "Edit invoice" : "New invoice"}
//               </h1>
//               <span
//                 className={`rounded-full border px-3 py-1 text-xs font-semibold ${statusClass}`}
//               >
//                 {meta.status}
//               </span>
//             </div>

//             <p className="mt-1 text-xs text-slate-500">
//               {meta.number} · Total{" "}
//               <strong className="text-slate-900">{inr(t.total)}</strong>
//               {paidAmount > 0 && (
//                 <>
//                   {" "}
//                   | Paid{" "}
//                   <strong className="text-emerald-600">
//                     {inr(paidAmount)}
//                   </strong>{" "}
//                   ({paidPercent.toFixed(0)}%) | Due{" "}
//                   <strong className="text-rose-600">{inr(dueAmount)}</strong>
//                 </>
//               )}
//             </p>
//           </div>

//           <div className="flex flex-wrap items-center gap-2">
//             <button
//               onClick={() => {
//                 setShowInvoiceList(true);
//                 setInvoiceSearch("");
//                 loadInvoices();
//               }}
//               className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
//             >
//               <Pencil size={16} /> Edit invoice
//             </button>

//             {savedInvoiceId && (
//               <button
//                 onClick={deleteInvoice}
//                 disabled={
//                   deleting || meta.status !== "Unpaid" || refunds.length > 0
//                 }
//                 className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-40"
//               >
//                 <Trash2 size={16} />
//                 {deleting ? "Deleting..." : "Delete"}
//               </button>
//             )}

//             <button
//               onClick={share}
//               className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-3.5 py-2 text-sm font-semibold text-emerald-950 hover:brightness-95"
//             >
//               <MessageCircle size={16} /> WhatsApp
//             </button>

//             <button
//               onClick={shareEmail}
//               className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
//             >
//               <Mail size={16} /> Email
//             </button>

//             <button
//               onClick={print}
//               className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
//             >
//               <Printer size={16} /> Print / PDF
//             </button>

//             <button
//               onClick={save}
//               disabled={saving}
//               className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
//             >
//               <Save size={16} />
//               {saving
//                 ? "Saving..."
//                 : savedInvoiceId
//                   ? "Update invoice"
//                   : "Save invoice"}
//             </button>
//           </div>
//         </div>

//         {msg && (
//           <div
//             className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${
//               msg.type === "ok"
//                 ? "bg-emerald-50 text-emerald-700"
//                 : "bg-rose-50 text-rose-700"
//             }`}
//             role="status"
//           >
//             {msg.type === "ok" ? (
//               <Check size={16} />
//             ) : (
//               <AlertCircle size={16} />
//             )}{" "}
//             {msg.text}
//           </div>
//         )}
//       </div>

//       <div className="grid min-w-0 grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
//         <div className="min-w-0 space-y-5 print:hidden">
//           <Card title="Invoice details">
//             <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
//               <Field label="Invoice number">
//                 <div
//                   className={`${input} bg-slate-50 font-semibold text-slate-700`}
//                 >
//                   {meta.number}
//                 </div>
//               </Field>

//               <Field label="Status">
//                 <select
//                   className={input}
//                   value={meta.status}
//                   disabled={
//                     !!savedInvoiceId &&
//                     ["Paid", "Refunded", "Partially Refunded"].includes(
//                       meta.status,
//                     )
//                   }
//                   onChange={(e) =>
//                     setMeta({
//                       ...meta,
//                       status: e.target.value,
//                     })
//                   }
//                 >
//                   {[
//                     "Unpaid",
//                     "Paid",
//                     "Partially paid",
//                     "Overdue",
//                     "Draft",
//                     "Refunded",
//                     "Partially Refunded",
//                   ].map((s) => (
//                     <option key={s}>{s}</option>
//                   ))}
//                 </select>
//               </Field>

//               {meta.status !== "Paid" && (
//                 <Field label="Due date">
//                   <input
//                     type="date"
//                     min={today()}
//                     className={input}
//                     value={meta.due ? meta.due.slice(0, 10) : ""}
//                     onChange={(e) =>
//                       setMeta({
//                         ...meta,
//                         due: e.target.value,
//                       })
//                     }
//                   />

//                   <div className="mt-2 flex gap-1.5">
//                     {[7, 15, 30].map((d) => (
//                       <button
//                         key={d}
//                         type="button"
//                         onClick={() =>
//                           setMeta({
//                             ...meta,
//                             due: addDays(today(), d),
//                           })
//                         }
//                         className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
//                       >
//                         Net {d}
//                       </button>
//                     ))}
//                   </div>
//                 </Field>
//               )}
//             </div>
//           </Card>

//           <Card
//             title="Client"
//             hint="Select a registered client or enter details manually"
//           >
//             <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
//               <Field label="Select registered client">
//                 <select
//                   className={input}
//                   value={client.clientId}
//                   onChange={(e) => {
//                     const selected = clients.find(
//                       (c) => c._id === e.target.value,
//                     );

//                     if (selected) {
//                       setClient({
//                         clientId: selected._id,
//                         name: selected.name || "",
//                         company: selected.company || "",
//                         email: selected.email || "",
//                         phone: selected.phone || "",
//                         address: selected.address || "",
//                         gstin: selected.gstin || "",
//                       });
//                     } else {
//                       setClient({
//                         clientId: "",
//                         name: "",
//                         company: "",
//                         email: "",
//                         phone: "",
//                         address: "",
//                         gstin: "",
//                       });
//                     }
//                   }}
//                 >
//                   <option value="">Select a client</option>

//                   {clients.map((c) => (
//                     <option key={c._id} value={c._id}>
//                       {c.name} {c.company ? `- ${c.company}` : ""}
//                     </option>
//                   ))}
//                 </select>
//               </Field>

//               <Field label="Client name *">
//                 <input
//                   className={input}
//                   value={client.name}
//                   onChange={(e) =>
//                     setClient({
//                       ...client,
//                       name: e.target.value,
//                     })
//                   }
//                   placeholder="Full name"
//                 />
//               </Field>

//               <Field label="Company">
//                 <input
//                   className={input}
//                   value={client.company}
//                   onChange={(e) =>
//                     setClient({
//                       ...client,
//                       company: e.target.value,
//                     })
//                   }
//                 />
//               </Field>

//               <Field label="WhatsApp / phone">
//                 <input
//                   className={input}
//                   value={client.phone}
//                   onChange={(e) =>
//                     setClient({
//                       ...client,
//                       phone: e.target.value,
//                     })
//                   }
//                   placeholder="98765 43210"
//                 />
//               </Field>

//               <Field label="Email">
//                 <input
//                   type="email"
//                   className={input}
//                   value={client.email}
//                   onChange={(e) =>
//                     setClient({
//                       ...client,
//                       email: e.target.value,
//                     })
//                   }
//                 />
//               </Field>

//               <Field label="Billing address" className="sm:col-span-2">
//                 <textarea
//                   rows={2}
//                   className={input}
//                   value={client.address}
//                   onChange={(e) =>
//                     setClient({
//                       ...client,
//                       address: e.target.value,
//                     })
//                   }
//                 />
//               </Field>

//               <Field label="Client GSTIN (optional)" className="sm:col-span-2">
//                 <input
//                   className={input}
//                   value={client.gstin}
//                   onChange={(e) =>
//                     setClient({
//                       ...client,
//                       gstin: e.target.value.toUpperCase(),
//                     })
//                   }
//                 />
//               </Field>
//             </div>
//           </Card>

//           <Card title="Items and services">
//             <div className="space-y-3">
//               {items.map((i, idx) => (
//                 <div
//                   key={i.id}
//                   className="rounded-xl border border-slate-200 bg-slate-50/60 p-3"
//                 >
//                   <div className="grid grid-cols-2 gap-3 sm:grid-cols-6">
//                     <Field
//                       label={`Item ${idx + 1}`}
//                       className="col-span-2 sm:col-span-4"
//                     >
//                       <input
//                         className={input}
//                         value={i.description}
//                         onChange={(e) =>
//                           setItem(i.id, "description", e.target.value)
//                         }
//                         placeholder="Service description"
//                       />
//                     </Field>

//                     <Field label="Qty">
//                       <input
//                         type="number"
//                         min="0"
//                         className={input}
//                         value={i.qty}
//                         onChange={(e) => setItem(i.id, "qty", e.target.value)}
//                       />
//                     </Field>

//                     <Field label="Rate (₹)" className="sm:col-span-2">
//                       <input
//                         type="number"
//                         min="0"
//                         className={input}
//                         value={i.price}
//                         onChange={(e) => setItem(i.id, "price", e.target.value)}
//                       />
//                     </Field>

//                     <Field label="GST %">
//                       <select
//                         className={input}
//                         value={i.gst}
//                         disabled={!gstOn}
//                         onChange={(e) =>
//                           setItem(i.id, "gst", Number(e.target.value))
//                         }
//                       >
//                         {[0, 5, 12, 18, 28].map((g) => (
//                           <option key={g} value={g}>
//                             {g}%
//                           </option>
//                         ))}
//                       </select>
//                     </Field>

//                     <div className="col-span-2 flex items-end justify-between sm:col-span-1 sm:justify-end sm:gap-2">
//                       <span className="pb-2.5 text-sm font-semibold sm:hidden">
//                         {inr(num(i.qty) * num(i.price))}
//                       </span>

//                       <button
//                         onClick={() =>
//                           setItems((c) => c.filter((x) => x.id !== i.id))
//                         }
//                         disabled={items.length === 1}
//                         aria-label="Remove item"
//                         className="rounded-lg p-2.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30"
//                       >
//                         <Trash2 size={16} />
//                       </button>
//                     </div>
//                   </div>
//                 </div>
//               ))}
//             </div>

//             <button
//               onClick={() =>
//                 setItems((c) => [
//                   ...c,
//                   {
//                     id: Date.now(),
//                     description: "",
//                     qty: 1,
//                     price: 0,
//                     gst: 18,
//                   },
//                 ])
//               }
//               className="mt-4 inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-100"
//             >
//               <Plus size={16} /> Add item
//             </button>
//           </Card>

//           <Card title="Tax and discount">
//             <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
//               <Field label="Discount">
//                 <div className="flex gap-2">
//                   <input
//                     type="number"
//                     min="0"
//                     className={input}
//                     value={discount}
//                     onChange={(e) => setDiscount(e.target.value)}
//                   />

//                   <div className="flex w-28 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-600">
//                     % off
//                   </div>
//                 </div>
//               </Field>

//               <Field label="Supply type">
//                 <select
//                   className={input}
//                   value={supply}
//                   disabled={!gstOn}
//                   onChange={(e) => setSupply(e.target.value)}
//                 >
//                   <option value="intra">Same state (CGST + SGST)</option>
//                   <option value="inter">Other state (IGST)</option>
//                 </select>
//               </Field>

//               <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 p-3 sm:col-span-2">
//                 <input
//                   type="checkbox"
//                   checked={gstOn}
//                   onChange={(e) => setGstOn(e.target.checked)}
//                   className="h-4 w-4 accent-blue-600"
//                 />

//                 <span className="text-sm font-medium">
//                   Charge GST on this invoice
//                 </span>
//               </label>
//             </div>
//           </Card>

//           <Card title="Refund">
//             <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
//               <Field label="Refund amount (₹)">
//                 <input
//                   type="number"
//                   min="0"
//                   className={input}
//                   value={refundAmount}
//                   onChange={(e) => setRefundAmount(e.target.value)}
//                   placeholder="Enter refund amount"
//                 />
//               </Field>

//               <Field label="Reason">
//                 <input
//                   className={input}
//                   value={refundReason}
//                   onChange={(e) => setRefundReason(e.target.value)}
//                   placeholder="Refund reason"
//                 />
//               </Field>

//               <div className="sm:col-span-2">
//                 <button
//                   type="button"
//                   onClick={refund}
//                   className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-100"
//                 >
//                   Process refund
//                 </button>
//               </div>
//             </div>

//             {refunds.length > 0 && (
//               <div className="mt-5 overflow-x-auto">
//                 <table className="w-full text-left text-sm">
//                   <thead>
//                     <tr className="border-b border-slate-200 text-xs text-slate-500">
//                       <th className="py-2 pr-3">Date</th>
//                       <th className="py-2 pr-3">Amount</th>
//                       <th className="py-2">Reason</th>
//                     </tr>
//                   </thead>

//                   <tbody>
//                     {refunds.map((item) => (
//                       <tr key={item._id} className="border-b border-slate-100">
//                         <td className="py-2 pr-3">{fmtDate(item.date)}</td>

//                         <td className="py-2 pr-3 font-medium">
//                           {inr(item.amount)}
//                         </td>

//                         <td className="py-2">{item.reason || "-"}</td>
//                       </tr>
//                     ))}
//                   </tbody>
//                 </table>
//               </div>
//             )}
//           </Card>
//         </div>

//         <div className="min-w-0 space-y-5 xl:sticky xl:top-24 print:static">
//           <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm print:hidden">
//             <div className="flex items-center justify-between gap-3">
//               <h3 className="text-[15px] font-semibold text-slate-900">
//                 Payment summary
//               </h3>
//               <span
//                 className={`rounded-full border px-2.5 py-1 text-[11px] font-bold ${statusClass}`}
//               >
//                 {meta.status}
//               </span>
//             </div>
//             <div className="mt-4 grid grid-cols-3 divide-x divide-slate-100 rounded-xl border border-slate-100 bg-slate-50/60 py-3">
//               <div className="px-3 text-center">
//                 <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-full bg-blue-50 text-blue-600">
//                   <CreditCard size={16} />
//                 </div>
//                 <p className="mt-1.5 text-[11px] font-medium text-slate-500">
//                   Total amount
//                 </p>
//                 <p className="mt-0.5 text-sm font-bold text-slate-900">
//                   {inr(t.total)}
//                 </p>
//               </div>
//               <div className="px-3 text-center">
//                 <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
//                   <CheckCircle2 size={16} />
//                 </div>
//                 <p className="mt-1.5 text-[11px] font-medium text-slate-500">
//                   Paid amount
//                 </p>
//                 <p className="mt-0.5 text-sm font-bold text-emerald-600">
//                   {inr(paidAmount)}
//                 </p>
//                 <p className="text-[10px] text-slate-400">
//                   ({paidPercent.toFixed(0)}%)
//                 </p>
//               </div>
//               <div className="px-3 text-center">
//                 <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-full bg-rose-50 text-rose-600">
//                   <Clock3 size={16} />
//                 </div>
//                 <p className="mt-1.5 text-[11px] font-medium text-rose-600">
//                   Due amount
//                 </p>
//                 <p className="mt-0.5 text-sm font-bold text-rose-600">
//                   {inr(dueAmount)}
//                 </p>
//                 <p className="text-[10px] text-slate-400">
//                   ({duePercent.toFixed(0)}%)
//                 </p>
//               </div>
//             </div>
//             <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-200">
//               <div
//                 className="h-full rounded-full bg-emerald-500 transition-all"
//                 style={{ width: `${paidPercent}%` }}
//               />
//             </div>
//             <div className="mt-1.5 flex justify-between text-[11px] font-medium text-slate-500">
//               <span>{paidPercent.toFixed(0)}% Paid</span>
//               <span>{duePercent.toFixed(0)}% Due</span>
//             </div>
//             {refundedTotal > 0 && (
//               <div className="mt-3 rounded-lg bg-orange-50 px-3 py-2 text-xs text-orange-700">
//                 Refunded: <strong>{inr(refundedTotal)}</strong>
//               </div>
//             )}
//           </section>

//           <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm print:hidden">
//             <div className="flex items-center justify-between gap-3">
//               <div>
//                 <div className="flex items-center gap-2">
//                   <History size={17} className="text-blue-600" />
//                   <h3 className="text-[15px] font-semibold text-slate-900">
//                     Payment history
//                   </h3>
//                 </div>
//                 <p className="mt-0.5 text-xs text-slate-400">
//                   Record and track payments received for this invoice.
//                 </p>
//               </div>
//               <button
//                 type="button"
//                 onClick={() => setShowPaymentForm((v) => !v)}
//                 disabled={
//                   !savedInvoiceId ||
//                   dueAmount <= 0 ||
//                   meta.status === "Refunded"
//                 }
//                 className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700 hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-40"
//               >
//                 <Plus size={14} /> Add payment
//               </button>
//             </div>

//             {!savedInvoiceId && (
//               <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500">
//                 Save the invoice first, then open it with "Edit invoice" to
//                 record a payment.
//               </p>
//             )}

//             {showPaymentForm && savedInvoiceId && (
//               <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50/50 p-3">
//                 <div className="mb-3 flex items-center justify-between">
//                   <h4 className="text-sm font-semibold text-blue-900">
//                     Add payment
//                   </h4>
//                   <button
//                     type="button"
//                     onClick={() => setShowPaymentForm(false)}
//                     className="text-slate-500 hover:text-slate-800"
//                     aria-label="Close"
//                   >
//                     <X size={16} />
//                   </button>
//                 </div>
//                 <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
//                   <Field label="Amount (₹) *">
//                     <input
//                       type="number"
//                       min="0"
//                       max={dueAmount}
//                       className={input}
//                       value={paymentAmount}
//                       onChange={(e) => setPaymentAmount(e.target.value)}
//                     />
//                   </Field>
//                   <Field label="Payment date *">
//                     <input
//                       type="date"
//                       className={input}
//                       value={paymentDate}
//                       onChange={(e) => setPaymentDate(e.target.value)}
//                     />
//                   </Field>
//                   <Field label="Payment mode *">
//                     <select
//                       className={input}
//                       value={paymentMode}
//                       onChange={(e) => setPaymentMode(e.target.value)}
//                     >
//                       {["UPI", "Bank transfer", "Card", "Cash", "Cheque"].map(
//                         (mode) => (
//                           <option key={mode}>{mode}</option>
//                         ),
//                       )}
//                     </select>
//                   </Field>
//                   <Field label="Reference no.">
//                     <input
//                       className={input}
//                       value={paymentReference}
//                       onChange={(e) => setPaymentReference(e.target.value)}
//                       placeholder="e.g. TXN1234"
//                     />
//                   </Field>
//                 </div>
//                 <div className="mt-3 flex justify-end gap-2">
//                   <button
//                     type="button"
//                     onClick={() => setShowPaymentForm(false)}
//                     className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
//                   >
//                     Cancel
//                   </button>
//                   <button
//                     type="button"
//                     onClick={recordPayment}
//                     disabled={recordingPayment}
//                     className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-60"
//                   >
//                     {recordingPayment ? "Saving..." : "Save payment"}
//                   </button>
//                 </div>
//               </div>
//             )}

//             {payments.length > 0 ? (
//               <div className="mt-4 overflow-x-auto">
//                 <table className="w-full min-w-[460px] text-left text-xs">
//                   <thead>
//                     <tr className="bg-slate-50 text-slate-600">
//                       <th className="px-2 py-2">#</th>
//                       <th className="px-2 py-2">Date</th>
//                       <th className="px-2 py-2 text-right">Amount (₹)</th>
//                       <th className="px-2 py-2">Mode</th>
//                       <th className="px-2 py-2">Reference</th>
//                       <th className="px-2 py-2">Status</th>
//                     </tr>
//                   </thead>
//                   <tbody className="divide-y divide-slate-100">
//                     {payments.map((payment, index) => (
//                       <tr key={payment._id || index}>
//                         <td className="px-2 py-2.5 text-slate-500">
//                           {index + 1}
//                         </td>
//                         <td className="px-2 py-2.5 text-slate-600">
//                           {fmtDate(payment.date)}
//                         </td>
//                         <td className="px-2 py-2.5 text-right font-semibold text-slate-900">
//                           {inr(payment.amount)}
//                         </td>
//                         <td className="px-2 py-2.5 text-slate-600">
//                           {payment.mode || "UPI"}
//                         </td>
//                         <td className="px-2 py-2.5 text-slate-500">
//                           {payment.referenceNo || "-"}
//                         </td>
//                         <td className="px-2 py-2.5">
//                           <span className="rounded-md bg-emerald-100 px-2 py-1 font-semibold text-emerald-700">
//                             Paid
//                           </span>
//                         </td>
//                       </tr>
//                     ))}
//                   </tbody>
//                 </table>
//               </div>
//             ) : (
//               <div className="mt-4 rounded-xl border border-dashed border-slate-200 px-4 py-7 text-center">
//                 <CreditCard size={20} className="mx-auto text-slate-300" />
//                 <p className="mt-2 text-sm font-semibold text-slate-700">
//                   No payments recorded
//                 </p>
//                 <p className="mt-1 text-xs text-slate-400">
//                   Payments will appear here after you record them.
//                 </p>
//               </div>
//             )}

//             <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-blue-50 p-4">
//               <div>
//                 <p className="text-xs text-slate-600">Remaining amount</p>
//                 <p className="text-lg font-bold text-slate-900">
//                   {inr(dueAmount)}
//                 </p>
//               </div>
//               <button
//                 type="button"
//                 onClick={openPaymentForm}
//                 disabled={
//                   !savedInvoiceId ||
//                   dueAmount <= 0 ||
//                   meta.status === "Refunded"
//                 }
//                 className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
//               >
//                 <Wallet size={16} /> Record payment
//               </button>
//             </div>
//           </section>

//           <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm print:hidden">
//             <h3 className="text-[15px] font-semibold text-slate-900">
//               Summary
//             </h3>

//             <div className="mt-4 space-y-2 text-sm">
//               <Row l="Subtotal" v={inr(t.sub)} />

//               {t.disc > 0 && <Row l="Discount" v={`- ${inr(t.disc)}`} />}

//               {gstOn &&
//                 (supply === "intra" ? (
//                   <>
//                     <Row l="CGST" v={inr(half)} />
//                     <Row l="SGST" v={inr(half)} />
//                   </>
//                 ) : (
//                   <Row l="IGST" v={inr(t.gst)} />
//                 ))}

//               {Math.abs(t.round) > 0.004 && (
//                 <Row l="Round off" v={inr(t.round)} />
//               )}
//             </div>

//             <div className="mt-4 rounded-xl bg-[#002F5F] p-4 text-white">
//               <p className="text-xs text-sky-200">Total payable</p>

//               <p className="mt-1 break-words text-2xl font-bold">
//                 {inr(t.total)}
//               </p>

//               <p className="mt-1 text-xs text-sky-200">{inWords(t.total)}</p>
//             </div>
//           </section>

//           <div className="hidden print:block">
//             <article
//               id="invoice-sheet"
//               className="relative mx-auto w-full max-w-[794px] overflow-hidden rounded-xl bg-white text-[13px] leading-relaxed text-slate-700 shadow-xl ring-1 ring-slate-200 print:rounded-none print:shadow-none print:ring-0"
//             >
//               <div className="h-2 bg-gradient-to-r from-[#002F5F] via-[#055C9C] to-[#68B9E3]" />

//               <div className="p-7 sm:p-10">
//                 <div className="flex flex-wrap items-start justify-between gap-6">
//                   <div className="flex items-start gap-3">
//                     {logoOk ? (
//                       <img
//                         src={LOGO}
//                         alt=""
//                         className="h-14 w-14 object-contain"
//                         onError={() => setLogoOk(false)}
//                       />
//                     ) : (
//                       <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#055C9C] text-xl font-bold text-white">
//                         P
//                       </div>
//                     )}

//                     <div>
//                       <p className="text-lg font-bold text-[#002F5F]">
//                         {business.name || "Your business"}
//                       </p>

//                       <p className="max-w-[260px] whitespace-pre-line text-xs text-slate-500">
//                         {business.address}
//                       </p>

//                       <p className="text-xs text-slate-500">
//                         {[business.email, business.phone]
//                           .filter(Boolean)
//                           .join(" | ")}
//                       </p>

//                       {business.gstin && (
//                         <p className="text-xs font-medium text-slate-600">
//                           GSTIN {business.gstin}
//                         </p>
//                       )}
//                     </div>
//                   </div>

//                   <div className="text-right">
//                     <h2 className="text-2xl font-bold tracking-tight text-[#0F86D6]">
//                       {gstOn ? "Tax invoice" : "Invoice"}
//                     </h2>

//                     <p className="mt-1 font-semibold text-slate-900">
//                       {meta.number}
//                     </p>

//                     {meta.status !== "Paid" && (
//                       <p className="text-xs text-slate-500">
//                         Due {fmtDate(meta.due)}
//                       </p>
//                     )}
//                   </div>
//                 </div>

//                 {stamp && (
//                   <div
//                     className={`absolute right-10 top-36 -rotate-12 rounded-md border-2 px-3 py-1 text-lg font-bold opacity-70 ${stamp}`}
//                   >
//                     {meta.status.toUpperCase()}
//                   </div>
//                 )}

//                 <div className="mt-8 rounded-xl bg-slate-50 p-4">
//                   <p className="text-xs font-semibold text-slate-400">
//                     Billed to
//                   </p>

//                   <p className="mt-1 font-semibold text-slate-900">
//                     {client.name || "Client name"}
//                   </p>

//                   {client.company && <p>{client.company}</p>}

//                   <p className="whitespace-pre-line text-xs text-slate-500">
//                     {client.address}
//                   </p>

//                   <p className="text-xs text-slate-500">
//                     {[client.email, client.phone].filter(Boolean).join(" | ")}
//                   </p>

//                   {client.gstin && (
//                     <p className="text-xs font-medium">GSTIN {client.gstin}</p>
//                   )}
//                 </div>

//                 <div className="mt-7 overflow-x-auto">
//                   <table className="w-full min-w-[480px] text-left">
//                     <thead>
//                       <tr className="border-b-2 border-[#002F5F] text-xs text-[#002F5F]">
//                         <th className="py-2 pr-2 font-semibold">Description</th>

//                         <th className="px-2 py-2 text-right font-semibold">
//                           Qty
//                         </th>

//                         <th className="px-2 py-2 text-right font-semibold">
//                           Rate
//                         </th>

//                         {gstOn && (
//                           <th className="px-2 py-2 text-right font-semibold">
//                             GST
//                           </th>
//                         )}

//                         <th className="py-2 pl-2 text-right font-semibold">
//                           Amount
//                         </th>
//                       </tr>
//                     </thead>

//                     <tbody>
//                       {t.lines.map((l) => (
//                         <tr
//                           key={l.id}
//                           className="border-b border-slate-100 align-top"
//                         >
//                           <td className="py-2.5 pr-2">
//                             <span className="font-medium text-slate-900">
//                               {l.description || "Item"}
//                             </span>
//                           </td>

//                           <td className="px-2 py-2.5 text-right">
//                             {num(l.qty)}
//                           </td>

//                           <td className="px-2 py-2.5 text-right">
//                             {inr(num(l.price))}
//                           </td>

//                           {gstOn && (
//                             <td className="px-2 py-2.5 text-right">{l.gst}%</td>
//                           )}

//                           <td className="py-2.5 pl-2 text-right font-medium text-slate-900">
//                             {inr(l.amount)}
//                           </td>
//                         </tr>
//                       ))}
//                     </tbody>
//                   </table>
//                 </div>

//                 <div className="mt-5 flex flex-wrap items-start justify-between gap-6">
//                   <div className="min-w-[200px] max-w-xs flex-1 text-xs">
//                     <p className="font-semibold text-slate-400">
//                       Amount in words
//                     </p>

//                     <p className="mt-1 font-medium text-slate-700">
//                       {inWords(t.total)}
//                     </p>
//                   </div>

//                   <div className="w-full max-w-[280px] space-y-1.5 text-sm">
//                     <Row l="Subtotal" v={inr(t.sub)} />

//                     {t.disc > 0 && <Row l="Discount" v={`- ${inr(t.disc)}`} />}

//                     {gstOn &&
//                       (supply === "intra" ? (
//                         <>
//                           <Row l="CGST" v={inr(half)} />

//                           <Row l="SGST" v={inr(half)} />
//                         </>
//                       ) : (
//                         <Row l="IGST" v={inr(t.gst)} />
//                       ))}

//                     {Math.abs(t.round) > 0.004 && (
//                       <Row l="Round off" v={inr(t.round)} />
//                     )}

//                     <div className="flex items-center justify-between rounded-lg bg-[#002F5F] px-3 py-2.5 text-white">
//                       <span className="text-sm font-medium">Total due</span>

//                       <span className="text-lg font-bold">{inr(t.total)}</span>
//                     </div>
//                   </div>
//                 </div>

//                 {(pay.bank || pay.upi) && (
//                   <div className="mt-7 border-t border-slate-100 pt-4 text-xs">
//                     <p className="font-semibold text-slate-400">
//                       Payment details
//                     </p>

//                     <p className="mt-1 whitespace-pre-line">{pay.bank}</p>

//                     {pay.upi && (
//                       <p className="mt-1 font-medium">UPI: {pay.upi}</p>
//                     )}
//                   </div>
//                 )}

//                 {(notes || terms) && (
//                   <div className="mt-5 grid gap-4 text-xs text-slate-500 sm:grid-cols-2">
//                     {notes && (
//                       <div>
//                         <p className="font-semibold text-slate-400">Notes</p>

//                         <p className="mt-1 whitespace-pre-line">{notes}</p>
//                       </div>
//                     )}

//                     {terms && (
//                       <div>
//                         <p className="font-semibold text-slate-400">Terms</p>

//                         <p className="mt-1 whitespace-pre-line">{terms}</p>
//                       </div>
//                     )}
//                   </div>
//                 )}

//                 <p className="mt-8 text-center text-[11px] text-slate-400">
//                   This is a computer-generated invoice.
//                 </p>
//               </div>
//             </article>
//           </div>
//         </div>
//       </div>

//       {showInvoiceList && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm print:hidden">
//           <div className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl">
//             <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
//               <div>
//                 <h2 className="text-base font-bold text-slate-900">
//                   Select invoice to edit
//                 </h2>

//                 <p className="mt-0.5 text-xs text-slate-500">
//                   Select an unpaid or partially paid invoice to load it into the
//                   editor.
//                 </p>
//               </div>

//               <button
//                 onClick={() => {
//                   setShowInvoiceList(false);
//                   setInvoiceSearch("");
//                 }}
//                 className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
//                 aria-label="Close"
//               >
//                 <X size={18} />
//               </button>
//             </div>

//             <div className="border-b border-slate-100 p-4">
//               <div className="relative">
//                 <Search
//                   size={16}
//                   className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
//                 />

//                 <input
//                   className={`${input} pl-9`}
//                   placeholder="Search invoice number or client..."
//                   value={invoiceSearch}
//                   onChange={(e) => setInvoiceSearch(e.target.value)}
//                 />
//               </div>
//             </div>

//             <div className="max-h-[60vh] overflow-y-auto p-4">
//               {loadingInvoices ? (
//                 <div className="py-10 text-center text-sm text-slate-500">
//                   Loading invoices...
//                 </div>
//               ) : filteredInvoices.length === 0 ? (
//                 <div className="py-10 text-center text-sm text-slate-500">
//                   No invoices found.
//                 </div>
//               ) : (
//                 <div className="space-y-2">
//                   {filteredInvoices.map((invoice) => {
//                     const canEdit =
//                       ["Unpaid", "Partially paid"].includes(invoice.status) &&
//                       Number(invoice.refundedAmount || 0) === 0 &&
//                       (!invoice.refunds || invoice.refunds.length === 0);

//                     return (
//                       <div
//                         key={invoice._id}
//                         className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4 hover:bg-slate-50"
//                       >
//                         <div className="min-w-0">
//                           <p className="font-semibold text-slate-900">
//                             {invoice.number}
//                           </p>

//                           <p className="mt-0.5 text-sm text-slate-600">
//                             {invoice.client?.name || "Unknown client"}
//                           </p>

//                           <p className="mt-1 text-xs text-slate-400">
//                             {fmtDate(invoice.issue)} · {inr(invoice.total)}
//                           </p>
//                         </div>

//                         <div className="flex items-center gap-2">
//                           <span
//                             className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
//                               invoice.status === "Paid"
//                                 ? "bg-emerald-50 text-emerald-700"
//                                 : invoice.status === "Refunded"
//                                   ? "bg-rose-50 text-rose-700"
//                                   : invoice.status === "Partially Refunded"
//                                     ? "bg-amber-50 text-amber-700"
//                                     : invoice.status === "Partially paid"
//                                       ? "bg-orange-50 text-orange-600"
//                                       : "bg-slate-100 text-slate-600"
//                             }`}
//                           >
//                             {invoice.status || "Unpaid"}
//                           </span>

//                           <button
//                             disabled={!canEdit}
//                             onClick={() => loadInvoiceForEdit(invoice._id)}
//                             className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-40"
//                           >
//                             <Pencil size={14} />
//                             Edit
//                           </button>
//                         </div>
//                       </div>
//                     );
//                   })}
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>
//       )}

//       <style>{`
//         @media print {
//           @page { size: A4; margin: 10mm; }
//           body {
//             background: #fff !important;
//             -webkit-print-color-adjust: exact;
//             print-color-adjust: exact;
//           }
//           body * { visibility: hidden; }
//           #invoice-sheet,
//           #invoice-sheet * {
//             visibility: visible;
//           }
//           #invoice-sheet {
//             position: absolute;
//             left: 0;
//             top: 0;
//             width: 100%;
//             max-width: none;
//           }
//         }
//       `}</style>
//     </div>
//   );
// }

// const Row = ({ l, v }) => (
//   <div className="flex justify-between gap-3">
//     <span className="text-slate-500">{l}</span>
//     <span className="font-medium text-slate-900">{v}</span>
//   </div>
// );
import { useEffect, useMemo, useState } from "react";
import { API_URL } from "../api";
import {
  Plus,
  Trash2,
  Printer,
  Save,
  MessageCircle,
  Mail,
  Check,
  AlertCircle,
  Pencil,
  X,
  Search,
  CreditCard,
  CheckCircle2,
  Clock3,
  History,
  Wallet,
  Layers,
  CalendarDays,
  MoreVertical,
} from "lucide-react";

const LOGO = "/pegal-logo.png";

const BUSINESS = {
  name: "Pegal Agency",
  address: "Your business address",
  email: "hello@pegal.in",
  phone: "+91 98765 43210",
  gstin: "",
};

const PAY = {
  bank: "Account name: Pegal Agency\nAccount number: 0000000000\nIFSC: ABCD0000000",
  upi: "pegal@upi",
};

const NOTES = "Thank you for choosing Pegal Agency.";
const TERMS =
  "Payment is due by the due date. Late payments may attract a service charge.";

const inr = (v) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(v || 0);

const num = (v) => Math.max(0, Number(v) || 0);

const today = () => new Date().toLocaleDateString("en-CA");

const addDays = (d, k) => {
  const x = new Date(d);
  x.setDate(x.getDate() + k);
  return x.toLocaleDateString("en-CA");
};

const fmtShort = (d) => (d ? new Date(d).toLocaleDateString("en-GB") : "");

const fmtDate = (d) =>
  d
    ? new Date(d).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "";

const ones = [
  "",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
  "Thirteen",
  "Fourteen",
  "Fifteen",
  "Sixteen",
  "Seventeen",
  "Eighteen",
  "Nineteen",
];

const tens = [
  "",
  "",
  "Twenty",
  "Thirty",
  "Forty",
  "Fifty",
  "Sixty",
  "Seventy",
  "Eighty",
  "Ninety",
];

const two = (n) =>
  n < 20
    ? ones[n]
    : tens[Math.floor(n / 10)] + (n % 10 ? " " + ones[n % 10] : "");

const three = (n) =>
  (n > 99
    ? ones[Math.floor(n / 100)] + " Hundred" + (n % 100 ? " " : "")
    : "") + (n % 100 ? two(n % 100) : "");

function inWords(value) {
  let n = Math.round(value);

  if (!n) return "Zero Rupees Only";

  const out = [];

  for (const [v, l] of [
    [10000000, "Crore"],
    [100000, "Lakh"],
    [1000, "Thousand"],
  ]) {
    if (n >= v) {
      out.push(three(Math.floor(n / v)) + " " + l);
      n %= v;
    }
  }

  if (n) out.push(three(n));

  return out.join(" ") + " Rupees Only";
}

const input =
  "w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100";

const Field = ({ label, children, className = "" }) => (
  <label className={`block min-w-0 ${className}`}>
    <span className="mb-1.5 block text-xs font-semibold text-slate-600">
      {label}
    </span>
    {children}
  </label>
);

const Card = ({ title, hint, children }) => (
  <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
    <div className="mb-5">
      <h3 className="text-[15px] font-semibold text-slate-900">{title}</h3>
      {hint && <p className="mt-0.5 text-xs text-slate-400">{hint}</p>}
    </div>
    {children}
  </section>
);

export default function Invoice({ onSave }) {
  const [meta, setMeta] = useState(() => ({
    number: "",
    issue: today(),
    due: "",
    status: "Unpaid",
  }));

  const business = BUSINESS;
  const pay = PAY;
  const notes = NOTES;
  const terms = TERMS;

  const [client, setClient] = useState({
    clientId: "",
    name: "",
    company: "",
    email: "",
    phone: "",
    address: "",
    gstin: "",
  });

  const [items, setItems] = useState([
    {
      id: 1,
      description: "",
      hsn: "9983",
      qty: 1,
      price: 0,
      gst: 18,
    },
  ]);

  const [discount, setDiscount] = useState(0);
  const [discountType, setDiscountType] = useState("percent");
  const [gstOn, setGstOn] = useState(true);
  const [supply, setSupply] = useState("intra");
  const [msg, setMsg] = useState(null);
  const [savedInvoiceId, setSavedInvoiceId] = useState(null);
  const [refundAmount, setRefundAmount] = useState("");
  const [refundReason, setRefundReason] = useState("");
  const [refunds, setRefunds] = useState([]);
  const [payments, setPayments] = useState([]);
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentDate, setPaymentDate] = useState(today());
  const [paymentMode, setPaymentMode] = useState("UPI");
  const [paymentReference, setPaymentReference] = useState("");
  const [recordingPayment, setRecordingPayment] = useState(false);
  const [paymentMenu, setPaymentMenu] = useState(null);
  const [logoOk, setLogoOk] = useState(true);

  const [clients, setClients] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [showInvoiceList, setShowInvoiceList] = useState(false);
  const [invoiceSearch, setInvoiceSearch] = useState("");
  const [loadingInvoices, setLoadingInvoices] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deletingListId, setDeletingListId] = useState(null);

  useEffect(() => {
    const loadClients = async () => {
      try {
        const response = await fetch(`${API_URL}/api/clients`);

        if (!response.ok) {
          throw new Error("Failed to load registered clients");
        }

        const data = await response.json();
        setClients(Array.isArray(data) ? data : []);
      } catch (error) {
        flash("err", error.message || "Failed to load clients");
      }
    };

    loadClients();
  }, []);

  const loadInvoices = async () => {
    try {
      setLoadingInvoices(true);

      const response = await fetch(`${API_URL}/api/invoices`);

      if (!response.ok) {
        throw new Error("Failed to load invoices");
      }

      const data = await response.json();
      setInvoices(Array.isArray(data) ? data : []);
    } catch (error) {
      flash("err", error.message || "Failed to load invoices");
    } finally {
      setLoadingInvoices(false);
    }
  };

  useEffect(() => {
    loadInvoices();
  }, []);
  useEffect(() => {
    const loadNextInvoiceNumber = async () => {
      const number = await generateInvoiceNumber();

      setMeta((prev) => ({
        ...prev,
        number,
      }));
    };

    loadNextInvoiceNumber();
  }, []);

  const t = useMemo(() => {
    const lines = items.map((i) => ({
      ...i,
      amount: num(i.qty) * num(i.price),
    }));

    const sub = lines.reduce((s, l) => s + l.amount, 0);

    const disc = Math.min(sub, (sub * Math.min(100, num(discount))) / 100);

    const factor = sub ? (sub - disc) / sub : 0;
    const taxable = sub - disc;

    const gst = gstOn
      ? lines.reduce((s, l) => s + (l.amount * factor * num(l.gst)) / 100, 0)
      : 0;

    const raw = taxable + gst;
    const total = Math.round(raw);

    return {
      lines,
      sub,
      disc,
      taxable,
      gst,
      round: total - raw,
      total,
    };
  }, [items, discount, discountType, gstOn]);

  const filteredInvoices = useMemo(() => {
    const q = invoiceSearch.trim().toLowerCase();

    if (!q) return invoices;

    return invoices.filter((invoice) => {
      return (
        String(invoice.number || "")
          .toLowerCase()
          .includes(q) ||
        String(invoice.client?.name || "")
          .toLowerCase()
          .includes(q) ||
        String(invoice.client?.company || "")
          .toLowerCase()
          .includes(q)
      );
    });
  }, [invoices, invoiceSearch]);

  const setItem = (id, k, v) =>
    setItems((c) => c.map((i) => (i.id === id ? { ...i, [k]: v } : i)));

  const valid = () => {
    if (!client.name.trim()) return "Enter the client name.";

    if (!items.some((i) => i.description.trim() && num(i.price) > 0)) {
      return "Add at least one item with a price.";
    }

    if (meta.due && meta.status !== "Paid" && meta.due < today()) {
      return "The due date cannot be before today.";
    }

    return null;
  };

  const flash = (type, text) => {
    setMsg({ type, text });

    setTimeout(() => setMsg(null), 3500);
  };

  const resetInvoice = async () => {
    const nextInvoiceNumber = await generateInvoiceNumber();

    setMeta({
      number: nextInvoiceNumber,
      issue: today(),
      due: "",
      status: "Unpaid",
    });

    setClient({
      clientId: "",
      name: "",
      company: "",
      email: "",
      phone: "",
      address: "",
      gstin: "",
    });

    setItems([
      {
        id: Date.now(),
        description: "",
        qty: 1,
        price: 0,
        gst: 18,
      },
    ]);

    setDiscount(0);
    setDiscountType("percent");
    setGstOn(true);
    setSupply("intra");
    setSavedInvoiceId(null);
    setRefundAmount("");
    setRefundReason("");
    setRefunds([]);
    setPayments([]);
    setShowPaymentForm(false);
  };

  const loadInvoiceForEdit = async (id) => {
    try {
      const response = await fetch(`${API_URL}/api/invoices/${id}`);

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load invoice");
      }

      if (
        data.status === "Paid" ||
        data.status === "Refunded" ||
        data.status === "Partially Refunded"
      ) {
        return flash("err", "Paid or refunded invoices cannot be edited.");
      }

      setSavedInvoiceId(data._id);

      setMeta({
        number: data.number || "INV-1",
        issue: data.issue ? String(data.issue).slice(0, 10) : today(),
        due: data.due ? String(data.due).slice(0, 10) : "",
        status: data.status || "Unpaid",
      });

      setClient({
        clientId: data.client?.clientId?._id || data.client?.clientId || "",
        name: data.client?.name || "",
        company: data.client?.company || "",
        email: data.client?.email || "",
        phone: data.client?.phone || "",
        address: data.client?.address || "",
        gstin: data.client?.gstin || "",
      });

      setItems(
        Array.isArray(data.items) && data.items.length
          ? data.items.map((item, index) => ({
              ...item,
              id: item.id || Date.now() + index,
              qty: item.qty ?? 1,
              price: item.price ?? 0,
              gst: item.gst ?? 18,
            }))
          : [
              {
                id: Date.now(),
                description: "",
                qty: 1,
                price: 0,
                gst: 18,
              },
            ],
      );

      setDiscount(data.discount || 0);
      setDiscountType("percent");
      setGstOn(data.gstOn !== false);
      setSupply(data.supply || "intra");
      setRefunds(data.refunds || []);
      setPayments(data.payments || []);
      setShowPaymentForm(false);
      setRefundAmount("");
      setRefundReason("");
      setShowInvoiceList(false);
      setInvoiceSearch("");

      flash("ok", `Invoice ${data.number} loaded for editing.`);
    } catch (error) {
      flash("err", error.message || "Failed to load invoice");
    }
  };

  const generateInvoiceNumber = async () => {
    try {
      const response = await fetch(`${API_URL}/api/invoices`);

      if (!response.ok) {
        throw new Error("Failed to fetch invoices");
      }

      const data = await response.json();

      let maxNumber = 0;

      data.forEach((invoice) => {
        const match = String(invoice.number || "").match(/^INV-(\d+)$/);

        if (match) {
          maxNumber = Math.max(maxNumber, Number(match[1]));
        }
      });

      return `INV-${maxNumber + 1}`;
    } catch (error) {
      return `INV-${Date.now().toString().slice(-8)}`;
    }
  };

  const getAvailableInvoiceNumber = async () => {
    try {
      const response = await fetch(`${API_URL}/api/invoices`);

      if (!response.ok) {
        return `INV-${Date.now().toString().slice(-8)}`;
      }

      const data = await response.json();

      const numbers = new Set(
        (Array.isArray(data) ? data : []).map((invoice) =>
          String(invoice.number || ""),
        ),
      );

      if (!numbers.has(meta.number)) {
        return meta.number;
      }

      return await generateInvoiceNumber();
    } catch {
      return meta.number || `INV-${Date.now().toString().slice(-8)}`;
    }
  };

  const save = async () => {
    const err = valid();

    if (err) {
      return flash("err", err);
    }

    if (saving) return;

    if (
      savedInvoiceId &&
      (meta.status === "Paid" ||
        meta.status === "Refunded" ||
        meta.status === "Partially Refunded")
    ) {
      return flash("err", "Paid or refunded invoices cannot be edited.");
    }

    try {
      setSaving(true);

      let invoiceNumber = meta.number;

      if (!savedInvoiceId) {
        invoiceNumber = await getAvailableInvoiceNumber();

        if (!invoiceNumber) {
          invoiceNumber = `INV-${Date.now().toString().slice(-8)}`;
        }

        setMeta((prev) => ({
          ...prev,
          number: invoiceNumber,
        }));
      }

      const invoice = {
        ...meta,
        due: meta.due || null,
        status: effectiveStatus,
        number: invoiceNumber,
        client,
        items: t.lines,
        discount: t.disc,
        gstOn,
        supply,
        subtotal: t.sub,
        gst: t.gst,
        total: t.total,
      };

      let response;

      if (savedInvoiceId) {
        response = await fetch(`${API_URL}/api/invoices/${savedInvoiceId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(invoice),
        });
      } else {
        invoice.refundedAmount = 0;
        invoice.refunds = [];
        invoice.payments = payments.map(
          ({ amount, date, mode, referenceNo }) => ({
            amount,
            date,
            mode,
            referenceNo,
          }),
        );

        response = await fetch(`${API_URL}/api/invoices`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(invoice),
        });
      }

      let data = await response.json();

      if (!response.ok) {
        if (
          !savedInvoiceId &&
          response.status === 500 &&
          String(data.message || "")
            .toLowerCase()
            .includes("duplicate")
        ) {
          const retryNumber = `INV-${Date.now().toString().slice(-8)}`;

          const retryInvoice = {
            ...invoice,
            number: retryNumber,
            refundedAmount: 0,
            refunds: [],
          };

          const retryResponse = await fetch(`${API_URL}/api/invoices`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(retryInvoice),
          });

          const retryData = await retryResponse.json();

          if (!retryResponse.ok) {
            throw new Error(retryData.message || "Failed to save invoice");
          }

          data = retryData;
        } else {
          throw new Error(data.message || "Failed to save invoice");
        }
      }

      onSave?.(data);

      await loadInvoices();

      if (savedInvoiceId) {
        setSavedInvoiceId(data._id);
        setRefunds(data.refunds || []);
        setPayments(data.payments || []);

        setMeta((prev) => ({
          ...prev,
          number: data.number || invoiceNumber,
          status: data.status || prev.status,
        }));

        flash("ok", `Invoice ${data.number || invoiceNumber} updated.`);
      } else {
        await resetInvoice();

        flash(
          "ok",
          `Invoice ${data.number || invoiceNumber} saved. New invoice form is ready.`,
        );
      }
    } catch (error) {
      flash("err", error.message || "Failed to save invoice");
    } finally {
      setSaving(false);
    }
  };

  const deleteInvoice = async () => {
    if (!savedInvoiceId) {
      return flash("err", "Save the invoice before deleting it.");
    }

    const hasMoney = payments.length > 0 || refunds.length > 0;

    const confirmed = window.confirm(
      hasMoney
        ? `Invoice ${meta.number} is ${meta.status} and has payment records. Deleting it will permanently remove the invoice and its payment history. Continue?`
        : `Are you sure you want to delete invoice ${meta.number}?`,
    );

    if (!confirmed) return;

    try {
      setDeleting(true);

      const response = await fetch(
        `${API_URL}/api/invoices/${savedInvoiceId}`,
        {
          method: "DELETE",
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete invoice");
      }

      await loadInvoices();
      resetInvoice();

      flash("ok", "Invoice deleted successfully.");
    } catch (error) {
      flash("err", error.message || "Failed to delete invoice");
    } finally {
      setDeleting(false);
    }
  };

  const deleteInvoiceFromList = async (invoice) => {
    const hasMoney =
      (invoice.status && invoice.status !== "Unpaid") ||
      (invoice.payments && invoice.payments.length > 0) ||
      (invoice.refunds && invoice.refunds.length > 0);

    const confirmed = window.confirm(
      hasMoney
        ? `Invoice ${invoice.number} is ${invoice.status} and has payment records. Deleting it will permanently remove the invoice and its payment history. Continue?`
        : `Are you sure you want to delete invoice ${invoice.number}?`,
    );

    if (!confirmed) return;

    try {
      setDeletingListId(invoice._id);

      const response = await fetch(`${API_URL}/api/invoices/${invoice._id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete invoice");
      }

      if (savedInvoiceId === invoice._id) {
        await resetInvoice();
      }

      await loadInvoices();
      flash("ok", `Invoice ${invoice.number} deleted successfully.`);
    } catch (error) {
      flash("err", error.message || "Failed to delete invoice");
    } finally {
      setDeletingListId(null);
    }
  };

  const refund = async () => {
    if (!savedInvoiceId) {
      return flash("err", "Save the invoice before processing a refund.");
    }

    const amount = Number(refundAmount);

    if (!amount || amount <= 0) {
      return flash("err", "Enter a valid refund amount.");
    }

    const alreadyRefunded = refunds.reduce(
      (sum, item) => sum + Number(item.amount || 0),
      0,
    );

    const remaining = t.total - alreadyRefunded;

    if (amount > remaining) {
      return flash("err", `Maximum refundable amount is ${inr(remaining)}.`);
    }

    try {
      const response = await fetch(
        `${API_URL}/api/invoices/${savedInvoiceId}/refund`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            amount,
            reason: refundReason.trim(),
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Refund failed");
      }

      setMeta((current) => ({
        ...current,
        status: data.status,
      }));

      setRefunds(data.refunds || []);

      setRefundAmount("");
      setRefundReason("");

      await loadInvoices();

      flash("ok", "Refund processed successfully.");
    } catch (error) {
      flash("err", error.message || "Refund failed.");
    }
  };

  const print = () => {
    const err = valid();

    if (err) {
      return flash("err", err);
    }

    window.print();
  };

  const share = () => {
    const err = valid();

    if (err) {
      return flash("err", err);
    }

    let p = client.phone.replace(/\D/g, "");

    if (p.length === 10) {
      p = "91" + p;
    }

    if (p.length < 10) {
      return flash("err", "Enter a valid WhatsApp number.");
    }

    const dueText =
      meta.status !== "Paid" && meta.due
        ? ` Due date: ${fmtDate(meta.due)}.`
        : "";

    const text = `Hello ${client.name}, here is invoice ${meta.number} from ${business.name} for ${inr(t.total)}.${dueText}${pay.upi ? ` Pay via UPI: ${pay.upi}.` : ""} Thank you.`;

    window.open(
      `https://wa.me/${p}?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  const shareEmail = () => {
    const err = valid();

    if (err) {
      return flash("err", err);
    }

    if (!client.email.trim()) {
      return flash("err", "Enter the client's email address.");
    }

    const subject = `Invoice ${meta.number} - ${business.name}`;

    const dueLine =
      meta.status !== "Paid" && meta.due
        ? `Due Date: ${fmtDate(meta.due)}\n`
        : "";

    const body = `Hello ${client.name},

Please find the invoice details below:

Invoice Number: ${meta.number}
Amount: ${inr(t.total)}
${dueLine}
Thank you,
${business.name}`;

    const gmailUrl =
      `https://mail.google.com/mail/?view=cm&fs=1` +
      `&to=${encodeURIComponent(client.email)}` +
      `&su=${encodeURIComponent(subject)}` +
      `&body=${encodeURIComponent(body)}`;

    window.open(gmailUrl, "_blank", "noopener,noreferrer");
  };

  const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
  const paymentsTotal = round2(
    payments.reduce((sum, p) => sum + Number(p.amount || 0), 0),
  );
  const statusLocked = ["Refunded", "Partially Refunded"].includes(meta.status);

  // Status follows the payments automatically
  const effectiveStatus = statusLocked
    ? meta.status
    : payments.length > 0
      ? paymentsTotal >= t.total && t.total > 0
        ? "Paid"
        : "Partially paid"
      : meta.status;

  const paidAmount =
    payments.length > 0
      ? Math.min(paymentsTotal, t.total)
      : effectiveStatus === "Paid"
        ? t.total
        : 0;
  const dueAmount = Math.max(0, round2(t.total - paidAmount));
  const paidPercent =
    t.total > 0 ? Math.min(100, (paidAmount / t.total) * 100) : 0;
  const duePercent = t.total > 0 ? 100 - paidPercent : 0;
  const refundedTotal = refunds.reduce((s, r) => s + Number(r.amount || 0), 0);

  const statusClass =
    {
      Unpaid: "bg-amber-50 text-amber-700 border-amber-200",
      Paid: "bg-emerald-50 text-emerald-700 border-emerald-200",
      "Partially paid": "bg-orange-50 text-orange-600 border-orange-200",
      Overdue: "bg-rose-50 text-rose-600 border-rose-200",
      Draft: "bg-slate-100 text-slate-600 border-slate-200",
      "Partially Refunded": "bg-amber-50 text-amber-700 border-amber-200",
      Refunded: "bg-purple-50 text-purple-700 border-purple-200",
    }[effectiveStatus] || "bg-slate-100 text-slate-600 border-slate-200";

  const openPaymentForm = () => {
    setPaymentAmount(dueAmount ? dueAmount.toFixed(2) : "");
    setPaymentDate(today());
    setPaymentMode("UPI");
    setPaymentReference("");
    setShowPaymentForm(true);
  };

  const canAddPayment = dueAmount > 0 && !statusLocked;

  const addPayment = async () => {
    const amount = round2(paymentAmount);

    if (!amount || amount <= 0) {
      return flash("err", "Enter a valid payment amount.");
    }

    if (!paymentDate) {
      return flash("err", "Select the payment date.");
    }

    if (amount > dueAmount + 0.001) {
      return flash("err", `Maximum payable amount is ${inr(dueAmount)}.`);
    }

    // New (unsaved) invoice: keep the payment locally, it is saved with the invoice
    if (!savedInvoiceId) {
      setPayments((prev) => [
        ...prev,
        {
          _id: `local-${Date.now()}`,
          amount,
          date: paymentDate,
          mode: paymentMode,
          referenceNo: paymentReference.trim(),
        },
      ]);
      setShowPaymentForm(false);
      setPaymentReference("");
      return flash("ok", "Payment added. It will be saved with the invoice.");
    }

    try {
      setRecordingPayment(true);

      const response = await fetch(
        `${API_URL}/api/invoices/${savedInvoiceId}/payment`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            amount,
            date: paymentDate,
            mode: paymentMode,
            referenceNo: paymentReference.trim(),
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to record payment");
      }

      setPayments(data.payments || []);
      setMeta((prev) => ({ ...prev, status: data.status || prev.status }));
      setShowPaymentForm(false);
      setPaymentReference("");
      await loadInvoices();
      flash("ok", "Payment recorded.");
    } catch (error) {
      flash("err", error.message || "Failed to record payment");
    } finally {
      setRecordingPayment(false);
    }
  };

  const removePayment = async (payment) => {
    setPaymentMenu(null);

    if (!window.confirm("Remove this payment?")) return;

    if (String(payment._id).startsWith("local-")) {
      setPayments((prev) => prev.filter((p) => p._id !== payment._id));
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/api/invoices/${savedInvoiceId}/payments/${payment._id}`,
        { method: "DELETE" },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to remove payment");
      }

      setPayments(data.payments || []);
      setMeta((prev) => ({ ...prev, status: data.status || prev.status }));
      await loadInvoices();
      flash("ok", "Payment removed.");
    } catch (error) {
      flash("err", error.message || "Failed to remove payment");
    }
  };

  const half = gstOn ? t.gst / 2 : 0;

  const stamp = {
    Paid: "text-emerald-600 border-emerald-600",
    Overdue: "text-rose-600 border-rose-600",
    Refunded: "text-rose-600 border-rose-600",
    "Partially Refunded": "text-amber-600 border-amber-600",
  }[effectiveStatus];

  return (
    <div className="invoice-page min-w-0 text-slate-900">
      <div className="sticky top-0 z-20 -mx-4 mb-6 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-lg font-bold tracking-tight">
                {savedInvoiceId ? "Edit invoice" : "New invoice"}
              </h1>
              <span
                className={`rounded-full border px-3 py-1 text-xs font-semibold ${statusClass}`}
              >
                <Clock3 size={12} className="mr-1 inline -mt-0.5" />
                {effectiveStatus}
              </span>
            </div>

            <p className="mt-1 text-xs text-slate-500">
              {meta.number} · Total{" "}
              <strong className="text-slate-900">{inr(t.total)}</strong>
              {paidAmount > 0 && (
                <>
                  {" "}
                  | Paid{" "}
                  <strong className="text-emerald-600">
                    {inr(paidAmount)}
                  </strong>{" "}
                  ({paidPercent.toFixed(0)}%) | Due{" "}
                  <strong className="text-rose-600">{inr(dueAmount)}</strong>
                </>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                setShowInvoiceList(true);
                setInvoiceSearch("");
                loadInvoices();
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Pencil size={16} /> Edit invoice
            </button>

            {savedInvoiceId && (
              <button
                onClick={deleteInvoice}
                disabled={deleting}
                className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Trash2 size={16} />
                {deleting ? "Deleting..." : "Delete"}
              </button>
            )}

            <button
              onClick={share}
              className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-3.5 py-2 text-sm font-semibold text-emerald-950 hover:brightness-95"
            >
              <MessageCircle size={16} /> WhatsApp
            </button>

            <button
              onClick={shareEmail}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <Mail size={16} /> Email
            </button>

            <button
              onClick={print}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Printer size={16} /> Print / PDF
            </button>

            <button
              onClick={save}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save size={16} />
              {saving
                ? "Saving..."
                : savedInvoiceId
                  ? "Update invoice"
                  : "Save invoice"}
            </button>
          </div>
        </div>

        {msg && (
          <div
            className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${
              msg.type === "ok"
                ? "bg-emerald-50 text-emerald-700"
                : "bg-rose-50 text-rose-700"
            }`}
            role="status"
          >
            {msg.type === "ok" ? (
              <Check size={16} />
            ) : (
              <AlertCircle size={16} />
            )}{" "}
            {msg.text}
          </div>
        )}
      </div>

      <div className="grid min-w-0 grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div className="min-w-0 space-y-5 print:hidden">
          <Card title="Invoice details">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Invoice number">
                <div
                  className={`${input} bg-slate-50 font-semibold text-slate-700`}
                >
                  {meta.number}
                </div>
              </Field>

              <Field label="Status">
                <select
                  className={input}
                  value={effectiveStatus}
                  disabled={
                    payments.length > 0 ||
                    (!!savedInvoiceId &&
                      ["Paid", "Refunded", "Partially Refunded"].includes(
                        meta.status,
                      ))
                  }
                  onChange={(e) =>
                    setMeta({
                      ...meta,
                      status: e.target.value,
                    })
                  }
                >
                  {[
                    "Unpaid",
                    "Paid",
                    "Partially paid",
                    "Overdue",
                    "Draft",
                    "Refunded",
                    "Partially Refunded",
                  ].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </Field>

              <Field label="Bill date">
                <input
                  type="date"
                  className={input}
                  value={meta.issue ? meta.issue.slice(0, 10) : ""}
                  onChange={(e) => setMeta({ ...meta, issue: e.target.value })}
                />
              </Field>

              {effectiveStatus !== "Paid" && (
                <Field label="Due date (optional)">
                  <input
                    type="date"
                    min={today()}
                    className={input}
                    value={meta.due ? meta.due.slice(0, 10) : ""}
                    onChange={(e) =>
                      setMeta({
                        ...meta,
                        due: e.target.value,
                      })
                    }
                  />

                  <div className="mt-2 flex gap-1.5">
                    {[7, 15, 30].map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() =>
                          setMeta({
                            ...meta,
                            due: addDays(today(), d),
                          })
                        }
                        className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
                      >
                        Net {d}
                      </button>
                    ))}
                  </div>
                </Field>
              )}
            </div>
          </Card>

          <Card
            title="Client"
            hint="Select a registered client or enter details manually"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Select registered client">
                <select
                  className={input}
                  value={client.clientId}
                  onChange={(e) => {
                    const selected = clients.find(
                      (c) => c._id === e.target.value,
                    );

                    if (selected) {
                      setClient({
                        clientId: selected._id,
                        name: selected.name || "",
                        company: selected.company || "",
                        email: selected.email || "",
                        phone: selected.phone || "",
                        address: selected.address || "",
                        gstin: selected.gstin || "",
                      });
                    } else {
                      setClient({
                        clientId: "",
                        name: "",
                        company: "",
                        email: "",
                        phone: "",
                        address: "",
                        gstin: "",
                      });
                    }
                  }}
                >
                  <option value="">Select a client</option>

                  {clients.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name} {c.company ? `- ${c.company}` : ""}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Client name *">
                <input
                  className={input}
                  value={client.name}
                  onChange={(e) =>
                    setClient({
                      ...client,
                      name: e.target.value,
                    })
                  }
                  placeholder="Full name"
                />
              </Field>

              <Field label="Company">
                <input
                  className={input}
                  value={client.company}
                  onChange={(e) =>
                    setClient({
                      ...client,
                      company: e.target.value,
                    })
                  }
                />
              </Field>

              <Field label="WhatsApp / phone">
                <input
                  className={input}
                  value={client.phone}
                  onChange={(e) =>
                    setClient({
                      ...client,
                      phone: e.target.value,
                    })
                  }
                  placeholder="98765 43210"
                />
              </Field>

              <Field label="Email">
                <input
                  type="email"
                  className={input}
                  value={client.email}
                  onChange={(e) =>
                    setClient({
                      ...client,
                      email: e.target.value,
                    })
                  }
                />
              </Field>

              <Field label="Billing address" className="sm:col-span-2">
                <textarea
                  rows={2}
                  className={input}
                  value={client.address}
                  onChange={(e) =>
                    setClient({
                      ...client,
                      address: e.target.value,
                    })
                  }
                />
              </Field>

              <Field label="Client GSTIN (optional)" className="sm:col-span-2">
                <input
                  className={input}
                  value={client.gstin}
                  onChange={(e) =>
                    setClient({
                      ...client,
                      gstin: e.target.value.toUpperCase(),
                    })
                  }
                />
              </Field>
            </div>
          </Card>

          <Card title="Items and services">
            <div className="space-y-3">
              {items.map((i, idx) => (
                <div
                  key={i.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/60 p-3"
                >
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-6">
                    <Field
                      label={`Item ${idx + 1}`}
                      className="col-span-2 sm:col-span-4"
                    >
                      <input
                        className={input}
                        value={i.description}
                        onChange={(e) =>
                          setItem(i.id, "description", e.target.value)
                        }
                        placeholder="Service description"
                      />
                    </Field>

                    <Field label="Qty">
                      <input
                        type="number"
                        min="0"
                        className={input}
                        value={i.qty}
                        onChange={(e) => setItem(i.id, "qty", e.target.value)}
                      />
                    </Field>

                    <Field label="Rate (₹)" className="sm:col-span-2">
                      <input
                        type="number"
                        min="0"
                        className={input}
                        value={i.price}
                        onChange={(e) => setItem(i.id, "price", e.target.value)}
                      />
                    </Field>

                    <Field label="GST %">
                      <select
                        className={input}
                        value={i.gst}
                        disabled={!gstOn}
                        onChange={(e) =>
                          setItem(i.id, "gst", Number(e.target.value))
                        }
                      >
                        {[0, 5, 12, 18, 28].map((g) => (
                          <option key={g} value={g}>
                            {g}%
                          </option>
                        ))}
                      </select>
                    </Field>

                    <div className="col-span-2 flex items-end justify-between sm:col-span-1 sm:justify-end sm:gap-2">
                      <span className="pb-2.5 text-sm font-semibold sm:hidden">
                        {inr(num(i.qty) * num(i.price))}
                      </span>

                      <button
                        onClick={() =>
                          setItems((c) => c.filter((x) => x.id !== i.id))
                        }
                        disabled={items.length === 1}
                        aria-label="Remove item"
                        className="rounded-lg p-2.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() =>
                setItems((c) => [
                  ...c,
                  {
                    id: Date.now(),
                    description: "",
                    qty: 1,
                    price: 0,
                    gst: 18,
                  },
                ])
              }
              className="mt-4 inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-100"
            >
              <Plus size={16} /> Add item
            </button>
          </Card>

          <Card title="Tax and discount">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Discount">
                <div className="flex gap-2">
                  <input
                    type="number"
                    min="0"
                    className={input}
                    value={discount}
                    onChange={(e) => setDiscount(e.target.value)}
                  />

                  <div className="flex w-28 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-600">
                    % off
                  </div>
                </div>
              </Field>

              <Field label="Supply type">
                <select
                  className={input}
                  value={supply}
                  disabled={!gstOn}
                  onChange={(e) => setSupply(e.target.value)}
                >
                  <option value="intra">Same state (CGST + SGST)</option>
                  <option value="inter">Other state (IGST)</option>
                </select>
              </Field>

              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 p-3 sm:col-span-2">
                <input
                  type="checkbox"
                  checked={gstOn}
                  onChange={(e) => setGstOn(e.target.checked)}
                  className="h-4 w-4 accent-blue-600"
                />

                <span className="text-sm font-medium">
                  Charge GST on this invoice
                </span>
              </label>
            </div>
          </Card>

          <Card title="Refund">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Refund amount (₹)">
                <input
                  type="number"
                  min="0"
                  className={input}
                  value={refundAmount}
                  onChange={(e) => setRefundAmount(e.target.value)}
                  placeholder="Enter refund amount"
                />
              </Field>

              <Field label="Reason">
                <input
                  className={input}
                  value={refundReason}
                  onChange={(e) => setRefundReason(e.target.value)}
                  placeholder="Refund reason"
                />
              </Field>

              <div className="sm:col-span-2">
                <button
                  type="button"
                  onClick={refund}
                  className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-100"
                >
                  Process refund
                </button>
              </div>
            </div>

            {refunds.length > 0 && (
              <div className="mt-5 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs text-slate-500">
                      <th className="py-2 pr-3">Date</th>
                      <th className="py-2 pr-3">Amount</th>
                      <th className="py-2">Reason</th>
                    </tr>
                  </thead>

                  <tbody>
                    {refunds.map((item) => (
                      <tr key={item._id} className="border-b border-slate-100">
                        <td className="py-2 pr-3">{fmtDate(item.date)}</td>

                        <td className="py-2 pr-3 font-medium">
                          {inr(item.amount)}
                        </td>

                        <td className="py-2">{item.reason || "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>

        <div className="min-w-0 space-y-5 print:static">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 print:hidden">
            <h3 className="text-lg font-bold text-slate-900">
              Payment summary
            </h3>

            <div className="mt-4 grid grid-cols-3 divide-x divide-slate-200">
              <div className="min-w-0 px-2 text-center">
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                  <Layers size={20} />
                </div>
                <p className="mt-2 text-xs font-medium text-slate-700 sm:text-sm">
                  Total amount
                </p>
                <p className="mt-1 break-words text-base font-extrabold text-slate-900 sm:text-xl">
                  {inr(t.total)}
                </p>
              </div>

              <div className="min-w-0 px-2 text-center">
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                  <Check size={22} strokeWidth={3} />
                </div>
                <p className="mt-2 text-xs font-medium text-slate-700 sm:text-sm">
                  Paid amount
                </p>
                <p className="mt-1 break-words text-base font-extrabold text-slate-900 sm:text-xl">
                  {inr(paidAmount)}
                </p>
                <p className="text-xs text-slate-500 sm:text-sm">
                  ({paidPercent.toFixed(0)}%)
                </p>
              </div>

              <div className="min-w-0 px-2 text-center">
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-rose-50 text-rose-600">
                  <Clock3 size={20} />
                </div>
                <p className="mt-2 text-xs font-medium text-rose-600 sm:text-sm">
                  Due amount
                </p>
                <p className="mt-1 break-words text-base font-extrabold text-rose-600 sm:text-xl">
                  {inr(dueAmount)}
                </p>
                <p className="text-xs font-medium text-rose-600 sm:text-sm">
                  ({duePercent.toFixed(0)}%)
                </p>
              </div>
            </div>

            <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                style={{ width: `${paidPercent}%` }}
              />
            </div>
            <div className="mt-2 flex justify-between text-sm text-slate-600">
              <span>{paidPercent.toFixed(0)}% Paid</span>
              <span>{duePercent.toFixed(0)}% Due</span>
            </div>

            {refundedTotal > 0 && (
              <div className="mt-3 rounded-lg bg-orange-50 px-3 py-2 text-xs text-orange-700">
                Refunded: <strong>{inr(refundedTotal)}</strong>
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 print:hidden">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-lg font-bold text-slate-900">
                Payment history
              </h3>
              <button
                type="button"
                onClick={() =>
                  showPaymentForm
                    ? setShowPaymentForm(false)
                    : openPaymentForm()
                }
                disabled={!canAddPayment}
                className="inline-flex items-center gap-1.5 rounded-xl border border-blue-300 bg-white px-3.5 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Plus size={16} /> Add payment
              </button>
            </div>

            {showPaymentForm && (
              <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50/70 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <h4 className="text-[15px] font-bold text-blue-900">
                    Add payment
                  </h4>
                  <button
                    type="button"
                    onClick={() => setShowPaymentForm(false)}
                    aria-label="Close"
                    className="rounded-lg p-1 text-slate-600 hover:bg-white"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 2xl:grid-cols-4">
                  <Field label="Amount (₹) *">
                    <input
                      type="number"
                      min="0"
                      max={dueAmount}
                      step="0.01"
                      className={input}
                      value={paymentAmount}
                      onChange={(e) => setPaymentAmount(e.target.value)}
                    />
                  </Field>
                  <Field label="Payment date *">
                    <input
                      type="date"
                      className={input}
                      value={paymentDate}
                      onChange={(e) => setPaymentDate(e.target.value)}
                    />
                  </Field>
                  <Field label="Payment mode *">
                    <select
                      className={input}
                      value={paymentMode}
                      onChange={(e) => setPaymentMode(e.target.value)}
                    >
                      {["UPI", "Bank transfer", "Card", "Cash", "Cheque"].map(
                        (mode) => (
                          <option key={mode}>{mode}</option>
                        ),
                      )}
                    </select>
                  </Field>
                  <Field label="Reference no.">
                    <input
                      className={input}
                      value={paymentReference}
                      onChange={(e) => setPaymentReference(e.target.value)}
                      placeholder="e.g. TXN1234"
                    />
                  </Field>
                </div>

                <div className="mt-4 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowPaymentForm(false)}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={addPayment}
                    disabled={recordingPayment}
                    className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                  >
                    {recordingPayment ? "Saving..." : "Save payment"}
                  </button>
                </div>
              </div>
            )}

            <div className="mt-4 overflow-x-auto rounded-xl">
              <table className="w-full min-w-[460px] text-left text-sm">
                <thead>
                  <tr className="bg-slate-100 text-slate-800">
                    <th className="px-3 py-3 font-semibold">#</th>
                    <th className="px-3 py-3 font-semibold">Date</th>
                    <th className="px-3 py-3 font-semibold">Amount (₹)</th>
                    <th className="px-3 py-3 font-semibold">Mode</th>
                    <th className="px-3 py-3 font-semibold">Status</th>
                    <th className="w-8 px-1 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {payments.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-3 py-6 text-center text-sm text-slate-400"
                      >
                        No payments recorded yet.
                      </td>
                    </tr>
                  )}

                  {payments.map((payment, index) => (
                    <tr key={payment._id || index}>
                      <td className="px-3 py-3.5">{index + 1}</td>
                      <td className="px-3 py-3.5">{fmtShort(payment.date)}</td>
                      <td className="px-3 py-3.5">
                        {Number(payment.amount || 0).toLocaleString("en-IN", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </td>
                      <td
                        className="px-3 py-3.5"
                        title={payment.referenceNo || ""}
                      >
                        {payment.mode || "UPI"}
                      </td>
                      <td className="px-3 py-3.5">
                        <span className="rounded-md bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                          Paid
                        </span>
                      </td>
                      <td className="relative px-1 py-3.5 text-right">
                        {refunds.length === 0 && (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                setPaymentMenu(
                                  paymentMenu === payment._id
                                    ? null
                                    : payment._id,
                                )
                              }
                              aria-label="Payment actions"
                              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                            >
                              <MoreVertical size={16} />
                            </button>

                            {paymentMenu === payment._id && (
                              <div className="absolute right-1 top-full z-10 w-40 rounded-xl border border-slate-200 bg-white p-1 text-left shadow-lg">
                                <button
                                  type="button"
                                  onClick={() => removePayment(payment)}
                                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50"
                                >
                                  <Trash2 size={14} /> Remove payment
                                </button>
                              </div>
                            )}
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-blue-50 p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                  <CalendarDays size={20} />
                </div>
                <div>
                  <p className="text-sm text-slate-700">Remaining amount</p>
                  <p className="text-xl font-extrabold text-slate-900">
                    {inr(dueAmount)}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={openPaymentForm}
                disabled={!canAddPayment}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Wallet size={16} /> Record payment
              </button>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm print:hidden">
            <h3 className="text-[15px] font-semibold text-slate-900">
              Summary
            </h3>

            <div className="mt-4 space-y-2 text-sm">
              <Row l="Subtotal" v={inr(t.sub)} />

              {t.disc > 0 && <Row l="Discount" v={`- ${inr(t.disc)}`} />}

              {gstOn &&
                (supply === "intra" ? (
                  <>
                    <Row l="CGST" v={inr(half)} />
                    <Row l="SGST" v={inr(half)} />
                  </>
                ) : (
                  <Row l="IGST" v={inr(t.gst)} />
                ))}

              {Math.abs(t.round) > 0.004 && (
                <Row l="Round off" v={inr(t.round)} />
              )}
            </div>

            <div className="mt-4 rounded-xl bg-[#002F5F] p-4 text-white">
              <p className="text-xs text-sky-200">Total payable</p>

              <p className="mt-1 break-words text-2xl font-bold">
                {inr(t.total)}
              </p>

              <p className="mt-1 text-xs text-sky-200">{inWords(t.total)}</p>
            </div>
          </section>

          <div className="hidden print:block">
            <article
              id="invoice-sheet"
              className="relative mx-auto w-full max-w-[794px] overflow-hidden rounded-xl bg-white text-[13px] leading-relaxed text-slate-700 shadow-xl ring-1 ring-slate-200 print:rounded-none print:shadow-none print:ring-0"
            >
              <div className="h-2 bg-gradient-to-r from-[#002F5F] via-[#055C9C] to-[#68B9E3]" />

              <div className="p-7 sm:p-10">
                <div className="flex flex-wrap items-start justify-between gap-6">
                  <div className="flex items-start gap-3">
                    {logoOk ? (
                      <img
                        src={LOGO}
                        alt=""
                        className="h-14 w-14 object-contain"
                        onError={() => setLogoOk(false)}
                      />
                    ) : (
                      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#055C9C] text-xl font-bold text-white">
                        P
                      </div>
                    )}

                    <div>
                      <p className="text-lg font-bold text-[#002F5F]">
                        {business.name || "Your business"}
                      </p>

                      <p className="max-w-[260px] whitespace-pre-line text-xs text-slate-500">
                        {business.address}
                      </p>

                      <p className="text-xs text-slate-500">
                        {[business.email, business.phone]
                          .filter(Boolean)
                          .join(" | ")}
                      </p>

                      {business.gstin && (
                        <p className="text-xs font-medium text-slate-600">
                          GSTIN {business.gstin}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="text-right">
                    <h2 className="text-2xl font-bold tracking-tight text-[#0F86D6]">
                      {gstOn ? "Tax invoice" : "Invoice"}
                    </h2>

                    <p className="mt-1 font-semibold text-slate-900">
                      {meta.number}
                    </p>

                    {meta.status !== "Paid" && meta.due && (
                      <p className="text-xs text-slate-500">
                        Due {fmtDate(meta.due)}
                      </p>
                    )}
                  </div>
                </div>

                {stamp && (
                  <div
                    className={`absolute right-10 top-36 -rotate-12 rounded-md border-2 px-3 py-1 text-lg font-bold opacity-70 ${stamp}`}
                  >
                    {meta.status.toUpperCase()}
                  </div>
                )}

                <div className="mt-8 rounded-xl bg-slate-50 p-4">
                  <p className="text-xs font-semibold text-slate-400">
                    Billed to
                  </p>

                  <p className="mt-1 font-semibold text-slate-900">
                    {client.name || "Client name"}
                  </p>

                  {client.company && <p>{client.company}</p>}

                  <p className="whitespace-pre-line text-xs text-slate-500">
                    {client.address}
                  </p>

                  <p className="text-xs text-slate-500">
                    {[client.email, client.phone].filter(Boolean).join(" | ")}
                  </p>

                  {client.gstin && (
                    <p className="text-xs font-medium">GSTIN {client.gstin}</p>
                  )}
                </div>

                <div className="mt-7 overflow-x-auto">
                  <table className="w-full min-w-[480px] text-left">
                    <thead>
                      <tr className="border-b-2 border-[#002F5F] text-xs text-[#002F5F]">
                        <th className="py-2 pr-2 font-semibold">Description</th>

                        <th className="px-2 py-2 text-right font-semibold">
                          Qty
                        </th>

                        <th className="px-2 py-2 text-right font-semibold">
                          Rate
                        </th>

                        {gstOn && (
                          <th className="px-2 py-2 text-right font-semibold">
                            GST
                          </th>
                        )}

                        <th className="py-2 pl-2 text-right font-semibold">
                          Amount
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {t.lines
                        .filter(
                          (l) =>
                            String(l.description || "").trim() ||
                            num(l.price) !== 0 ||
                            num(l.amount) !== 0,
                        )
                        .map((l) => (
                          <tr
                            key={l.id}
                            className="border-b border-slate-100 align-top"
                          >
                            <td className="py-2.5 pr-2">
                              <span className="font-medium text-slate-900">
                                {l.description || "Item"}
                              </span>
                            </td>

                            <td className="px-2 py-2.5 text-right">
                              {num(l.qty)}
                            </td>

                            <td className="px-2 py-2.5 text-right">
                              {inr(num(l.price))}
                            </td>

                            {gstOn && (
                              <td className="px-2 py-2.5 text-right">
                                {l.gst}%
                              </td>
                            )}

                            <td className="py-2.5 pl-2 text-right font-medium text-slate-900">
                              {inr(l.amount)}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>

                <div className="mt-5 flex flex-wrap items-start justify-between gap-6">
                  <div className="min-w-[200px] max-w-xs flex-1 text-xs">
                    <p className="font-semibold text-slate-400">
                      Amount in words
                    </p>

                    <p className="mt-1 font-medium text-slate-700">
                      {inWords(t.total)}
                    </p>
                  </div>

                  <div className="w-full max-w-[280px] space-y-1.5 text-sm">
                    <Row l="Subtotal" v={inr(t.sub)} />

                    {t.disc > 0 && <Row l="Discount" v={`- ${inr(t.disc)}`} />}

                    {gstOn &&
                      (supply === "intra" ? (
                        <>
                          <Row l="CGST" v={inr(half)} />

                          <Row l="SGST" v={inr(half)} />
                        </>
                      ) : (
                        <Row l="IGST" v={inr(t.gst)} />
                      ))}

                    {Math.abs(t.round) > 0.004 && (
                      <Row l="Round off" v={inr(t.round)} />
                    )}

                    <div className="flex items-center justify-between rounded-lg bg-[#002F5F] px-3 py-2.5 text-white">
                      <span className="text-sm font-medium">Invoice total</span>

                      <span className="text-lg font-bold">{inr(t.total)}</span>
                    </div>

                    {paidAmount > 0 && (
                      <>
                        <Row l="Total received" v={inr(paidAmount)} />
                        <div className="flex items-center justify-between rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5">
                          <span className="text-sm font-semibold text-amber-800">
                            Balance due
                          </span>
                          <span className="text-lg font-bold text-amber-800">
                            {inr(dueAmount)}
                          </span>
                        </div>
                        <Row l="Payment status" v={effectiveStatus} />
                      </>
                    )}
                  </div>
                </div>

                {payments.length > 0 && (
                  <div className="mt-5 border-t border-slate-100 pt-4">
                    <p className="mb-2 text-xs font-semibold text-slate-500">
                      Payment history
                    </p>
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500">
                          <th className="py-2 pr-2 font-semibold">Date</th>
                          <th className="px-2 py-2 font-semibold">Method</th>
                          <th className="py-2 pl-2 text-right font-semibold">
                            Amount received
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {payments.map((payment, index) => (
                          <tr
                            key={payment._id || index}
                            className="border-b border-slate-100"
                          >
                            <td className="py-2 pr-2">
                              {fmtDate(payment.date)}
                            </td>
                            <td className="px-2 py-2">{payment.mode || "—"}</td>
                            <td className="py-2 pl-2 text-right font-medium">
                              {inr(payment.amount)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {(pay.bank || pay.upi) && (
                  <div className="mt-7 border-t border-slate-100 pt-4 text-xs">
                    <p className="font-semibold text-slate-400">
                      Payment details
                    </p>

                    <p className="mt-1 whitespace-pre-line">{pay.bank}</p>

                    {pay.upi && (
                      <p className="mt-1 font-medium">UPI: {pay.upi}</p>
                    )}
                  </div>
                )}

                {(notes || terms) && (
                  <div className="mt-5 grid gap-4 text-xs text-slate-500 sm:grid-cols-2">
                    {notes && (
                      <div>
                        <p className="font-semibold text-slate-400">Notes</p>

                        <p className="mt-1 whitespace-pre-line">{notes}</p>
                      </div>
                    )}

                    {terms && (
                      <div>
                        <p className="font-semibold text-slate-400">Terms</p>

                        <p className="mt-1 whitespace-pre-line">{terms}</p>
                      </div>
                    )}
                  </div>
                )}

                <p className="mt-8 text-center text-[11px] text-slate-400">
                  This is a computer-generated invoice.
                </p>
              </div>
            </article>
          </div>
        </div>
      </div>

      {showInvoiceList && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm print:hidden">
          <div className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Select invoice to edit
                </h2>

                <p className="mt-0.5 text-xs text-slate-500">
                  Select an unpaid or partially paid invoice to load it into the
                  editor.
                </p>
              </div>

              <button
                onClick={() => {
                  setShowInvoiceList(false);
                  setInvoiceSearch("");
                }}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <div className="border-b border-slate-100 p-4">
              <div className="relative">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  className={`${input} pl-9`}
                  placeholder="Search invoice number or client..."
                  value={invoiceSearch}
                  onChange={(e) => setInvoiceSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-4">
              {loadingInvoices ? (
                <div className="py-10 text-center text-sm text-slate-500">
                  Loading invoices...
                </div>
              ) : filteredInvoices.length === 0 ? (
                <div className="py-10 text-center text-sm text-slate-500">
                  No invoices found.
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredInvoices.map((invoice) => {
                    const canEdit =
                      ["Unpaid", "Partially paid"].includes(invoice.status) &&
                      Number(invoice.refundedAmount || 0) === 0 &&
                      (!invoice.refunds || invoice.refunds.length === 0);

                    return (
                      <div
                        key={invoice._id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4 hover:bg-slate-50"
                      >
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900">
                            {invoice.number}
                          </p>

                          <p className="mt-0.5 text-sm text-slate-600">
                            {invoice.client?.name || "Unknown client"}
                          </p>

                          <p className="mt-1 text-xs text-slate-400">
                            {fmtDate(invoice.issue)} · {inr(invoice.total)}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                              invoice.status === "Paid"
                                ? "bg-emerald-50 text-emerald-700"
                                : invoice.status === "Refunded"
                                  ? "bg-rose-50 text-rose-700"
                                  : invoice.status === "Partially Refunded"
                                    ? "bg-amber-50 text-amber-700"
                                    : invoice.status === "Partially paid"
                                      ? "bg-orange-50 text-orange-600"
                                      : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {invoice.status || "Unpaid"}
                          </span>

                          <button
                            disabled={!canEdit}
                            onClick={() => loadInvoiceForEdit(invoice._id)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Pencil size={14} />
                            Edit
                          </button>

                          <button
                            disabled={deletingListId === invoice._id}
                            onClick={() => deleteInvoiceFromList(invoice)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Trash2 size={14} />
                            {deletingListId === invoice._id
                              ? "Deleting..."
                              : "Delete"}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <style>{`
        @media print {
          @page { size: A4; margin: 8mm; }
          html,
          body {
            margin: 0 !important;
            padding: 0 !important;
            background: #fff !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          body * { visibility: hidden; }
          #invoice-sheet,
          #invoice-sheet * {
            visibility: visible;
          }
          #invoice-sheet {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            max-width: none;
            margin: 0 !important;
            border: 0 !important;
            border-radius: 0 !important;
            box-shadow: none !important;
          }
          #invoice-sheet > div:nth-child(2) {
            padding: 28px !important;
          }
          #invoice-sheet .mt-8 { margin-top: 24px !important; }
          #invoice-sheet .mt-7 { margin-top: 20px !important; }
          #invoice-sheet .mt-5 { margin-top: 16px !important; }
          #invoice-sheet .mt-4 { margin-top: 12px !important; }
          #invoice-sheet .py-2,
          #invoice-sheet .py-2\\.5 {
            padding-top: 6px !important;
            padding-bottom: 6px !important;
          }
          #invoice-sheet .pt-4 { padding-top: 12px !important; }
          #invoice-sheet table { page-break-inside: avoid; }
          #invoice-sheet tr { page-break-inside: avoid; }
        }
      `}</style>
    </div>
  );
}

const Row = ({ l, v }) => (
  <div className="flex justify-between gap-3">
    <span className="text-slate-500">{l}</span>
    <span className="font-medium text-slate-900">{v}</span>
  </div>
);
