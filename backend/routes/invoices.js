// import express from "express";
// import mongoose from "mongoose";
// import Invoice from "../models/Invoice.js";
// import Expense from "../models/Expense.js";
// import Project from "../models/Project.js";
// import Client from "../models/Client.js";

// const router = express.Router();

// const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// const prepareClient = async (client) => {
//   if (!client) {
//     return client;
//   }

//   const email = String(client.email || "")
//     .trim()
//     .toLowerCase();

//   let clientId = client.clientId || null;

//   if (clientId && isValidId(clientId)) {
//     const existingClient = await Client.findById(clientId);

//     if (!existingClient) {
//       clientId = null;
//     }
//   } else {
//     clientId = null;
//   }

//   if (!clientId && email) {
//     let existingClient = await Client.findOne({ email });

//     if (!existingClient) {
//       existingClient = await Client.create({
//         name: client.name || "",
//         company: client.company || "",
//         email,
//         phone: client.phone || "",
//         address: client.address || "",
//         gstin: client.gstin || "",
//       });
//     }

//     clientId = existingClient._id;
//   }

//   return {
//     ...client,
//     email,
//     clientId,
//   };
// };

// router.post("/", async (req, res) => {
//   try {
//     const invoiceData = { ...req.body };

//     if (invoiceData.client) {
//       invoiceData.client = await prepareClient(invoiceData.client);
//     }

//     const invoice = await Invoice.create(invoiceData);

//     res.status(201).json(invoice);
//   } catch (error) {
//     console.error("Create invoice error:", error);

//     if (error.code === 11000) {
//       return res.status(409).json({
//         message:
//           "Invoice number already exists. Please use another invoice number.",
//       });
//     }

//     res.status(500).json({
//       message: error.message,
//     });
//   }
// });

// router.put("/:id", async (req, res) => {
//   try {
//     if (!isValidId(req.params.id)) {
//       return res.status(400).json({
//         message: "Invalid invoice ID",
//       });
//     }

//     const invoice = await Invoice.findById(req.params.id);

//     if (!invoice) {
//       return res.status(404).json({
//         message: "Invoice not found",
//       });
//     }

//     if (
//       invoice.status === "Paid" ||
//       invoice.status === "Refunded" ||
//       invoice.status === "Partially Refunded"
//     ) {
//       return res.status(400).json({
//         message: "Paid or refunded invoices cannot be edited.",
//       });
//     }

//     const invoiceData = { ...req.body };

//     if (invoiceData.client) {
//       invoiceData.client = await prepareClient(invoiceData.client);
//     }

//     delete invoiceData._id;
//     delete invoiceData.createdAt;
//     delete invoiceData.updatedAt;
//     delete invoiceData.refunds;
//     delete invoiceData.refundedAmount;

//     const updatedInvoice = await Invoice.findByIdAndUpdate(
//       req.params.id,
//       invoiceData,
//       {
//         new: true,
//         runValidators: true,
//       },
//     );

//     if (!updatedInvoice) {
//       return res.status(404).json({
//         message: "Invoice not found",
//       });
//     }

//     res.json(updatedInvoice);
//   } catch (error) {
//     console.error("Update invoice error:", error);

//     if (error.code === 11000) {
//       return res.status(409).json({
//         message:
//           "Invoice number already exists. Please use another invoice number.",
//       });
//     }

//     res.status(500).json({
//       message: error.message,
//     });
//   }
// });

// router.delete("/:id", async (req, res) => {
//   try {
//     if (!isValidId(req.params.id)) {
//       return res.status(400).json({
//         message: "Invalid invoice ID",
//       });
//     }

//     const invoice = await Invoice.findById(req.params.id);

//     if (!invoice) {
//       return res.status(404).json({
//         message: "Invoice not found",
//       });
//     }

//     if (
//       invoice.status !== "Unpaid" ||
//       Number(invoice.refundedAmount || 0) > 0 ||
//       (invoice.refunds && invoice.refunds.length > 0)
//     ) {
//       return res.status(400).json({
//         message: "Only unpaid invoices without refunds can be deleted.",
//       });
//     }

//     await Invoice.findByIdAndDelete(req.params.id);

