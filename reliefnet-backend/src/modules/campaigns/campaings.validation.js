const Joi = require('joi');

const createCampaignSchema = Joi.object({
  title: Joi.string().min(3).max(200).required(),
  description: Joi.string().min(10).required(),
  slug: Joi.string().optional(),
  ngo_id: Joi.number().optional(),
  donation_type: Joi.string().valid('MONEY', 'ITEMS', 'BOTH', 'VOLUNTEER').required(),
  goal_amount: Joi.number().min(0).optional(),
  goal_quantity: Joi.number().min(0).optional(),
  status: Joi.string().valid('DRAFT', 'ACTIVE', 'CLOSED').optional(),
    start_date:    Joi.date().optional(),   // ✅ add
  end_date:      Joi.date().optional(),   // ✅ add
  media_links:  Joi.string().optional(), // ✅ add
});

const updateCampaignSchema = Joi.object({
  title: Joi.string().min(3).max(200).optional(),
  description: Joi.string().optional(),
  donation_type: Joi.string().valid('MONEY', 'ITEMS', 'BOTH', 'VOLUNTEER').optional(),
  goal_amount: Joi.number().min(0).optional(),
  goal_quantity: Joi.number().min(0).optional(),
    start_date:    Joi.date().optional(),   // ✅ add
  end_date:      Joi.date().optional(),   // ✅ add
  media_links:  Joi.string().optional(), // ✅ add
  
});

const statusSchema = Joi.object({
  status: Joi.string().valid('ACTIVE', 'CLOSED').required()
});

module.exports = {
  createCampaignSchema,
  updateCampaignSchema,
  statusSchema
};