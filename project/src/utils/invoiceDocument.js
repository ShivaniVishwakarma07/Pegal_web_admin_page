// Helpers used by the Clients page to download, print and share an invoice.
// The document always includes the full payment history and refunds.

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

const dateText = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? String(value)
    : date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
};

const esc = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (char) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[char],
  );

export const invoiceNumberOf = (invoice) =>
  invoice?.number ||
  invoice?.invoiceNo ||
  invoice?.no ||
  invoice?.id ||
  "Invoice";

export const paymentsOf = (invoice) =>
  (Array.isArray(invoice?.payments) ? invoice.payments : [])
    .filter((payment) => Number(payment?.amount) > 0)
    .slice()
    .sort((a, b) => new Date(a?.date || 0) - new Date(b?.date || 0));

// Payment entries, or one summary row when the invoice was marked paid
// without individual payment entries.
export const paymentRecordsOf = (invoice) => {
  const payments = paymentsOf(invoice);

  if (payments.length) return payments;

  const paid = paidOf(invoice);

  return paid > 0
    ? [
        {
          amount: paid,
          // The real payment date was not recorded, so the invoice date is shown
          date: invoice?.issue || invoice?.date || null,
          mode: "Paid in full",
          referenceNo: "",
          summary: true,
        },
      ]
    : [];
};

export const refundsOf = (invoice) =>
  (Array.isArray(invoice?.refunds) ? invoice.refunds : []).filter(
    (refund) => Number(refund?.amount) > 0,
  );

export const paidOf = (invoice) => {
  const payments = paymentsOf(invoice);

  if (payments.length) {
    return payments.reduce((sum, payment) => sum + Number(payment.amount), 0);
  }

  const total = Number(invoice?.total) || 0;
  const status = String(invoice?.status || "").toLowerCase();

  if (["paid", "refunded", "partially refunded"].includes(status)) {
    return total;
  }

  return Number(invoice?.paidAmount) || 0;
};

export const balanceOf = (invoice) =>
  Math.max(0, (Number(invoice?.total) || 0) - paidOf(invoice));

const statusOf = (invoice) => {
  const status = String(invoice?.status || "").toLowerCase();

  if (status === "refunded") return "Refunded";
  if (status === "partially refunded") return "Partially Refunded";
  if (balanceOf(invoice) <= 0) return "Paid";
  if (paidOf(invoice) > 0) return "Partially paid";

  return "Unpaid";
};

const statusColor = (invoice) => {
  const label = statusOf(invoice);

  if (label === "Paid") return "#047857";
  if (label === "Unpaid") return "#be123c";

  return "#b45309";
};

const STYLE = `
  .inv{font-family:Arial,Helvetica,sans-serif;color:#172033;font-size:13px;line-height:1.15;background:#fff;padding:8px}
  .inv h1{margin:0 0 6px;font-size:26px;line-height:1.15;letter-spacing:.5px;font-weight:700}
  .inv h3{margin:26px 0 8px;font-size:14px;line-height:1.15;font-weight:700}
  .inv .muted{color:#64748b}
  .inv .top{display:flex;justify-content:space-between;gap:24px;border-bottom:2px solid #0f355e;padding-bottom:16px}
  .inv .right{text-align:right}
  .inv .right div{margin-bottom:6px}
  .inv .status{font-size:14px;font-weight:700;margin-top:6px}
  .inv .bill{margin:20px 0;line-height:1.5}
  .inv table{width:100%;border-collapse:collapse;margin-top:8px}
  .inv th,.inv td{padding:10px;border:1px solid #dbe2ea;text-align:left;font-size:12px;line-height:1.15;vertical-align:middle}
  .inv th{background:#f1f5f9}
  .inv td.num,.inv th.num{text-align:right}
  .inv .totals{margin:18px 0 0 auto;width:300px}
  .inv .row{display:flex;justify-content:space-between;padding:7px 0}
  .inv .grand{font-weight:bold;border-top:2px solid #172033;margin-top:6px;padding-top:12px}
  .inv tr{page-break-inside:avoid}
`;

