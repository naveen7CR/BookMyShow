require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const session = require('express-session');
const cors = require('cors');
const passport = require('./config/passport');

const authRoutes = require('./routes/authRoutes');
const showRoutes = require('./routes/showRoutes');
const bookingRoutes = require('./routes/bookingRoutes');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.set('io', io);
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Session (OAuth ke liye)
app.use(session({
    secret: process.env.JWT_SECRET,
    resave: false,
    saveUninitialized: true
}));
app.use(passport.initialize());
app.use(passport.session());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/shows', showRoutes);
app.use('/api/bookings', bookingRoutes);

app.get('/', (req, res) => res.json({ message: 'Book My Show API running' }));

// Socket.IO
// Socket.IO Real-time Chat Setup
const chatHistory = {}; // Memory mein chat save karne ke liye { showId: [messages] }

io.on('connection', (socket) => {
    console.log('🔌 Connected:', socket.id);

    socket.on('joinRoom', ({ showId, username }) => {
        // Agar pehle kisi aur room mein tha, toh usko chhod do
        if (socket.currentRoom) {
            socket.leave(socket.currentRoom);
        }

        // Naye room join karo
        socket.join(`show_${showId}`);
        socket.currentRoom = `show_${showId}`;
        socket.username = username;

        // Purani chat history bhejo agar available hai
        if (chatHistory[showId]) {
            socket.emit('chatHistory', chatHistory[showId]);
        } else {
            chatHistory[showId] = []; // Initialize empty
            socket.emit('chatHistory', []);
        }

        // Sabko batao ki naya user aaya hai
        io.to(`show_${showId}`).emit('systemMessage', `${username} joined the chat`);
    });

    socket.on('chatMessage', ({ username, message, showId, time }) => {
        const newMessage = { username, message, time };

        // Message ko memory mein save karo
        if (chatHistory[showId]) {
            chatHistory[showId].push(newMessage);
        } else {
            chatHistory[showId] = [newMessage];
        }

        // Room ke sabhi logon ko message bhejo
        io.to(`show_${showId}`).emit('chatMessage', newMessage);
    });

    socket.on('disconnect', () => {
        console.log('❌ Disconnected:', socket.id);
        // Agar user chat mein tha, toh sabko batao
        if (socket.currentRoom && socket.username) {
            io.to(socket.currentRoom).emit('systemMessage', `${socket.username} left the chat`);
        }
    });
});
// DB connect
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log('✅ MongoDB connected');
        server.listen(process.env.PORT, () => {
            console.log(`🚀 Server: http://localhost:${process.env.PORT}`);
        });
    })
    .catch(err => console.error('❌ DB error:', err.message));