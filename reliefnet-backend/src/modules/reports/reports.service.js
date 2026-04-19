const Report = require('./reports.model');

// ================= GENERATE REPORT =================
const generateReport = async (data, user) => {
  const payload = {
    ...data,
    generated_by: user.id
  };

  return await Report.insertReport(payload);
};

// ================= LIST REPORTS =================
const getReports = async (query) => {
  const page = parseInt(query.page || 1);
  const limit = parseInt(query.limit || 10);
  const offset = (page - 1) * limit;

  const [data, total] = await Promise.all([
    Report.getReports({ limit, offset, report_type: query.report_type }),
    Report.countReports({ report_type: query.report_type })
  ]);

  return {
    data,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
};

// ================= GET BY ID =================
const getReportById = async (id) => {
  return await Report.getReportById(id);
};

module.exports = {
  generateReport,
  getReports,
  getReportById
};