const express = require('express');
const router = express.Router();
const { addContact, removeContact, getContacts, updateContact } = require('../controllers/contactController');
const { protect } = require('../middleware/authMiddleware');
const { validate, contactSchema } = require('../middleware/validation');

router.route('/')
  .get(protect, getContacts)
  .post(protect, validate(contactSchema), addContact);

router.route('/:contactId')
  .put(protect, validate(contactSchema), updateContact)
  .delete(protect, removeContact);

module.exports = router;
