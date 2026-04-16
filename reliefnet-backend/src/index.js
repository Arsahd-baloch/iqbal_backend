const express = require('express');
const app = express();
require('dotenv').config();

const port = process.env.PORT || 3000;

const usersRoutes = require('./modules/users/user.routes');
const rolesRoutes = require('./modules/roles/roles.routes');
const ngosRoutes = require('./modules/ngos/ngos.routes');
const campaignsRoutes = require('./modules/campaigns/campaigns.routes');
const donationsRoutes = require('./modules/donations/donations.routes');
const inventoryRoutes = require('./modules/inventory/inventory.routes');
const beneficiariesRoutes = require('./modules/inventory/beneficiaries.routes');
const distributionRoutes = require('./modules/inventory/distribution.routes');
const deliveryRoutes = require('./modules/inventory/delivery.routes');
const tasksRoutes = require('./modules/tasks/tasks.routes');
const volunteersRoutes = require('./modules/tasks/volunteers.routes');
const adminRoutes = require('./modules/admin/dashboard.routes');
const authRoutes = require('./modules/auth/auth.routes');
const fraudRoutes = require('./modules/fraud/fraud.routes');
const reportRoutes = require('./modules/reports/reports.routes');




app.use(express.json());

app.get('/', (req, res) => {
  res.send('Backend is live!');
});

//authentication
app.use('/auth', authRoutes);


app.use('/users', usersRoutes);
app.use('/roles', rolesRoutes);
app.use('/ngos', ngosRoutes);
app.use('/campaigns', campaignsRoutes);
app.use('/donations', donationsRoutes);
app.use('/inventory', inventoryRoutes);
app.use('/beneficiaries', beneficiariesRoutes);
app.use('/distribution', distributionRoutes);
app.use('/delivery', deliveryRoutes);
app.use('/tasks', tasksRoutes);
app.use('/volunteers', volunteersRoutes);
app.use('/admin', adminRoutes);
app.use('/fraud', fraudRoutes);
app.use('/reports', reportRoutes);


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
