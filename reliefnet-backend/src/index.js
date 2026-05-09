const express = require('express');
const cors = require('cors');
const app = express();
require('dotenv').config();

app.use(cors());
const port = process.env.PORT || 3000;
require('./modules/analytics/analytics.listener');
require('./modules/fraud/fraud.listener');
const donorRoutes =require('./modules/donor/generalDonation.routes');
const claimDonorRoute =require('./modules/donor/claim.routes');
const usersRoutes = require('./modules/users/users.routes');
const rolesRoutes = require('./modules/roles/roles.routes');
const ngosRoutes = require('./modules/ngos/ngos.routes');
const campaignsRoutes = require('./modules/campaigns/campaigns.routes');
const donationsRoutes = require('./modules/donations/donations.routes');
const inventoryRoutes = require('./modules/inventory/inventory.routes');
const beneficiariesRoutes = require('./modules/beneficiaries/beneficiaries.routes');
const distributionRoutes = require('./modules/distribution/distribution.routes');
const deliveryRoutes = require('./modules/inventory/delivery.routes');
const tasksRoutes = require('./modules/tasks/tasks.routes');
const volunteersRoutes = require('./modules/volunteers/volunteers.routes');
const adminRoutes = require('./modules/admin/dashboard.routes');
const authRoutes = require('./modules/auth/auth.routes');
const fraudRoutes = require('./modules/fraud/fraud.routes');
const reportRoutes = require('./modules/reports/reports.routes');
const analyticsRoutes = require('./modules/analytics/analytics.routes');
const loggerMiddleware = require('./middleware/logger.middleware');




app.use(express.json());
app.use(loggerMiddleware);
app.get('/', (req, res) => {
  res.send('Backend is live!');
});

//authentication
app.use('/api/auth', authRoutes);


app.use('/api/users', usersRoutes);
app.use('/api/roles', rolesRoutes);
app.use('/api/ngos', ngosRoutes);
app.use('/api/campaigns', campaignsRoutes);
app.use('/api/donations', donationsRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/beneficiaries', beneficiariesRoutes);
app.use('/api/distribution', distributionRoutes);
app.use('/api/delivery', deliveryRoutes);
app.use('/api/tasks', tasksRoutes);
app.use('/api/volunteers', volunteersRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/fraud', fraudRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/donor',donorRoutes);

// Payments webhook route (separate from donations routes)
const donationsController = require('./modules/donations/donations.controller');
app.post('/api/payments/webhook', donationsController.handleWebhook);

// Error handler middleware
app.use((err, req, res, next) => {
  console.error('ERROR:', err.message);

  const status = err.statusCode ||
    (/not found/i.test(err.message) ? 404 :
      /(required|invalid|must be|quantity must|address required|name required|item name required|amount required)/i.test(err.message)
        ? 400 :
        500);

  res.status(status).json({
    success: false,
    message: err.message || 'Internal Server Error',
    error: process.env.NODE_ENV === 'test' ? { message: err.message } : undefined
  });
});

// ✅ ONLY run server if NOT in test mode
if (process.env.NODE_ENV !== 'test') {
  app.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });
}

if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`Server started on port ${PORT}`);
  });
}

module.exports = app;
