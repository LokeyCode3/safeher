import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Trash2, Plus, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

const Contacts = () => {
  const [contacts, setContacts] = useState([]);
  const [newContact, setNewContact] = useState({ name: '', phone: '', email: '', fcmToken: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchContacts();
  }, []);

  const fetchContacts = async () => {
    try {
      const res = await api.get('/contacts');
      setContacts(res.data);
    } catch (error) {
      console.error('Error fetching contacts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddContact = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      const res = await api.post('/contacts', newContact);
      // Backend now returns the created contact object, not the full list
      setContacts([...contacts, res.data]); 
      setNewContact({ name: '', phone: '', email: '', fcmToken: '' });
    } catch (error) {
      console.error('Error adding contact:', error);
      setError(error.response?.data?.message || 'Failed to add contact');
    }
  };

  const handleRemoveContact = async (id) => {
    try {
      await api.delete(`/contacts/${id}`);
      // Filter locally since backend returns a success message
      setContacts(contacts.filter(c => c._id !== id));
    } catch (error) {
      console.error('Error removing contact:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-md mx-auto">
        <header className="flex items-center gap-4 mb-6">
            <Link to="/" className="text-gray-600"><ArrowLeft /></Link>
            <h1 className="text-xl font-bold text-gray-800">Trusted Contacts</h1>
        </header>

        {error && <div className="bg-red-100 text-red-700 p-2 rounded mb-4">{error}</div>}

        <form onSubmit={handleAddContact} className="bg-white p-4 rounded-lg shadow mb-6 space-y-3">
          <h2 className="font-semibold text-gray-700">Add New Contact</h2>
          <input
            type="text"
            placeholder="Name"
            className="w-full p-2 border rounded"
            value={newContact.name}
            onChange={(e) => setNewContact({ ...newContact, name: e.target.value })}
            required
          />
          <input
            type="tel"
            placeholder="Phone (e.g., +1234567890)"
            className="w-full p-2 border rounded"
            value={newContact.phone}
            onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })}
            required
          />
          <input
            type="email"
            placeholder="Email (Optional)"
            className="w-full p-2 border rounded"
            value={newContact.email}
            onChange={(e) => setNewContact({ ...newContact, email: e.target.value })}
          />
          <button type="submit" className="w-full bg-green-500 text-white py-2 rounded flex items-center justify-center gap-2 hover:bg-green-600">
            <Plus size={18} /> Add Contact
          </button>
        </form>

        <div className="space-y-3">
          {loading ? <p>Loading...</p> : contacts.map((contact) => (
            <div key={contact._id} className="bg-white p-4 rounded-lg shadow flex justify-between items-center">
              <div>
                <p className="font-bold text-gray-800">{contact.name}</p>
                <p className="text-sm text-gray-600">{contact.phone}</p>
                {contact.email && <p className="text-xs text-gray-500">{contact.email}</p>}
              </div>
              <button onClick={() => handleRemoveContact(contact._id)} className="text-red-500 hover:text-red-700">
                <Trash2 size={20} />
              </button>
            </div>
          ))}
          {!loading && contacts.length === 0 && (
              <p className="text-center text-gray-500">No contacts added yet.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Contacts;
