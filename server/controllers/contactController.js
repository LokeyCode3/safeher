const TrustedContact = require('../models/TrustedContact');

const addContact = async (req, res) => {
  try {
    const { name, phone, email, fcmToken } = req.body;
    
    // Limit to 5 contacts
    const count = await TrustedContact.countDocuments({ userId: req.user._id });
    if (count >= 5) {
      return res.status(400).json({ message: 'Maximum 5 trusted contacts allowed.' });
    }

    const contact = await TrustedContact.create({
      userId: req.user._id,
      name,
      phone,
      email,
      fcmToken
    });

    res.status(201).json(contact);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const removeContact = async (req, res) => {
  try {
    const { contactId } = req.params;
    
    const contact = await TrustedContact.findOneAndDelete({ 
      _id: contactId, 
      userId: req.user._id 
    });

    if (!contact) {
      return res.status(404).json({ message: 'Contact not found' });
    }

    res.json({ message: 'Contact removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getContacts = async (req, res) => {
    try {
        const contacts = await TrustedContact.find({ userId: req.user._id });
        res.json(contacts);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

const updateContact = async (req, res) => {
  try {
    const { contactId } = req.params;
    const { name, phone, email } = req.body;

    const contact = await TrustedContact.findOneAndUpdate(
      { _id: contactId, userId: req.user._id },
      { name, phone, email },
      { new: true }
    );

    if (!contact) {
      return res.status(404).json({ message: 'Contact not found' });
    }

    res.json(contact);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  addContact,
  removeContact,
  getContacts,
  updateContact
};
