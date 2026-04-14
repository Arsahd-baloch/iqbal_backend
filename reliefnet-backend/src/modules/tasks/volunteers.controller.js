const {
  createVolunteer,
  assignVolunteer
} = require('./volunteers.service');

async function registerVolunteer(req, res) {
  try {
    const volunteer = await createVolunteer(req.body);
    res.status(201).json(volunteer);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

async function assignVolunteerToTask(req, res) {
  try {
    const result = await assignVolunteer(req.body);
    res.status(200).json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

module.exports = {
  registerVolunteer,
  assignVolunteerToTask
};