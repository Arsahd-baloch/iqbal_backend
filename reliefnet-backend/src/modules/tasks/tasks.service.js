const { insertTask } = require('./tasks.model');

async function addTask(data) {
  return await insertTask(data);
}

module.exports = { addTask };