//     res.status(200).json({
//       success: true,
//       message: "Invoice deleted successfully",
//       invoiceId: req.params.id,
//     });
//   } catch (error) {
//     console.error("Delete invoice error:", error);

//     res.status(500).json({
//       message: error.message,
//     });
//   }
// });

// router.get("/", async (req, res) => {
//   try {
//     const invoices = await Invoice.find()
//       .populate("client.clientId")
//       .sort({ createdAt: -1 });

//     res.json(invoices);
//   } catch (error) {
//     console.error("Get invoices error:", error);

//     res.status(500).json({
//       message: error.message,
//     });
//   }
// });

// router.get("/client/:clientId/financials", async (req, res) => {
//   try {
//     const { clientId } = req.params;

//     if (!isValidId(clientId)) {
//       return res.status(400).json({
//         message: "Invalid client ID",
//       });
//     }

//     const invoices = await Invoice.find({
//       "client.clientId": clientId,
//     });

//     const expenses = await Expense.find({
//       clientId,
//     });

//     const projects = await Project.find({
//       clientId,
//     });

//     let totalProjectRevenue = 0;
//     let totalReceived = 0;
//     let totalRefunded = 0;
//     let pendingPayments = 0;

//     invoices.forEach((invoice) => {
//       const total = Number(invoice.total || 0);
//       const refunded = Number(invoice.refundedAmount || 0);

//       totalProjectRevenue += total;
//       totalRefunded += refunded;

//       const received = Math.max(0, total - refunded);

//       if (
//         invoice.status === "Paid" ||
//         invoice.status === "Partially Refunded" ||
//         invoice.status === "Refunded"
//       ) {
//         totalReceived += received;
//       }

//       if (
//         invoice.status === "Unpaid" ||
//         invoice.status === "Pending" ||
//         invoice.status === "Overdue"
//       ) {
//         pendingPayments += received;
//       }
//     });

//     const totalExpenses = expenses.reduce(
//       (sum, expense) => sum + Number(expense.amount || 0),
//       0,
//     );

//     const netProfit = totalReceived - totalExpenses;

//     res.json({
//       clientId,
//       totalProjectRevenue,
//       totalReceived,
//       totalRefunded,
//       totalExpenses,
//       netProfit,
//       pendingPayments,
//       invoiceCount: invoices.length,
//       projectCount: projects.length,
//     });
//   } catch (error) {
//     console.error("Client financials error:", error);

//     res.status(500).json({
//       message: error.message,
//     });
//   }
// });

// router.get("/:id", async (req, res) => {
//   try {
//     if (!isValidId(req.params.id)) {
//       return res.status(400).json({
//         message: "Invalid invoice ID",
//       });
//     }

//     const invoice = await Invoice.findById(req.params.id).populate(
//       "client.clientId",
//     );

//     if (!invoice) {
//       return res.status(404).json({
//         message: "Invoice not found",
//       });
//     }

//     res.json(invoice);
//   } catch (error) {
//     console.error("Get invoice error:", error);

//     res.status(500).json({
//       message: error.message,
//     });
//   }
// });

// router.post("/:id/link-client", async (req, res) => {
//   try {
//     if (!isValidId(req.params.id)) {
//       return res.status(400).json({
//         message: "Invalid invoice ID",
//       });
//     }

//     const invoice = await Invoice.findById(req.params.id);

//     if (!invoice) {
//       return res.status(404).json({
//         message: "Invoice not found",
//       });
//     }

//     const email = String(invoice.client?.email || "")
//       .trim()
//       .toLowerCase();

//     if (!email) {
//       return res.status(400).json({
//         message: "Invoice client email is missing",
//       });
//     }

//     let client = await Client.findOne({ email });

//     if (!client) {
//       client = await Client.create({
//         name: invoice.client.name || "",
//         company: invoice.client.company || "",
//         email,
//         phone: invoice.client.phone || "",
//         address: invoice.client.address || "",
//         gstin: invoice.client.gstin || "",
//       });
//     }

//     invoice.client.clientId = client._id;

//     await invoice.save();

//     res.json({
//       success: true,
//       message: "Client linked successfully",
//       clientId: client._id,
//     });
//   } catch (error) {
//     console.error("Link client error:", error);

