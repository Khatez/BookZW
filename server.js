const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const app = express();
const PORT = process.env.PORT || 3000;
const DB_FILE = path.join(__dirname, 'data.json');
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
const seedBusinesses = [
  { id: 1, name: "Fresh Cutz - Avondale", service: "Barber", area: "Harare", location: "Shop 3, Avondale Shopping Centre, King George Road, Avondale, Harare", price: 8, rating: 4.9, reviewsCount: 214, phone: "263771234567", img: "/images/fresh-cutz.jpg", desc: "Clean fades, sharp line-ups, beard shape. Open Mon-Sat 8am-7pm, Sun 9am-3pm.", approved: true, services: [{ name: "Haircut + Fade", price: 8, duration: "30 min" }, { name: "Cut + Beard Shape", price: 12, duration: "45 min" }, { name: "Kids Cut (Under 12)", price: 6, duration: "25 min" }] },
  { id: 2, name: "Braids by Tanya", service: "Braids", area: "Harare", location: "Borrowdale Village, 1 Borrowdale Road, Borrowdale, Harare", price: 25, rating: 4.8, reviewsCount: 156, phone: "263772345678", img: "/images/braids-tanya.jpg", desc: "Knotless, boho, stitch braids. Hair included. Open Mon-Sat 8am-6pm.", approved: true, services: [{ name: "Knotless Braids (Hair Incl.)", price: 25, duration: "3 hrs" }, { name: "Boho Braids", price: 35, duration: "4 hrs" }, { name: "Stitch Braids", price: 20, duration: "2 hrs" }] },
  { id: 3, name: "Glow Nails - CBD", service: "Nails", area: "Harare", location: "Jason Moyo Avenue, Cnr First Street, CBD, Harare - 2nd Floor, Gloria House", price: 15, rating: 4.7, reviewsCount: 98, phone: "263773456789", img: "/images/glow-nails.jpg", desc: "Acrylics, gel, manicure, pedicure. Open Mon-Sat 8:30am-6pm.", approved: true, services: [{ name: "Acrylic Full Set", price: 15, duration: "1 hr" }, { name: "Gel Manicure", price: 10, duration: "45 min" }, { name: "Pedicure + Gel", price: 18, duration: "1 hr" }] },
  { id: 4, name: "Glam by Rue - Waterfalls", service: "Makeup", area: "Harare", location: "Mainway Meadows, Waterfalls, Harare", price: 30, rating: 5.0, reviewsCount: 87, phone: "263774567890", img: "/images/glam-rue.jpg", desc: "Soft glam, bridal, photoshoot glam. Lashes included. Open Tue-Sun 9am-6pm.", approved: true, services: [{ name: "Soft Glam", price: 30, duration: "1 hr" }, { name: "Bridal Glam", price: 60, duration: "1.5 hrs" }, { name: "Photoshoot Glam", price: 40, duration: "1 hr" }] },
  { id: 5, name: "Sharp Fade House - Highfield", service: "Barber", area: "Harare", location: "Highfield Shopping Centre, Highfield Road, Highfield, Harare", price: 5, rating: 4.8, reviewsCount: 320, phone: "263775678901", img: "/images/sharp-fade.jpg", desc: "Best value fade in Harare. Open Mon-Sun 7:30am-7pm.", approved: true, services: [{ name: "Fade", price: 5, duration: "25 min" }, { name: "Fade + Dye", price: 10, duration: "40 min" }, { name: "Beard Trim", price: 3, duration: "15 min" }] },
  { id: 6, name: "Luxe Braids - Bulawayo", service: "Braids", area: "Bulawayo", location: "Jason Moyo Street, CBD, Bulawayo", price: 20, rating: 4.9, reviewsCount: 142, phone: "263776789012", img: "/images/luxe-bulawayo.jpg", desc: "Neat, long-lasting braids. Hair included. Open Mon-Sat 8am-6pm.", approved: true, services: [{ name: "Knotless Braids", price: 20, duration: "3 hrs" }, { name: "Passion Twists", price: 22, duration: "2.5 hrs" }] },
  { id: 7, name: "The Cut Lounge - Newlands", service: "Barber", area: "Harare", location: "Newlands Shopping Centre, Cambridge Road, Newlands, Harare", price: 12, rating: 4.9, reviewsCount: 189, phone: "263777890123", img: "/images/cut-lounge.jpg", desc: "Premium lounge. Coffee while you wait, hot towel included. Open Mon-Sat 9am-8pm.", approved: true, services: [{ name: "Premium Cut + Wash", price: 12, duration: "40 min" }, { name: "Cut + Facial + Beard", price: 20, duration: "1 hr" }] },
  { id: 8, name: "Kulture Braids - Belvedere", service: "Braids", area: "Harare", location: "Belvedere Shopping Centre, Belvedere Road, Belvedere, Harare", price: 18, rating: 4.8, reviewsCount: 201, phone: "263778901234", img: "/images/kulture-braids.jpg", desc: "Boho, goddess, cornrows. Kids braids available. Open Mon-Sat 8am-6pm.", approved: true, services: [{ name: "Goddess Braids", price: 28, duration: "3.5 hrs" }, { name: "Cornrows", price: 12, duration: "1.5 hrs" }, { name: "Kids Braids", price: 10, duration: "1 hr" }] },
  { id: 9, name: "Nail Bar - Borrowdale Village", service: "Nails", area: "Harare", location: "Borrowdale Village, Borrowdale Road, Borrowdale, Harare", price: 18, rating: 4.9, reviewsCount: 176, phone: "263779012345", img: "/images/nail-bar.jpg", desc: "Luxury nail bar. Chrome, cat-eye, 3D art. Open Mon-Sun 9am-7pm.", approved: true, services: [{ name: "Luxury Acrylic Set", price: 18, duration: "1 hr 15 min" }, { name: "Chrome / Cat-Eye", price: 22, duration: "1 hr 15 min" }, { name: "Manicure + Pedicure Combo", price: 25, duration: "1 hr 30 min" }] },
  { id: 10, name: "House of Glam - Mount Pleasant", service: "Makeup", area: "Harare", location: "Arundel Village, Mount Pleasant Road, Mount Pleasant, Harare", price: 35, rating: 4.9, reviewsCount: 134, phone: "263780123456", img: "/images/house-glam.jpg", desc: "Full glam studio for weddings, graduations, birthdays. Open Mon-Sun 8am-7pm.", approved: true, services: [{ name: "Full Glam + Lashes", price: 35, duration: "1 hr 15 min" }, { name: "Matric / Grad Glam", price: 45, duration: "1 hr 30 min" }] }
];
function loadDB() {
  if (!fs.existsSync(DB_FILE)) {
    const initial = { businesses: seedBusinesses, bookings: [], reviews: [
      { id: 1, bizId: 1, name: "Tino", text: "Best fade I have had. No waiting, I booked at 11 and was done by 11:30." },
      { id: 2, bizId: 2, name: "Chiedza", text: "Tanya is so neat and fast. My knotless lasted 5 weeks." },
      { id: 3, bizId: 3, name: "Rudo", text: "Very clean shop in CBD. My acrylics still perfect after 2 weeks." },
      { id: 4, bizId: 7, name: "Farai", text: "Premium feeling. Hot towel and coffee, worth the $12." },
      { id: 5, bizId: 9, name: "Nyasha", text: "Best nail art in Borrowdale. Showed a picture and they did it exactly." }
    ]};
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2));
    return initial;
  }
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
}
function saveDB(data) { fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2)); }
app.get('/api/businesses', (req, res) => { const db = loadDB(); res.json(db.businesses); });
app.post('/api/businesses', (req, res) => { const db = loadDB(); const b = req.body; const newBiz = { id: Date.now(), name: b.name, service: b.service, area: b.area, location: b.location || b.area, price: Number(b.price), rating: 5.0, reviewsCount: 0, phone: b.phone, img: "/images/fresh-cutz.jpg", desc: b.desc || "New business on BookZW.", approved: false, services: [{ name: "Main Service", price: Number(b.price), duration: "1 hr" }] }; db.businesses.push(newBiz); saveDB(db); res.json(newBiz); });
app.put('/api/businesses/:id/approve', (req, res) => { const db = loadDB(); const biz = db.businesses.find(x => x.id == req.params.id); if (biz) biz.approved = true; saveDB(db); res.json(biz); });
app.delete('/api/businesses/:id', (req, res) => { let db = loadDB(); db.businesses = db.businesses.filter(x => x.id != req.params.id); saveDB(db); res.json({ ok: true }); });
app.get('/api/bookings', (req, res) => { const db = loadDB(); res.json(db.bookings); });
app.post('/api/bookings', (req, res) => { const db = loadDB(); const b = req.body; const booking = { id: Date.now(), ref: "BZ" + Math.floor(1000 + Math.random() * 9000), bizId: Number(b.bizId), bizName: b.bizName, bizPhone: b.bizPhone, service: b.service, price: Number(b.price), date: b.date, time: b.time, customerName: b.customerName, customerPhone: b.customerPhone, notes: b.notes || "", status: "Pending" }; db.bookings.push(booking); saveDB(db); res.json(booking); });
app.put('/api/bookings/:id', (req, res) => { const db = loadDB(); const bk = db.bookings.find(x => x.id == req.params.id); if (bk) bk.status = req.body.status; saveDB(db); res.json(bk); });
app.delete('/api/bookings/:id', (req, res) => { let db = loadDB(); db.bookings = db.bookings.filter(x => x.id != req.params.id); saveDB(db); res.json({ ok: true }); });
app.get('/api/reviews', (req, res) => { const db = loadDB(); if (req.query.bizId) return res.json(db.reviews.filter(r => r.bizId == req.query.bizId)); res.json(db.reviews); });
app.post('/api/reviews', (req, res) => { const db = loadDB(); const r = { id: Date.now(), bizId: Number(req.body.bizId), name: req.body.name, text: req.body.text }; db.reviews.push(r); saveDB(db); res.json(r); });
app.get('/api/stats', (req, res) => { const db = loadDB(); const totalValue = db.bookings.reduce((s, b) => s + b.price, 0); res.json({ businesses: db.businesses.length, bookings: db.bookings.length, totalValue, commission: totalValue * 0.10 }); });
app.listen(PORT, () => { console.log(`BookZW backend running on http://localhost:${PORT}`); });