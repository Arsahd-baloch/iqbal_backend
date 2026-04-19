const db = require("../../config/db");
const Donation = require("./donations.model");
const Transaction = require("./transactions.model");
const Campaign = require("../campaigns/campaigns.model");
const { validateDonation } = require("./donation.validation");

const eventBus = require('../../events');
const EVENT_TYPES = require('../../events/eventTypes');
// CREATE
exports.createDonation = async (data) => {
  validateDonation(data);

  const campaign = await Campaign.findById(data.campaignId);
  if (!campaign || campaign.status !== "ACTIVE") {
    throw new Error("Campaign not active");
  }

  const result = await Donation.create({
    campaign_id: data.campaignId,
    donor_id: data.userId || null,
    donation_type: data.donation_type,
    amount: data.amount || null,
    quantity: data.quantity || null,
    donor_name: data.donor_name,
    donor_email: data.donor_email,
    message: data.message,
    status: "PENDING",
  });

  eventBus.emit(EVENT_TYPES.DONATION_COMPLETED, {
    donation_id: result.id,
    campaign_id: result.campaign_id,
    amount: result.amount,
  });

  return result;
};

// READ
exports.getDonations = Donation.findAll;

exports.getDonationById = async (id) => {
  const d = await Donation.findById(id);
  if (!d) throw new Error("Not found");
  return d;
};

// VERIFY
exports.verifyDonation = async (id, adminId) => {
  return Donation.verify(id, {
    status: "COMPLETED",
    verified_by: adminId,
    verified_at: new Date(),
  });
};

// CANCEL
exports.cancelDonation = async (id) => {
  const d = await Donation.findById(id);
  if (d.status === "COMPLETED") throw new Error("Cannot cancel");
  return Donation.updateStatus(id, "CANCELLED");
};

// TRANSACTION
exports.createTransaction = async (donationId, payload) => {
  return Transaction.create({
    donation_id: donationId,
    ...payload,
    status: "PENDING",
  });
};

// WEBHOOK
exports.handleWebhook = async (payload) => {
  const txn = await Transaction.findByProviderTxnId(
    payload.provider_txn_id
  );

  if (!txn || txn.status === "SUCCESS") return;

  const client = await db.connect();

  try {
    await client.query("BEGIN");

    if (payload.status === "SUCCESS") {
      await Transaction.updateStatus(txn.id, "SUCCESS", payload, client);
      await Donation.updateStatus(txn.donation_id, "COMPLETED", client);
      await Campaign.incrementStats(txn.donation_id, client);
    }

    await client.query("COMMIT");
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  } finally {
    client.release();
  }
};

// GET TXN
exports.getTransaction = Transaction.findById;

exports.getDonationTransactions = async (donationId) => {
  return Transaction.findByDonationId(donationId);
};