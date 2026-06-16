const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, '../data/retoC.json');

function readData() {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    throw new Error(`Error reading data file: ${err.message}`);
  }
}

function writeData(data) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    throw new Error(`Error writing data file: ${err.message}`);
  }
}

module.exports = { readData, writeData };
