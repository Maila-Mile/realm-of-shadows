// Usage: npm run seed
// Replaces every character in the database with the starter set below.
require('dns').setServers(['8.8.8.8', '1.1.1.1']);
require('dotenv').config();
const mongoose = require('mongoose');
const Character = require('./models/Character');
const characters = require('./data/characters');

(async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 });
    await Character.deleteMany({});
    await Character.insertMany(characters);
    console.log(`Seeded ${characters.length} characters.`);
  } catch (err) {
    console.error('Seeding failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();