//     res.status(500).json({
//       message: error.message,
//     });
//   }
// });

// router.post("/:id/payment", async (req, res) => {
//   try {
//     if (!isValidId(req.params.id)) {
//       return res.status(400).json({ message: "Invalid invoice ID" });
//     }

//     const { amount, date, mode, referenceNo } = req.body;
//     const paymentAmount = Number(amount);

//     if (!paymentAmount || paymentAmount <= 0) {
//       return res.status(400).json({ message: "Enter a valid payment amount." });
//     }

//     const invoice = await Invoice.findById(req.params.id);

//     if (!invoice) {
//       return res.status(404).json({ message: "Invoice not found" });
//     }

//     if (invoice.status === "Refunded") {
//       return res.status(400).json({
//         message: "A fully refunded invoice cannot receive a payment.",
//       });
//     }

//     const alreadyPaid = (invoice.payments || []).reduce(
//       (sum, payment) => sum + Number(payment.amount || 0),
//       0,
//     );

//     const remaining = Math.max(0, Number(invoice.total || 0) - alreadyPaid);

//     if (paymentAmount > remaining) {
//       return res.status(400).json({
//         message: `Maximum payable amount is ${remaining}`,
//       });
//     }

//     invoice.payments.push({
//       amount: paymentAmount,
//       date: date ? new Date(date) : new Date(),
//       mode: String(mode || "UPI").trim(),
//       referenceNo: String(referenceNo || "").trim(),
//     });

//     const totalPaid = alreadyPaid + paymentAmount;
//     const refunded = Number(invoice.refundedAmount || 0);

//     if (refunded >= Number(invoice.total || 0)) {
//       invoice.status = "Refunded";
//     } else if (refunded > 0) {
//       invoice.status = "Partially Refunded";
//     } else if (totalPaid >= Number(invoice.total || 0)) {
//       invoice.status = "Paid";
//     } else {
//       invoice.status = "Partially paid";
//     }

//     await invoice.save();

//     res.json(invoice);
//   } catch (error) {
//     console.error("Record invoice payment error:", error);

//     res.status(500).json({
//       message: error.message,
//     });
//   }
// });

// router.post("/:id/refund", async (req, res) => {
//   try {
//     if (!isValidId(req.params.id)) {
//       return res.status(400).json({
//         message: "Invalid invoice ID",
//       });
//     }

//     const { amount, reason } = req.body;

//     const invoice = await Invoice.findById(req.params.id);

//     if (!invoice) {
//       return res.status(404).json({
//         message: "Invoice not found",
//       });
//     }

//     const refundAmount = Number(amount);

//     if (!refundAmount || refundAmount <= 0) {
//       return res.status(400).json({
//         message: "Enter a valid refund amount.",
//       });
//     }

//     const alreadyRefunded = Number(invoice.refundedAmount || 0);
//     const refundableAmount = Number(invoice.total || 0) - alreadyRefunded;

//     if (refundableAmount <= 0) {
//       return res.status(400).json({
//         message: "Maximum refundable amount is 0",
//       });
//     }

//     if (refundAmount > refundableAmount) {
//       return res.status(400).json({
//         message: `Maximum refundable amount is ${refundableAmount}`,
//       });
//     }

//     invoice.refunds.push({
//       amount: refundAmount,
//       date: new Date(),
//       reason: reason?.trim() || "",
//     });

//     invoice.refundedAmount = alreadyRefunded + refundAmount;

//     if (invoice.refundedAmount >= invoice.total) {
//       invoice.refundedAmount = invoice.total;
//       invoice.status = "Refunded";
//     } else {
//       invoice.status = "Partially Refunded";
//     }

//     await invoice.save();

//     res.json(invoice);
//   } catch (error) {
//     console.error("Refund invoice error:", error);

//     res.status(500).json({
//       message: error.message,
//     });
//   }
// });

// export default router;

import express from "express";
import mongoose from "mongoose";
import Invoice from "../models/Invoice.js";
import Expense from "../models/Expense.js";
import Project from "../models/Project.js";
import Client from "../models/Client.js";

const router = express.Router();

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;

const sumPayments = (invoice) =>
  round2(
    (invoice.payments || []).reduce((s, p) => s + Number(p.amount || 0), 0),
  );

