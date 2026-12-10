const API = '/api';
let businesses = [];
let bookings = [];
let currentBizId = null;
let currentService = null;

async function loadAll() {
  const [bizRes, bookRes] = await Promise.all([fetch(`${API}/businesses`), fetch(`${API}/bookings`)]);
  businesses = await bizRes.json();
  bookings = await bookRes.json();
  renderBusinesses();
  renderMyBookings();
  renderDashboardSelect();
}

function showPage(page) {
  ["home","bookings","business","admin"].forEach(p => {
    document.getElementById("page-"+p).classList.toggle("hidden", p !== page);
    document.getElementById("nav-"+p).classList.toggle("active", p === page);
  });
  if (page === "bookings") renderMyBookings();
  if (page === "business") renderDashboardSelect();
}

function renderBusinesses() {
  let search = document.getElementById("searchInput").value.toLowerCase();
  let cat = document.getElementById("filterCategory").value;
  let area = document.getElementById("filterArea").value;
  let maxPrice = parseInt(document.getElementById("filterPrice").value);
  let sort = document.getElementById("sortBy").value;
  let list = businesses.filter(b => b.approved);
  list = list.filter(b => {
    let okSearch = (b.name + " " + b.service + " " + b.location).toLowerCase().includes(search);
    let okCat = cat === "all" || b.service === cat;
    let okArea = area === "all" || b.area === area;
    let okPrice = b.price <= maxPrice;
    return okSearch && okCat && okArea && okPrice;
  });
  if (sort === "low") list.sort((a,b) => a.price - b.price);
  if (sort === "high") list.sort((a,b) => b.price - a.price);
  if (sort === "rating") list.sort((a,b) => b.rating - a.rating);
  let grid = document.getElementById("businessGrid");
  if (!list.length) { grid.innerHTML = "<p>No businesses found.</p>"; return; }
  grid.innerHTML = list.map(b => `
    <div class="card" onclick="openBusiness(${b.id})">
      <img src="${b.img}">
      <div class="card-body">
        <h3>${b.name}</h3>
        <p>${b.service} • ${b.location}</p>
        <p>⭐ ${b.rating} (${b.reviewsCount} reviews)</p>
        <div class="price">From $${b.price}</div>
        <button class="btn" onclick="event.stopPropagation(); openBusiness(${b.id})">View & Book</button>
      </div>
    </div>`).join("");
}

async function openBusiness(id) {
  currentBizId = id;
  let b = businesses.find(x => x.id === id);
  document.getElementById("detailImg").src = b.img;
  document.getElementById("detailName").innerText = b.name;
  document.getElementById("detailMeta").innerText = `${b.service} • ${b.location} • ⭐ ${b.rating} • From $${b.price}`;
  document.getElementById("detailDesc").innerText = b.desc;
  document.getElementById("detailServices").innerHTML = b.services.map(s => `
    <div class="service-row"><div><b>${s.name}</b><br><small>${s.duration} • $${s.price}</small></div>
    <button class="btn" onclick="openBooking(${b.id},'${s.name}',${s.price})">Book</button></div>`).join("");
  const res = await fetch(`${API}/reviews?bizId=${id}`);
  const revs = await res.json();
  document.getElementById("detailReviews").innerHTML = revs.length ? revs.map(r => `<div class="review"><b>${r.name}</b><br>${r.text}</div>`).join("") : "<p>No reviews yet.</p>";
  document.getElementById("businessModal").style.display = "flex";
}

async function addReview() {
  let name = document.getElementById("reviewName").value;
  let text = document.getElementById("reviewText").value;
  if (!name || !text) return alert("Add name and review");
  await fetch(`${API}/reviews`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ bizId: currentBizId, name, text }) });
  document.getElementById("reviewName").value = ""; document.getElementById("reviewText").value = "";
  openBusiness(currentBizId);
}

function openBooking(bizId, serviceName, price) {
  let b = businesses.find(x => x.id === bizId);
  currentBizId = bizId; currentService = { name: serviceName, price };
  document.getElementById("bookTitle").innerText = "Book " + b.name;
  document.getElementById("bookInfo").innerText = `${serviceName} - $${price} • ${b.location}`;
  document.getElementById("businessModal").style.display = "none";
  document.getElementById("bookingModal").style.display = "flex";
}

function closeModal(id) { document.getElementById(id).style.display = "none"; }

async function confirmBooking() {
  let name = document.getElementById("custName").value;
  let phone = document.getElementById("custPhone").value;
  let date = document.getElementById("bookDate").value;
  let time = document.getElementById("bookTime").value;
  let notes = document.getElementById("bookNotes").value;
  if (!name || !phone || !date) return alert("Fill name, phone and date");
  let b = businesses.find(x => x.id === currentBizId);
  const res = await fetch(`${API}/bookings`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ bizId: b.id, bizName: b.name, bizPhone: b.phone, service: currentService.name, price: currentService.price, date, time, customerName: name, customerPhone: phone, notes }) });
  const booking = await res.json();
  document.getElementById("bookingModal").style.display = "none";
  let msg = `Hi ${b.name}, new BookZW booking! Ref: ${booking.ref}, Service: ${booking.service} $${booking.price}, Name: ${name}, Date: ${date} ${time}, Phone: ${phone}`;
  window.open(`https://wa.me/${b.phone}?text=${encodeURIComponent(msg)}`, "_blank");
  await loadAll();
  showPage("bookings");
  alert(`Booked! Reference is ${booking.ref}`);
}

