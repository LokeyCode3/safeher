const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  // We are moving Trusted Contacts to a separate model, 
  // but keeping this for backward compatibility or simple embedding if needed.
  // For this update, we will rely on the TrustedContact model.
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('User', UserSchema);