const getPaidAmount = (invoice) => {
  const recordedPayments = sumPayments(invoice);
  if (recordedPayments > 0) return recordedPayments;

  const legacyPaidAmount = round2(invoice.paidAmount);
  if (legacyPaidAmount > 0) return legacyPaidAmount;

  if (["Paid", "Refunded", "Partially Refunded"].includes(invoice.status)) {
    return round2(invoice.total);
  }

  return 0;
};

const syncStatus = (invoice) => {
  if (["Refunded", "Partially Refunded"].includes(invoice.status)) return;
  const paid = getPaidAmount(invoice);
  const total = round2(invoice.total);
  if (paid > 0 && paid >= total) invoice.status = "Paid";
  else if (paid > 0) invoice.status = "Partially paid";
  else if (["Paid", "Partially paid"].includes(invoice.status))
    invoice.status = "Unpaid";
};

const prepareClient = async (client) => {
  if (!client) {
    return client;
  }

  const email = String(client.email || "")
    .trim()
    .toLowerCase();

  let clientId = client.clientId || null;

  if (clientId && isValidId(clientId)) {
    const existingClient = await Client.findById(clientId);

    if (!existingClient) {
      clientId = null;
    }
  } else {
    clientId = null;
  }

  if (!clientId && email) {
    let existingClient = await Client.findOne({ email });

    if (!existingClient) {
      existingClient = await Client.create({
        name: client.name || "",
        company: client.company || "",
        email,
        phone: client.phone || "",
        address: client.address || "",
        gstin: client.gstin || "",
      });
    }

    clientId = existingClient._id;
  }

  return {
    ...client,
    email,
    clientId,
  };
};

router.post("/", async (req, res) => {
  try {
    const invoiceData = { ...req.body };

    if (invoiceData.client) {
      invoiceData.client = await prepareClient(invoiceData.client);
    }

    if (Array.isArray(invoiceData.payments) && invoiceData.payments.length) {
      invoiceData.payments = invoiceData.payments.map((p) => ({
        amount: round2(p.amount),
        date: p.date ? new Date(p.date) : new Date(),
        mode: String(p.mode || "UPI").trim(),
        referenceNo: String(p.referenceNo || "").trim(),
      }));

      if (invoiceData.payments.some((p) => !p.amount || p.amount <= 0)) {
        return res
          .status(400)
          .json({ message: "Enter a valid payment amount." });
      }

      if (sumPayments(invoiceData) > round2(invoiceData.total)) {
        return res
          .status(400)
          .json({ message: "Payments cannot exceed the invoice total." });
      }

      syncStatus(invoiceData);
    } else {
      delete invoiceData.payments;
    }

    const invoice = await Invoice.create(invoiceData);

    res.status(201).json(invoice);
  } catch (error) {
    console.error("Create invoice error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        message:
          "Invoice number already exists. Please use another invoice number.",
      });
    }

    res.status(500).json({
      message: error.message,
    });
  }
});

router.put("/:id", async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid invoice ID",
      });
    }

    const invoice = await Invoice.findById(req.params.id);

    if (!invoice) {
      return res.status(404).json({
        message: "Invoice not found",
      });
    }

    if (
      invoice.status === "Paid" ||
      invoice.status === "Refunded" ||
      invoice.status === "Partially Refunded"
    ) {
      return res.status(400).json({
        message: "Paid or refunded invoices cannot be edited.",
      });
    }

    const invoiceData = { ...req.body };

    if (invoiceData.client) {
      invoiceData.client = await prepareClient(invoiceData.client);
    }

    delete invoiceData._id;
    delete invoiceData.createdAt;
    delete invoiceData.updatedAt;
    delete invoiceData.refunds;
    delete invoiceData.refundedAmount;
    delete invoiceData.payments;

    const updatedInvoice = await Invoice.findByIdAndUpdate(
      req.params.id,
      invoiceData,
      {
        new: true,
        runValidators: true,
      },
    );

    if (!updatedInvoice) {
      return res.status(404).json({
        message: "Invoice not found",
      });
    }

    res.json(updatedInvoice);
  } catch (error) {
    console.error("Update invoice error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        message:
          "Invoice number already exists. Please use another invoice number.",
      });
    }

    res.status(500).json({
      message: error.message,
    });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid invoice ID",
      });
    }

    const invoice = await Invoice.findById(req.params.id);

    if (!invoice) {
      return res.status(404).json({
        message: "Invoice not found",
      });
    }

    if (
      invoice.status !== "Unpaid" ||
      Number(invoice.refundedAmount || 0) > 0 ||
      (invoice.refunds && invoice.refunds.length > 0)
    ) {
      return res.status(400).json({
        message: "Only unpaid invoices without refunds can be deleted.",
      });
    }

    await Invoice.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Invoice deleted successfully",
      invoiceId: req.params.id,
    });
  } catch (error) {
    console.error("Delete invoice error:", error);

    res.status(500).json({
      message: error.message,
    });
  }
});

