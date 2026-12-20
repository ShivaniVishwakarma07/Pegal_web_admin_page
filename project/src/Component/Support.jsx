// import { useEffect, useMemo, useState } from "react";
// import { API_URL } from "../api";
// import {
//   CircleCheck,
//   CircleHelp,
//   CircleX,
//   ChevronDown,
//   Mail,
//   Phone,
//   RefreshCw,
//   Search,
//   Send,
// } from "lucide-react";

// /* Change these to your real support details. Leave phone empty to hide it. */
// const SUPPORT = {
//   email: "admin@pegal.in",
//   phone: "",
//   hours: "Mon – Sat, 10:00 AM – 7:00 PM",
// };

// const FAQS = [
//   {
//     group: "Invoices",
//     q: "Is the due date mandatory on an invoice?",
//     a: "No. Due date is optional. Leave it empty and the invoice saves without one. You can also use the Net 7 / 15 / 30 buttons to fill it quickly. A due date is not needed for Paid invoices.",
//   },
//   {
//     group: "Invoices",
//     q: "How do I record a partial payment?",
//     a: "Open the invoice, go to the payment section, enter the amount received and add it. The invoice shows paid %, due amount and a payment history. The amount cannot be more than the due balance.",
//   },
//   {
//     group: "Invoices",
//     q: "Why can't I edit the status of a Paid invoice?",
//     a: "Once an invoice is fully paid its status is locked so the records stay correct. Use a refund entry in the payment history if money has to be returned.",
//   },
//   {
//     group: "Quotations",
//     q: "How do I download a quotation as PDF?",
//     a: "Open the quotation and click Download PDF. Allow pop-ups and downloads in your browser. If nothing happens, wait a few seconds and try once more; the PDF is generated in your browser.",
//   },
//   {
//     group: "Quotations",
//     q: "Is a new client created automatically from a quotation?",
//     a: "Yes. When a quotation is saved the client is matched by email, then phone, then name and company. If no match is found, a new client is added to the Clients list.",
//   },
//   {
//     group: "Clients",
//     q: "What do 'Joined in' and 'Billed in' mean on the Clients page?",
//     a: "Pick a month in the dropdown. 'Joined in' lists clients who were added in that month. 'Billed in' lists clients who had invoices issued in that month and shows only that month's billed and outstanding amounts.",
//   },
//   {
//     group: "Errors",
//     q: "I see 'Failed to fetch' on the pages. What should I do?",
//     a: "It means the app could not reach the server. The server may be waking up after being idle (this can take up to a minute), your internet may be down, or the server may be offline. Use the server status check above, wait a minute and refresh. If it still fails, contact support.",
//   },
//   {
//     group: "Errors",
//     q: "My data is not loading or looks old.",
//     a: "Refresh the page first. Data is loaded from the server each time, so a stale screen is usually a connection problem. Check the server status above.",
//   },
// ];

// function ServerStatus() {
//   const [state, setState] = useState("checking"); // checking | online | offline
//   const [ms, setMs] = useState(null);

//   const check = async () => {
//     setState("checking");
//     const started = Date.now();
//     const controller = new AbortController();
//     const timer = setTimeout(() => controller.abort(), 60000);

//     try {
//       const res = await fetch(`${API_URL}/`, { signal: controller.signal });
//       if (!res.ok) throw new Error("bad status");
//       setMs(Date.now() - started);
//       setState("online");
//     } catch {
//       setState("offline");
//     } finally {
//       clearTimeout(timer);
//     }
//   };

//   useEffect(() => {
//     check();
//   }, []);

//   const view = {
//     checking: {
//       icon: <RefreshCw size={20} className="animate-spin text-slate-500" />,
//       title: "Checking server…",
//       text: "The server may take up to a minute if it was idle.",
//       box: "border-slate-200 bg-white",
//     },
//     online: {
//       icon: <CircleCheck size={20} className="text-emerald-600" />,
//       title: "Server is online",
//       text: `Responded in ${ms} ms. If a page still shows an error, refresh it.`,
//       box: "border-emerald-200 bg-emerald-50",
//     },
//     offline: {
//       icon: <CircleX size={20} className="text-rose-600" />,
//       title: "Cannot reach the server",
//       text: "Check your internet, wait a minute and try again. If it keeps failing, contact support below.",
//       box: "border-rose-200 bg-rose-50",
//     },
//   }[state];

//   return (
//     <div
//       className={`flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between ${view.box}`}
//     >
//       <div className="flex items-start gap-3">
//         <span className="mt-0.5">{view.icon}</span>
//         <div>
//           <p className="text-sm font-bold text-slate-900">{view.title}</p>
//           <p className="text-xs text-slate-600">{view.text}</p>
//         </div>
//       </div>
//       <button
//         onClick={check}
//         disabled={state === "checking"}
//         className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
//       >
//         Check again
//       </button>
//     </div>
//   );
// }

