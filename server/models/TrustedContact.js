const mongoose = require('mongoose');

const TrustedContactSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: true
  },
  phone: {
    type: String,
    required: true
  },
  email: {
    type: String
  },
  fcmToken: {
    type: String // Optional, for push notifications if they have the app
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Limit to 5 contacts per user is handled in the controller/logic layer
module.exports = mongoose.model('TrustedContact', TrustedContactSchema);