// Body markup (no <html>/<body>) so it can be used for PDF and for print.
export function invoiceBodyHtml(invoice, client, business = {}) {
  const items = Array.isArray(invoice?.items) ? invoice.items : [];
  const payments = paymentRecordsOf(invoice);
  const refunds = refundsOf(invoice);

  const who = client || invoice?.client || {};
  const subtotal = Number(invoice?.subtotal) || 0;
  const gst = Number(invoice?.gst) || 0;
  const total = Number(invoice?.total) || 0;
  const paid = paidOf(invoice);
  const refunded = Number(invoice?.refundedAmount) || 0;

  const itemsHtml = items.length
    ? items
        .map((item, index) => {
          const qty = Number(item.qty ?? item.quantity ?? 1) || 1;
          const rate = Number(item.price ?? item.rate ?? 0) || 0;
          const amount = Number(item.amount ?? qty * rate) || 0;

          return `<tr>
            <td>${index + 1}</td>
            <td>${esc(item.description || item.name || item.title || "Item")}</td>
            <td class="num">${esc(qty)}</td>
            <td class="num">${money(rate)}</td>
            <td class="num">${money(amount)}</td>
          </tr>`;
        })
        .join("")
    : `<tr><td colspan="5">Invoice details</td></tr>`;

  const paymentsHtml = payments.length
    ? `<h3>Payment records (${payments.length})</h3>
       <table>
         <thead><tr>
           <th>#</th><th>Date</th><th>Mode</th><th>Reference</th><th class="num">Amount</th>
         </tr></thead>
         <tbody>
           ${payments
             .map(
               (payment, index) => `<tr>
                 <td>${index + 1}</td>
                 <td>${esc(dateText(payment.date))}</td>
                 <td>${esc(payment.mode || "—")}</td>
                 <td>${esc(payment.referenceNo || "—")}</td>
                 <td class="num">${money(payment.amount)}</td>
               </tr>`,
             )
             .join("")}
           <tr>
             <td colspan="4"><strong>Total received</strong></td>
             <td class="num"><strong>${money(paid)}</strong></td>
           </tr>
         </tbody>
       </table>`
    : `<h3>Payment records</h3><p class="muted">No payments recorded yet.</p>`;

  const refundsHtml = refunds.length
    ? `<h3>Refunds</h3>
       <table>
         <thead><tr><th>#</th><th>Date</th><th>Reason</th><th class="num">Amount</th></tr></thead>
         <tbody>
           ${refunds
             .map(
               (refund, index) => `<tr>
                 <td>${index + 1}</td>
                 <td>${esc(dateText(refund.date))}</td>
                 <td>${esc(refund.reason || "—")}</td>
                 <td class="num">${money(refund.amount)}</td>
               </tr>`,
             )
             .join("")}
         </tbody>
       </table>`
    : "";

  return `<div class="inv"><style>${STYLE}</style>
    <div class="top">
      <div>
        <h1>INVOICE</h1>
        <div class="muted">${esc(invoiceNumberOf(invoice))}</div>
        <div style="margin-top:8px"><strong>${esc(business.name || "Pegal Agency")}</strong></div>
        ${business.address ? `<div class="muted">${esc(business.address)}</div>` : ""}
        ${business.gstin ? `<div class="muted">GSTIN: ${esc(business.gstin)}</div>` : ""}
      </div>
      <div class="right">
        <div><strong>Date:</strong> ${esc(dateText(invoice?.issue || invoice?.date))}</div>
        ${invoice?.due ? `<div><strong>Due:</strong> ${esc(dateText(invoice.due))}</div>` : ""}
        <div class="status" style="color:${statusColor(invoice)}">${esc(statusOf(invoice))}</div>
      </div>
    </div>

    <div class="bill">
      <strong>Bill To</strong><br>
      ${esc(who.name || "Client")}<br>
      ${who.company ? `${esc(who.company)}<br>` : ""}
      ${who.phone ? `${esc(who.phone)}<br>` : ""}
      ${who.email ? `${esc(who.email)}<br>` : ""}
      ${who.address ? `${esc(who.address)}<br>` : ""}
      ${who.gstin ? `GSTIN: ${esc(who.gstin)}` : ""}
    </div>

    <table>
      <thead><tr>
        <th>#</th><th>Description</th><th class="num">Qty</th><th class="num">Rate</th><th class="num">Amount</th>
      </tr></thead>
      <tbody>${itemsHtml}</tbody>
    </table>

    <div class="totals">
      ${subtotal ? `<div class="row"><span>Subtotal</span><span>${money(subtotal)}</span></div>` : ""}
      ${gst ? `<div class="row"><span>GST</span><span>${money(gst)}</span></div>` : ""}
      <div class="row"><strong>Total</strong><strong>${money(total)}</strong></div>
      <div class="row"><span>Received</span><span>${money(paid)}</span></div>
      ${refunded ? `<div class="row"><span>Refunded</span><span>${money(refunded)}</span></div>` : ""}
      <div class="row grand"><span>Balance due</span><span>${money(balanceOf(invoice))}</span></div>
    </div>

    ${paymentsHtml}
    ${refundsHtml}
    ${invoice?.notes ? `<p><strong>Notes:</strong> ${esc(invoice.notes)}</p>` : ""}
    <p class="muted" style="margin-top:28px">This is a computer-generated invoice.</p>
  </div>`;
}