// export default function Support() {
//   const [query, setQuery] = useState("");
//   const [open, setOpen] = useState(0);
//   const [form, setForm] = useState({ subject: "", message: "" });
//   const [error, setError] = useState("");

//   const faqs = useMemo(() => {
//     const q = query.trim().toLowerCase();
//     if (!q) return FAQS;
//     return FAQS.filter((f) =>
//       `${f.group} ${f.q} ${f.a}`.toLowerCase().includes(q),
//     );
//   }, [query]);

//   const send = () => {
//     if (!form.subject.trim() || !form.message.trim()) {
//       setError("Please enter a subject and a message.");
//       return;
//     }
//     setError("");
//     const subject = encodeURIComponent(`[PEGALWEB] ${form.subject.trim()}`);
//     const body = encodeURIComponent(form.message.trim());
//     window.location.href = `mailto:${SUPPORT.email}?subject=${subject}&body=${body}`;
//   };

//   const field =
//     "w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-blue-400";

//   return (
//     <div className="min-w-0 space-y-6 text-slate-900">
//       <section>
//         <h1 className="flex items-center gap-2 text-2xl font-bold">
//           <CircleHelp className="text-[#002F5F]" size={26} />
//           Help &amp; Support
//         </h1>
//         <p className="mt-1 text-sm text-slate-500">
//           Find quick answers, check the server, or contact us.
//         </p>
//       </section>

//       <ServerStatus />

//       <div className="grid gap-6 lg:grid-cols-3">
//         <section className="space-y-4 lg:col-span-2">
//           <div className="relative">
//             <Search
//               size={16}
//               className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
//             />
//             <input
//               value={query}
//               onChange={(e) => setQuery(e.target.value)}
//               placeholder="Search help, e.g. due date, quotation, failed to fetch"
//               className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none focus:border-blue-400"
//             />
//           </div>

//           <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">
//             {faqs.length === 0 && (
//               <p className="p-6 text-sm text-slate-500">
//                 No answers found. Send us a message and we will help.
//               </p>
//             )}

//             {faqs.map((f, i) => {
//               const isOpen = open === i;
//               return (
//                 <div key={f.q}>
//                   <button
//                     onClick={() => setOpen(isOpen ? -1 : i)}
//                     className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left"
//                   >
//                     <span>
//                       <span className="block text-[11px] font-semibold uppercase tracking-wide text-slate-400">
//                         {f.group}
//                       </span>
//                       <span className="text-sm font-semibold">{f.q}</span>
//                     </span>
//                     <ChevronDown
//                       size={18}
//                       className={`shrink-0 text-slate-400 transition-transform ${
//                         isOpen ? "rotate-180" : ""
//                       }`}
//                     />
//                   </button>
//                   {isOpen && (
//                     <p className="px-5 pb-4 text-sm leading-relaxed text-slate-600">
//                       {f.a}
//                     </p>
//                   )}
//                 </div>
//               );
//             })}
//           </div>
//         </section>

//         <aside className="space-y-4">
//           <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
//             <h2 className="text-sm font-bold">Contact us</h2>
//             <a
//               href={`mailto:${SUPPORT.email}`}
//               className="flex items-center gap-2 text-sm text-slate-600 hover:text-blue-600"
//             >
//               <Mail size={16} /> {SUPPORT.email}
//             </a>
//             {SUPPORT.phone && (
//               <a
//                 href={`tel:${SUPPORT.phone}`}
//                 className="flex items-center gap-2 text-sm text-slate-600 hover:text-blue-600"
//               >
//                 <Phone size={16} /> {SUPPORT.phone}
//               </a>
//             )}
//             <p className="text-xs text-slate-400">{SUPPORT.hours}</p>
//           </div>

//           <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
//             <h2 className="text-sm font-bold">Send a message</h2>
//             <input
//               className={field}
//               placeholder="Subject"
//               value={form.subject}
//               onChange={(e) => setForm({ ...form, subject: e.target.value })}
//             />
//             <textarea
//               rows={4}
//               className={field}
//               placeholder="Describe your problem"
//               value={form.message}
//               onChange={(e) => setForm({ ...form, message: e.target.value })}
//             />
//             {error && <p className="text-xs text-rose-600">{error}</p>}
//             <button
//               onClick={send}
//               className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#002F5F] px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90"
//             >
//               <Send size={15} /> Send
//             </button>
//           </div>
//         </aside>
//       </div>
//     </div>
//   );
// }
