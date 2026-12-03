const Booking = require('../models/Booking');
const Show = require('../models/Show');
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

exports.bookTicket = async (req, res) => {
    try {
        const { showId, seats } = req.body;
        const show = await Show.findById(showId);
        if (!show) return res.status(404).json({ message: 'Show not found' });

        if (show.availableSeats < seats)
            return res.status(400).json({ message: 'Not enough seats' });

        // Seat kam karo
        show.availableSeats -= seats;
        await show.save();

        const bookingRef = 'BMS' + Date.now();
        const booking = await Booking.create({
            user: req.user.id,
            show: showId,
            seats,
            totalAmount: seats * show.price,
            bookingRef
        });

        // Email bhejo
        try {
            await transporter.sendMail({
                from: process.env.EMAIL_USER,
                to: req.user.email,
                subject: 'Booking Confirmed - Book My Show',
                html: `
          <h2>Booking Confirmed 🎉</h2>
          <p><b>Ref:</b> ${bookingRef}</p>
          <p><b>Show:</b> ${show.title}</p>
          <p><b>Venue:</b> ${show.venue}</p>
          <p><b>Date:</b> ${new Date(show.date).toLocaleString()}</p>
          <p><b>Seats:</b> ${seats}</p>
          <p><b>Total:</b> ₹${booking.totalAmount}</p>
        `
            });
        } catch (emailErr) {
            console.log('Email failed:', emailErr.message);
        }

        // Socket.IO se real-time update
        const io = req.app.get('io');
        io.emit('seatUpdate', { showId, availableSeats: show.availableSeats });

        res.status(201).json({ message: 'Booking confirmed', booking });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.myBookings = async (req, res) => {
    const bookings = await Booking.find({ user: req.user.id }).populate('show');
    res.json(bookings);
};