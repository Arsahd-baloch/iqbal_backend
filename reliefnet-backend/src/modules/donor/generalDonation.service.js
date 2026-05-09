// services/generalDonation.service.js
const GeneralDonation = require('./generalDonation.model');

const createDonation = async (data) => {
  return await GeneralDonation.create(data);
};

const getAllDonations = async () => {
  return await GeneralDonation.findAll();
};

const getDonationById = async (id) => {
  const donation = await GeneralDonation.findById(id);
  if (!donation) throw new Error('Donation not found');
  return donation;
};

const getMyDonations = async (donor_id) => {
  return await GeneralDonation.findByDonorId(donor_id);
};

const deleteDonation = async (id) => {
  const donation = await GeneralDonation.softDelete(id);
  if (!donation) throw new Error('Donation not found');
  return donation;
};

module.exports = {
  createDonation,
  getAllDonations,
  getDonationById,
  getMyDonations,
  deleteDonation,
};