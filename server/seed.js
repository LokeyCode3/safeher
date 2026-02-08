const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const TrustedContact = require('./models/TrustedContact');
const IncidentReport = require('./models/IncidentReport');

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected');

    // Clear existing data
    await User.deleteMany({});
    await TrustedContact.deleteMany({});
    await IncidentReport.deleteMany({});

    // Create User
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);

    const user = await User.create({
      name: 'Jane Doe',
      email: 'jane@example.com',
      password: hashedPassword
    });

    console.log(`User created: ${user.email}`);

    // Create Trusted Contacts
    await TrustedContact.create([
      {
        userId: user._id,
        name: 'Mom',
        phone: '+1234567890',
        email: 'mom@example.com'
      },
      {
        userId: user._id,
        name: 'Best Friend',
        phone: '+0987654321',
        email: 'friend@example.com'
      }
    ]);

    console.log('Trusted Contacts created');

    // Create Incident Reports (NYC Area)
    await IncidentReport.create([
      {
        userId: user._id,
        location: { lat: 40.7128, lng: -74.0060, address: 'City Hall Park' },
        severity: 'low',
        description: 'Street lights not working'
      },
      {
        userId: user._id,
        location: { lat: 40.7580, lng: -73.9855, address: 'Times Square' },
        severity: 'medium',
        description: 'Aggressive behavior reported'
      },
      {
        userId: user._id,
        location: { lat: 40.7829, lng: -73.9654, address: 'Central Park' },
        severity: 'high',
        description: 'Suspicious activity observed'
      }
    ]);

    console.log('Incident Reports created');

    console.log('Database Seeded Successfully');
    process.exit();
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedData();
