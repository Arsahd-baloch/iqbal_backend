const Joi = require('joi');

const createReportSchema = Joi.object({
  report_type: Joi.string()
    .valid('DAILY', 'WEEKLY', 'MONTHLY', 'CUSTOM')
    .required(),

  filters: Joi.object().optional(),

  data_json: Joi.object().optional()
});

module.exports = {
  createReportSchema
};