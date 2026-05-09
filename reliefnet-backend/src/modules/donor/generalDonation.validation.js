// src/modules/donor/generalDonation.validation.js
const Joi = require('joi');

const createDonationSchema = Joi.object({
  donor_name: Joi.string().when('$isGuest', {
    is: true,
    then: Joi.required(),
    otherwise: Joi.optional(),
  }),
  donor_email: Joi.string().email().when('$isGuest', {
    is: true,
    then: Joi.required(),
    otherwise: Joi.optional(),
  }),
  donor_phone: Joi.string().optional(),
  donation_type: Joi.string()
    .valid('MONEY', 'ITEMS', 'BOTH', 'VOLUNTEER')
    .required(),
  amount: Joi.number().positive().when('donation_type', {
    is: Joi.valid('MONEY', 'BOTH'),
    then: Joi.required(),
    otherwise: Joi.optional(),
  }),
  quantity: Joi.number().integer().positive().when('donation_type', {
    is: Joi.valid('ITEMS', 'BOTH'),
    then: Joi.required(),
    otherwise: Joi.optional(),
  }),
  message: Joi.string().max(500).optional(),
  payment_reference: Joi.string().optional(),
});

const createClaimSchema = Joi.object({
  general_donation_id: Joi.number().integer().required(),
  item_id: Joi.number().integer().optional(),
  quantity: Joi.number().integer().positive().required(),
});

const reviewClaimSchema = Joi.object({
  action: Joi.string().valid('APPROVE', 'REJECT').required(),
  note: Joi.string().max(500).optional(),
});

module.exports = {
  createDonationSchema,
  createClaimSchema,
  reviewClaimSchema,
};