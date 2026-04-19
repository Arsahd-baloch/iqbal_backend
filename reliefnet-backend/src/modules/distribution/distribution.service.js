const Distribution = require("./distribution.model");
const Beneficiary = require("../beneficiaries/beneficiaries.model");
const Campaign = require("../campaigns/campaigns.model");

// CREATE
exports.createRequest = async (data) => {
  // validate existence
  const beneficiary = await Beneficiary.findById(data.beneficiary_id);
  if (!beneficiary) throw new Error("Beneficiary not found");

  const campaign = await Campaign.findById(data.campaign_id);
  if (!campaign) throw new Error("Campaign not found");

  return Distribution.create({
    campaign_id: data.campaign_id,
    beneficiary_id: data.beneficiary_id,
    item_id: data.item_id,
    quantity: data.quantity,
    status: "PENDING",
  });
};

// GET ALL
exports.getRequests = async (filters) => {
  return Distribution.findAll(filters);
};

// GET ONE
exports.getRequestById = async (id) => {
  const req = await Distribution.findById(id);
  if (!req) throw new Error("Request not found");
  return req;
};

// APPROVE
exports.approveRequest = async (id, userId) => {
  const req = await Distribution.findById(id);

  if (!req) throw new Error("Request not found");
  if (req.status !== "PENDING") throw new Error("Invalid state");

  return Distribution.updateStatus(id, "APPROVED", userId);
};

// REJECT
exports.rejectRequest = async (id) => {
  const req = await Distribution.findById(id);

  if (!req) throw new Error("Request not found");

  return Distribution.updateStatus(id, "REJECTED");
};

// DELIVER
exports.markDelivered = async (id) => {
  const req = await Distribution.findById(id);

  if (!req) throw new Error("Request not found");
  if (req.status !== "APPROVED") throw new Error("Must be approved first");

  return Distribution.updateStatus(id, "DELIVERED");
};

// DELETE
exports.deleteRequest = async (id) => {
  return Distribution.softDelete(id);
};