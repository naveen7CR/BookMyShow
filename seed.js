require('dotenv').config();
const mongoose = require('mongoose');
const Show = require('./models/Show');
const User = require('./models/User');
const bcrypt = require('bcryptjs');

const movies = [
    { title: "Jawan", description: "A high-octane action thriller.", venue: "PVR Icon, Delhi", date: new Date("2026-12-10T18:00:00"), totalSeats: 150, availableSeats: 150, price: 350 },
    { title: "Pathaan", description: "An action-packed spy thriller.", venue: "INOX Nehru Place", date: new Date("2026-12-11T20:00:00"), totalSeats: 200, availableSeats: 200, price: 400 },
    { title: "Animal", description: "A gripping tale of a father-son relationship.", venue: "Cinepolis, Gurgaon", date: new Date("2026-12-12T16:30:00"), totalSeats: 120, availableSeats: 120, price: 300 },
    { title: "Dunki", description: "A comedic drama about illegal immigration.", venue: "PVR Select Citywalk", date: new Date("2026-12-13T19:00:00"), totalSeats: 180, availableSeats: 180, price: 250 },
    { title: "Fighter", description: "Aerial action drama.", venue: "INOX Gurgaon", date: new Date("2026-12-14T21:00:00"), totalSeats: 100, availableSeats: 100, price: 450 },
    { title: "Shershaah", description: "Biographical war film.", venue: "PVR Saket", date: new Date("2026-12-15T17:00:00"), totalSeats: 150, availableSeats: 150, price: 200 }
];

async function seedDB() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("DB Connected for Seeding...");

        // Admin user banao
        let admin = await User.findOne({ email: 'admin@bookmyshow.com' });
        if (!admin) {
            const hashed = await bcrypt.hash('admin123', 10);
            admin = await User.create({ name: 'Admin', email: 'admin@bookmyshow.com', password: hashed, role: 'admin' });
            console.log("Admin User Created: admin@bookmyshow.com / admin123");
        }

        // Purani shows delete karo aur nayi daalo
        await Show.deleteMany({});
        const createdShows = await Show.insertMany(movies.map(m => ({ ...m, createdBy: admin._id })));

        console.log(`${createdShows.length} Movies/Shows inserted successfully!`);
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

seedDB();