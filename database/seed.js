'use strict';

require('dotenv').config();
const mongoose = require('mongoose');
const Category = require('../src/models/Category');
const User = require('../src/models/User');
const logger = require('../src/utils/logger');

const categories = [
  { name: 'Technology', description: 'Latest in tech, software, and innovation' },
  { name: 'Business', description: 'Business strategy, entrepreneurship, and markets' },
  { name: 'Finance', description: 'Personal finance, investing, and economics' },
  { name: 'Leadership', description: 'Management, culture, and leadership insights' },
  { name: 'Lifestyle', description: 'Health, wellness, travel, and lifestyle' },
];

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/contenthub_cms');
  logger.info('Connected to MongoDB. Seeding...');

  await Category.deleteMany({});
  const createdCats = await Category.insertMany(categories);
  logger.info(`Seeded ${createdCats.length} categories.`);

  const adminExists = await User.findOne({ email: 'admin@contenthub.com' });
  if (!adminExists) {
    await User.create({
      email: 'admin@contenthub.com',
      passwordHash: 'Admin@1234',
      displayName: 'ContentHub Admin',
      role: 'admin',
    });
    logger.info('Admin user created: admin@contenthub.com / Admin@1234');
  }

  await mongoose.disconnect();
  logger.info('Seeding complete.');
}

seed().catch((err) => { logger.error(err); process.exit(1); });