function renderMyBookings() {
  document.getElementById("bookingCount").innerText = bookings.length;
  let el = document.getElementById("myBookingsList");
  if (!bookings.length) { el.innerHTML = "<div class='section'>No bookings yet.</div>"; return; }
  el.innerHTML = bookings.map(bk => `
    <div class="booking-card">
      <div><b>${bk.bizName}</b> - ${bk.service} - $${bk.price}<br><small>Ref: ${bk.ref} • ${bk.date} at ${bk.time} • ${bk.customerName}</small><br><span class="badge">${bk.status}</span></div>
      <div style="display:flex;gap:8px">
        <button class="btn btn-black" onclick="window.open('https://wa.me/${bk.bizPhone}?text=${encodeURIComponent('Hi, my booking ref is '+bk.ref)}','_blank')">WhatsApp</button>
        <button class="btn btn-red" onclick="cancelBooking(${bk.id})">Cancel</button>
      </div>
    </div>`).join("");
}

async function cancelBooking(id) {
  if (!confirm("Cancel this booking?")) return;
  await fetch(`${API}/bookings/${id}`, { method: "DELETE" });
  await loadAll();
}

async function submitBusiness() {
  let name = document.getElementById("bizName").value;
  let phone = document.getElementById("bizPhone").value;
  let price = document.getElementById("bizPrice").value;
  if (!name || !phone || !price) return alert("Fill name, phone and price");
  await fetch(`${API}/businesses`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, service: document.getElementById("bizService").value, area: document.getElementById("bizArea").value, location: document.getElementById("bizLocation").value, phone, price, desc: document.getElementById("bizDesc").value }) });
  alert("Submitted! Go to Admin to approve it.");
  await loadAll();
}

function renderDashboardSelect() {
  let sel = document.getElementById("dashSelect");
  if (!sel) return;
  sel.innerHTML = businesses.map(b => `<option value="${b.id}">${b.name} - ${b.location} ${b.approved ? "" : "(Pending)"}</option>`).join("");
  renderDashboard();
}

function renderDashboard() {
  let id = parseInt(document.getElementById("dashSelect").value);
  let list = bookings.filter(b => b.bizId === id);
  let total = list.reduce((s,b) => s + b.price, 0);
  let commission = total * 0.10;
  document.getElementById("dashStats").innerHTML = `
    <div class="stat"><small>Total Bookings</small><b>${list.length}</b></div>
    <div class="stat"><small>Total Earnings</small><b>$${total}</b></div>
    <div class="stat"><small>Commission 10%</small><b>$${commission.toFixed(2)}</b></div>
    <div class="stat"><small>You Keep</small><b>$${(total-commission).toFixed(2)}</b></div>`;
  document.getElementById("dashBookings").innerHTML = list.length ? list.map(b => `
    <div class="booking-card"><div><b>${b.service} - $${b.price}</b><br><small>${b.customerName} • ${b.date} ${b.time} • Ref ${b.ref} • ${b.status}</small></div>
    <div><button class="btn" onclick="updateBooking(${b.id},'Completed')">Mark Completed</button></div></div>`).join("") : "<p>No bookings yet.</p>";
}

async function updateBooking(id, status) {
  await fetch(`${API}/bookings/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
  await loadAll();
  renderDashboard();
}

async function unlockAdmin() {
  if (document.getElementById("adminPass").value !== "admin123") return alert("Wrong password. Demo is admin123");
  document.getElementById("adminContent").classList.remove("hidden");
  const res = await fetch(`${API}/stats`);
  const stats = await res.json();
  document.getElementById("adminStats").innerHTML = `
    <div class="stat"><small>Businesses</small><b>${stats.businesses}</b></div>
    <div class="stat"><small>Bookings</small><b>${stats.bookings}</b></div>
    <div class="stat"><small>Total Value</small><b>$${stats.totalValue}</b></div>
    <div class="stat"><small>Commission</small><b>$${stats.commission.toFixed(2)}</b></div>`;
  let pending = businesses.filter(b => !b.approved);
  document.getElementById("pendingList").innerHTML = pending.length ? pending.map(b => `
    <div class="booking-card"><div><b>${b.name}</b> - ${b.service} - ${b.location}</div>
    <div><button class="btn" onclick="approveBiz(${b.id})">Approve</button> <button class="btn btn-red" onclick="deleteBiz(${b.id})">Reject</button></div></div>`).join("") : "<p>No pending.</p>";
  document.getElementById("allBizList").innerHTML = businesses.map(b => `
    <div class="booking-card"><div><b>${b.name}</b> - ${b.service} - ${b.location}</div>
    <div><span class="badge">${b.approved ? "Approved" : "Pending"}</span> <button class="btn btn-red" onclick="deleteBiz(${b.id})">Delete</button></div></div>`).join("");
}

async function approveBiz(id) {
  await fetch(`${API}/businesses/${id}/approve`, { method: "PUT" });
  await loadAll(); unlockAdmin();
}
async function deleteBiz(id) {
  if (!confirm("Delete this business?")) return;
  await fetch(`${API}/businesses/${id}`, { method: "DELETE" });
  await loadAll(); unlockAdmin();
}

loadAll();