router.get("/", async (req, res) => {
  try {
    const invoices = await Invoice.find()
      .populate("client.clientId")
      .sort({ createdAt: -1 });

    res.json(invoices);
  } catch (error) {
    console.error("Get invoices error:", error);

    res.status(500).json({
      message: error.message,
    });
  }
});

router.get("/client/:clientId/financials", async (req, res) => {
  try {
    const { clientId } = req.params;

    if (!isValidId(clientId)) {
      return res.status(400).json({ message: "Invalid client ID" });
    }

    const [invoices, projects] = await Promise.all([
      Invoice.find({ "client.clientId": clientId }),
      Project.find({ clientId }).select("_id"),
    ]);

    const projectIds = projects.map((project) => project._id);
    const expenses = await Expense.find({
      $or: [{ clientId }, { clientId: null, projectId: { $in: projectIds } }],
    });

    let totalProjectRevenue = 0;
    let totalReceived = 0;
    let totalRefunded = 0;
    let pendingPayments = 0;

    invoices.forEach((invoice) => {
      if (
        String(invoice.status || "")
          .trim()
          .toLowerCase() === "draft"
      )
        return;

      const total = round2(invoice.total);
      const paid = Math.min(total, getPaidAmount(invoice));
      const refunded = Math.min(paid, round2(invoice.refundedAmount));

      totalProjectRevenue += total;
      totalReceived += Math.max(0, paid - refunded);
      totalRefunded += refunded;
      pendingPayments += Math.max(0, total - paid);
    });

    const totalExpenses = expenses.reduce(
      (sum, expense) => sum + round2(expense.amount) + round2(expense.gst),
      0,
    );

    res.json({
      clientId,
      totalProjectRevenue: round2(totalProjectRevenue),
      totalReceived: round2(totalReceived),
      totalRefunded: round2(totalRefunded),
      totalExpenses: round2(totalExpenses),
      netProfit: round2(totalReceived - totalExpenses),
      pendingPayments: round2(pendingPayments),
      invoiceCount: invoices.length,
      projectCount: projects.length,
    });
  } catch (error) {
    console.error("Client financials error:", error);
    res.status(500).json({ message: error.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid invoice ID",
      });
    }

    const invoice = await Invoice.findById(req.params.id).populate(
      "client.clientId",
    );

    if (!invoice) {
      return res.status(404).json({
        message: "Invoice not found",
      });
    }

    res.json(invoice);
  } catch (error) {
    console.error("Get invoice error:", error);

    res.status(500).json({
      message: error.message,
    });
  }
});

router.post("/:id/link-client", async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid invoice ID",
      });
    }

    const invoice = await Invoice.findById(req.params.id);

    if (!invoice) {
      return res.status(404).json({
        message: "Invoice not found",
      });
    }

    const email = String(invoice.client?.email || "")
      .trim()
      .toLowerCase();

    if (!email) {
      return res.status(400).json({
        message: "Invoice client email is missing",
      });
    }

    let client = await Client.findOne({ email });

    if (!client) {
      client = await Client.create({
        name: invoice.client.name || "",
        company: invoice.client.company || "",
        email,
        phone: invoice.client.phone || "",
        address: invoice.client.address || "",
        gstin: invoice.client.gstin || "",
      });
    }

    invoice.client.clientId = client._id;

    await invoice.save();

    res.json({
      success: true,
      message: "Client linked successfully",
      clientId: client._id,
    });
  } catch (error) {
    console.error("Link client error:", error);

    res.status(500).json({
      message: error.message,
    });
  }
});

