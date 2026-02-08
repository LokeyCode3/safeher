const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const connectDB = require('./config/db');

dotenv.config();

connectDB();

const app = express();
const server = http.createServer(app);

// Middleware
app.use(cors());
app.use(express.json());

// Socket.IO Setup
const io = new Server(server, {
  cors: {
    origin: "*", // Allow all for development
    methods: ["GET", "POST"]
  }
});

// Socket.IO Logic
io.on('connection', (socket) => {
  console.log('New client connected:', socket.id);

  // Join a room for a specific SOS session
  socket.on('join_sos', (sosId) => {
    socket.join(sosId);
    console.log(`Socket ${socket.id} joined SOS room: ${sosId}`);
  });

  // Receive location update and broadcast to room
  socket.on('send_location', (data) => {
    // data: { sosId, location: { lat, lng }, timestamp }
    io.to(data.sosId).emit('receive_location', data);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Routes (Placeholder for now)
app.get('/', (req, res) => {
  res.send('SafeHer API is running');
});

// Define Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/sos', require('./routes/sosRoutes'));
app.use('/api/reports', require('./routes/reportRoutes'));
app.use('/api/contacts', require('./routes/contactRoutes'));

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
