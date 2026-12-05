import mongoose from "mongoose";
import Client from "../models/Client.js";

const escapeRegex = (value) =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Makes sure the person on a quotation exists in the Clients list.
 *
 * 1. Already linked to a valid client      -> keep that client
 * 2. Same email already exists             -> link to it
 * 3. No email: same phone already exists   -> link to it
 * 4. No email/phone: same name + company   -> link to it
 * 5. Otherwise                             -> create a new client
 *
 * Returns { clientId, created }.
 */
export async function ensureClient(clientData = {}) {
  const name = String(clientData.name || "").trim();
  const email = String(clientData.email || "")
    .trim()
    .toLowerCase();
  const phone = String(clientData.phone || "").trim();
  const company = String(clientData.company || "").trim();

  if (
    clientData.clientId &&
    mongoose.Types.ObjectId.isValid(clientData.clientId)
  ) {
    const linked = await Client.findById(clientData.clientId);
    if (linked) return { clientId: linked._id, created: false };
  }

  if (!name) return { clientId: null, created: false };

  let existing = null;

  if (email) {
    existing = await Client.findOne({ email });
  } else if (phone) {
    existing = await Client.findOne({ phone });
  } else {
    existing = await Client.findOne({
      name: new RegExp(`^${escapeRegex(name)}$`, "i"),
      company: new RegExp(`^${escapeRegex(company)}$`, "i"),
    });
  }

  if (existing) return { clientId: existing._id, created: false };

  const client = await Client.create({
    name,
    company,
    email,
    phone,
    address: String(clientData.address || "").trim(),
    gstin: String(clientData.gstin || "").trim(),
  });

  return { clientId: client._id, created: true };
}