router.post("/:id/payment", async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: "Invalid invoice ID" });
    }

    const { amount, date, mode, referenceNo } = req.body;
    const paymentAmount = Number(amount);

    if (!paymentAmount || paymentAmount <= 0) {
      return res.status(400).json({ message: "Enter a valid payment amount." });
    }

    const invoice = await Invoice.findById(req.params.id);

    if (!invoice) {
      return res.status(404).json({ message: "Invoice not found" });
    }

    if (invoice.status === "Refunded") {
      return res.status(400).json({
        message: "A fully refunded invoice cannot receive a payment.",
      });
    }

    const alreadyPaid = getPaidAmount(invoice);

    const remaining = Math.max(0, Number(invoice.total || 0) - alreadyPaid);

    if (paymentAmount > remaining) {
      return res.status(400).json({
        message: `Maximum payable amount is ${remaining}`,
      });
    }

    invoice.payments.push({
      amount: paymentAmount,
      date: date ? new Date(date) : new Date(),
      mode: String(mode || "UPI").trim(),
      referenceNo: String(referenceNo || "").trim(),
    });

    const totalPaid = alreadyPaid + paymentAmount;
    const refunded = Number(invoice.refundedAmount || 0);

    if (refunded >= Number(invoice.total || 0)) {
      invoice.status = "Refunded";
    } else if (refunded > 0) {
      invoice.status = "Partially Refunded";
    } else if (totalPaid >= Number(invoice.total || 0)) {
      invoice.status = "Paid";
    } else {
      invoice.status = "Partially paid";
    }

    await invoice.save();

    res.json(invoice);
  } catch (error) {
    console.error("Record invoice payment error:", error);

    res.status(500).json({
      message: error.message,
    });
  }
});

router.delete("/:id/payments/:paymentId", async (req, res) => {
  try {
    if (!isValidId(req.params.id) || !isValidId(req.params.paymentId)) {
      return res.status(400).json({ message: "Invalid ID" });
    }

    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return res.status(404).json({ message: "Invoice not found" });

    if (Number(invoice.refundedAmount || 0) > 0) {
      return res
        .status(400)
        .json({ message: "Payments cannot be removed after a refund." });
    }

    const payment = invoice.payments.id(req.params.paymentId);
    if (!payment) return res.status(404).json({ message: "Payment not found" });

    payment.deleteOne();
    syncStatus(invoice);
    await invoice.save();

    res.json(invoice);
  } catch (error) {
    console.error("Delete payment error:", error);
    res.status(500).json({ message: error.message });
  }
});

router.post("/:id/refund", async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid invoice ID",
      });
    }

    const { amount, reason } = req.body;

    const invoice = await Invoice.findById(req.params.id);

    if (!invoice) {
      return res.status(404).json({
        message: "Invoice not found",
      });
    }

    const refundAmount = Number(amount);

    if (!refundAmount || refundAmount <= 0) {
      return res.status(400).json({
        message: "Enter a valid refund amount.",
      });
    }

    const alreadyRefunded = round2(invoice.refundedAmount);
    const alreadyPaid = Math.min(round2(invoice.total), getPaidAmount(invoice));
    const refundableAmount = Math.max(0, alreadyPaid - alreadyRefunded);

    if (refundableAmount <= 0) {
      return res.status(400).json({
        message: "Maximum refundable amount is 0",
      });
    }

    if (refundAmount > refundableAmount) {
      return res.status(400).json({
        message: `Maximum refundable amount is ${refundableAmount}`,
      });
    }

    invoice.refunds.push({
      amount: refundAmount,
      date: new Date(),
      reason: reason?.trim() || "",
    });

    invoice.refundedAmount = alreadyRefunded + refundAmount;

    if (invoice.refundedAmount >= round2(invoice.total)) {
      invoice.refundedAmount = round2(invoice.total);
      invoice.status = "Refunded";
    } else {
      invoice.status = "Partially Refunded";
    }

    await invoice.save();

    res.json(invoice);
  } catch (error) {
    console.error("Refund invoice error:", error);

    res.status(500).json({
      message: error.message,
    });
  }
});

export default router;
