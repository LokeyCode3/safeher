const SOS = require('../models/SOS');
const User = require('../models/User');
const TrustedContact = require('../models/TrustedContact');
const AuditLog = require('../models/AuditLog');
const { sendSMS, sendWhatsApp } = require('../services/twilioService');
const { sendEmail } = require('../services/emailService');
const { sendPushNotification } = require('../services/pushService');

const createSOS = async (req, res) => {
  console.log('createSOS called');
  try {
    let { lat, lng } = req.body;
    console.log(`SOS Request from user ${req.user._id} at ${lat}, ${lng}`);
    
    // Check if there is already an active SOS
    const activeSOS = await SOS.findOne({ userId: req.user._id, status: 'active' });
    if (activeSOS) {
      console.warn('Active SOS already exists');
      return res.status(400).json({ message: 'An SOS session is already active.' });
    }

    const locations = [];
    if (lat !== undefined && lng !== undefined && lat !== null && lng !== null) {
        locations.push({ lat, lng });
    }

    const sos = await SOS.create({
      userId: req.user._id,
      locations: locations
    });
    console.log('SOS created:', sos._id);

    // Log SOS Creation
    try {
        await AuditLog.create({
        actionType: 'SOS_TRIGGERED',
        userId: req.user._id,
        metadata: { sosId: sos._id, location: { lat, lng } }
        });
    } catch (auditError) {
        console.error('AuditLog creation failed:', auditError);
        // Continue execution even if audit fails
    }

    // Notify Trusted Contacts
    const user = await User.findById(req.user._id);
    const contacts = await TrustedContact.find({ userId: req.user._id });
    console.log(`Found ${contacts.length} contacts for user ${user.name}`);

    if (contacts.length > 0) {
      let mapLink = "Location Unavailable";
      let messageBody = `SOS! ${user.name} needs help. Track here: http://localhost:5173/sos/${sos._id}`;
      let emailHtml = `<p>SOS! <strong>${user.name}</strong> needs help.</p><p>Track realtime: <a href="http://localhost:5173/sos/${sos._id}">SafeHer Dashboard</a></p>`;

      if (locations.length > 0) {
          mapLink = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
          messageBody = `SOS! ${user.name} needs help. Live location: ${mapLink}. Track here: http://localhost:5173/sos/${sos._id}`;
          emailHtml = `<p>SOS! <strong>${user.name}</strong> needs help.</p><p>Live location: <a href="${mapLink}">Google Maps</a></p><p>Track realtime: <a href="http://localhost:5173/sos/${sos._id}">SafeHer Dashboard</a></p>`;
      }

      // Use Promise.all to handle notifications in parallel and log results
      const notificationPromises = contacts.map(async (contact) => {
        const logs = [];

        try {
            // SMS
            if (contact.phone) {
            await sendSMS(contact.phone, messageBody);
            await sendWhatsApp(contact.phone, messageBody);
            logs.push({ channel: 'twilio', contact: contact.phone });
            }
            
            // Email
            if (contact.email) {
            await sendEmail(
                contact.email,
                `SOS Alert from ${user.name}`,
                messageBody,
                emailHtml
            );
            logs.push({ channel: 'email', contact: contact.email });
            }

            // Push Notification
            if (contact.fcmToken) {
            await sendPushNotification(
                contact.fcmToken,
                'SOS Alert!',
                `${user.name} has triggered an SOS!`,
                { sosId: sos._id.toString(), lat: (lat || '').toString(), lng: (lng || '').toString() }
            );
            logs.push({ channel: 'push', contact: contact.fcmToken });
            }
        } catch (notifyError) {
            console.error(`Failed to notify contact ${contact._id}:`, notifyError);
        }

        return logs;
      });

      const results = await Promise.all(notificationPromises);
      
      // Flatten results and log to AuditLog
      const flatLogs = results.flat();
      for (const log of flatLogs) {
        await AuditLog.create({
          actionType: 'NOTIFICATION_SENT',
          userId: req.user._id,
          channelUsed: log.channel,
          metadata: { contact: log.contact, sosId: sos._id }
        });
      }
    }

    res.status(201).json(sos);
  } catch (error) {
    console.error('Create SOS Error:', error);
    res.status(500).json({ message: error.message });
  }
};

const updateLocation = async (req, res) => {
  try {
    const { sosId, lat, lng } = req.body;
    
    const sos = await SOS.findById(sosId);
    if (!sos) {
      return res.status(404).json({ message: 'SOS session not found' });
    }

    if (sos.status !== 'active') {
        return res.status(400).json({ message: 'SOS session is not active' });
    }

    sos.locations.push({ lat, lng });
    await sos.save();

    res.json(sos);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const resolveSOS = async (req, res) => {
  try {
    const { sosId } = req.body;
    
    const sos = await SOS.findById(sosId);
    if (!sos) {
      return res.status(404).json({ message: 'SOS session not found' });
    }

    if (sos.userId.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Not authorized to resolve this SOS' });
    }

    sos.status = 'resolved';
    sos.resolvedAt = Date.now();
    await sos.save();

    // Log Resolution
    await AuditLog.create({
        actionType: 'SOS_RESOLVED',
        userId: req.user._id,
        metadata: { sosId: sos._id }
    });
    
    // Notify contacts that user is safe
    const contacts = await TrustedContact.find({ userId: req.user._id });
    const user = await User.findById(req.user._id);
    const safeMessage = `${user.name} has marked themselves as SAFE.`;
    
    contacts.forEach(contact => {
        if (contact.phone) sendSMS(contact.phone, safeMessage);
    });

    res.json(sos);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getActiveSOS = async (req, res) => {
    try {
        const sos = await SOS.findOne({ userId: req.user._id, status: 'active' });
        res.json(sos);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

const getSOSDetails = async (req, res) => {
    try {
        const sos = await SOS.findById(req.params.id).populate('userId', 'name email');
        if (!sos) {
            return res.status(404).json({ message: 'SOS session not found' });
        }
        res.json(sos);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

module.exports = {
  createSOS,
  updateLocation,
  resolveSOS,
  getActiveSOS,
  getSOSDetails
};
