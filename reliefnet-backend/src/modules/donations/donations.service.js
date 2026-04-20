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
  if (!campaign) throw new Error('Campaign not found');

  if ( campaign.status !== "ACTIVE") {
    throw new Error("Campaign not active");
  }
  const now = new Date();


if (campaign.deleted_at) {
  throw new Error('Campaign deleted');
}

if (campaign.start_date && now < campaign.start_date) {
  throw new Error("Campaign not started");
}

if (campaign.end_date && now > campaign.end_date) {
  throw new Error("Campaign expired");
}
if (campaign.goal_amount && campaign.total_amount >= campaign.goal_amount) {
  throw new Error('Campaign already completed');
}

if (campaign.status === "CLOSED") {
  throw new Error("Campaign closed");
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

  // eventBus.emit(EVENT_TYPES.DONATION_COMPLETED, {
  //   donation_id: result.id,
  //   campaign_id: result.campaign_id,
  //   amount: result.amount,
  // });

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
  const donation = await Donation.findById(id);

  if (!donation) throw new Error("Not found");

  if (donation.status === "COMPLETED") {
    throw new Error("Already completed");
  }

  // 🔒 Only allow offline verification
if (donation.payment_method && donation.payment_method !== "OFFLINE") {
  throw new Error("Only offline donations can be verified manually");
}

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
  const client = await db.connect();

  try {
    await client.query("BEGIN");

const txn = await Transaction.findByProviderTxnId(
  payload.provider_txn_id,
  client,
  true // 🔒 LOCK ROW
);


if (!txn) throw new Error('Transaction not found');

if (txn.status === "SUCCESS") {
  await client.query("COMMIT");
  return;
}
// 🔒 re-check AFTER lock (important)
if (txn.status !== "PENDING") {
  await client.query("COMMIT");
  return;
}

// if (txn.status === 'SUCCESS') {
//   await client.query('COMMIT'); // ✅ not rollback
//   return;
// }

if (payload.status === "SUCCESS") {

  // 1. validate donation
  const donation = await Donation.findById(txn.donation_id);
  if (!donation) throw new Error("Donation not found");

  // 2. strict amount match
  if (Number(donation.amount) !== Number(payload.amount)) {
    throw new Error("Amount mismatch");
  }
        if (txn.currency !== payload.currency) {
        throw new Error("Currency mismatch");
      }  


  // 3. update transaction
  await Transaction.updateStatus(txn.id, "SUCCESS", payload, client);

  // 4. update donation
  const updatedDonation = await Donation.updateStatus(
    txn.donation_id,
    "COMPLETED",
    client
  );

const campaignBeforeUpdate = await Campaign.findById(updatedDonation.campaign_id);

if (
  campaignBeforeUpdate.goal_amount &&
  Number(campaignBeforeUpdate.total_amount) + Number(updatedDonation.amount) > Number(campaignBeforeUpdate.goal_amount)
) {
  throw new Error("Campaign goal exceeded");
}   

  // 5. update campaign
  const campaign = await Campaign.incrementStats({
    campaign_id: updatedDonation.campaign_id,
    amount: updatedDonation.amount,
    quantity: updatedDonation.quantity
  }, client);

  // 6. optional: close campaign
  if (
    campaign.goal_amount &&
    Number(campaign.total_amount) >= Number(campaign.goal_amount)
  ) {
    await Campaign.updateStatus(campaign.id, "CLOSED");
  }

  // 7. commit FIRST
  await client.query("COMMIT");

  // 8. emit AFTER commit (CRITICAL FIX)
  eventBus.emit(EVENT_TYPES.DONATION_COMPLETED, {
    donation_id: updatedDonation.id,
    campaign_id: updatedDonation.campaign_id,
    amount: updatedDonation.amount,
  });
}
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