const fileName = (invoice) =>
  `${String(invoiceNumberOf(invoice)).replace(/[^a-z0-9-_]/gi, "_")}.pdf`;

// Builds the PDF in memory. Returns a Blob.
export async function buildPdfBlob(invoice, client, business) {
  const { default: html2pdf } = await import("html2pdf.js");

  const holder = document.createElement("div");
  holder.style.cssText =
    "position:fixed;left:-10000px;top:0;width:794px;background:#fff;";
  holder.innerHTML = invoiceBodyHtml(invoice, client, business);
  document.body.appendChild(holder);

  try {
    return await html2pdf()
      .set({
        margin: [8, 8, 8, 8],
        filename: fileName(invoice),
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, backgroundColor: "#ffffff" },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
        pagebreak: { mode: ["css", "legacy"] },
      })
      .from(holder.firstElementChild)
      .outputPdf("blob");
  } finally {
    holder.remove();
  }
}

function saveBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = name;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export async function downloadInvoicePdf(invoice, client, business) {
  const blob = await buildPdfBlob(invoice, client, business);
  saveBlob(blob, fileName(invoice));
}

// Print through a hidden iframe: no pop-up needed and the print dialog
// always opens once the content is ready.
export function printInvoice(invoice, client, business) {
  const frame = document.createElement("iframe");

  frame.style.cssText =
    "position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden;";
  document.body.appendChild(frame);

  const doc = frame.contentWindow.document;

  doc.open();
  doc.write(`<!doctype html><html><head><meta charset="utf-8">
    <title>${esc(invoiceNumberOf(invoice))}</title>
    <style>@page{size:A4;margin:12mm}body{margin:0}</style>
  </head><body>${invoiceBodyHtml(invoice, client, business)}</body></html>`);
  doc.close();

  setTimeout(() => {
    frame.contentWindow.focus();
    frame.contentWindow.print();

    // Remove the frame after the dialog has had time to open
    setTimeout(() => frame.remove(), 60000);
  }, 400);
}

export const whatsappNumber = (phone) => {
  let number = String(phone || "").replace(/\D/g, "");

  number = number.replace(/^0+/, "");

  if (number.length === 10) number = `91${number}`;

  return number.length >= 11 ? number : "";
};

export function invoiceWhatsappText(invoice, client, business = {}) {
  const who = client || invoice?.client || {};
  const payments = paymentRecordsOf(invoice);

  const lines = [
    `Hello ${who.name || ""},`.trim(),
    `Invoice ${invoiceNumberOf(invoice)} from ${business.name || "Pegal Agency"}`,
    `Date: ${dateText(invoice?.issue || invoice?.date)}`,
    `Total: ${money(invoice?.total)}`,
  ];

  if (payments.length) {
    lines.push("", "Payments received:");

    payments.forEach((payment, index) => {
      lines.push(
        `${index + 1}. ${dateText(payment.date)} - ${money(payment.amount)}${
          payment.mode ? ` (${payment.mode})` : ""
        }`,
      );
    });
  }

  lines.push(
    "",
    `Received: ${money(paidOf(invoice))}`,
    `Balance due: ${money(balanceOf(invoice))}`,
    "",
    "Thank you.",
  );

  return lines.join("\n");
}

// Phones: the PDF goes through the share sheet (WhatsApp is listed there).
// Computers: WhatsApp opens straight away, in one click, with the invoice
// summary and the full payment records as the message.
export async function shareInvoiceWhatsapp(invoice, client, business) {
  const who = client || invoice?.client || {};
  const number = whatsappNumber(who.phone || invoice?.client?.phone);
  const text = invoiceWhatsappText(invoice, client, business);

  if (!number) {
    throw new Error("No valid phone number is available for this client.");
  }

  // Only phones use the share sheet. On a computer the share sheet has no
  // WhatsApp, so WhatsApp is opened directly with one click.
  const isPhone =
    typeof navigator !== "undefined" &&
    /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || "");

  const canShareFiles =
    isPhone &&
    typeof navigator.canShare === "function" &&
    navigator.canShare({
      files: [new File(["x"], "a.pdf", { type: "application/pdf" })],
    });

  if (canShareFiles) {
    try {
      const blob = await buildPdfBlob(invoice, client, business);
      const file = new File([blob], fileName(invoice), {
        type: "application/pdf",
      });

      await navigator.share({ files: [file], text });
      return "shared";
    } catch (error) {
      if (error?.name === "AbortError") return "cancelled";
      // fall through to the plain WhatsApp link
    }
  }

  const url = `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
  const opened = window.open(url, "_blank");

  if (!opened) window.location.href = url;

  return "opened";
}
