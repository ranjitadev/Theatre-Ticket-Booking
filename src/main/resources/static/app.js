const API_URL = '/api/v1/theatre-bookings';

function openView(viewName) {
    document.querySelectorAll('.view-panel').forEach(p => p.classList.remove('active'));
    document.getElementById(`panel-${viewName}`).classList.add('active');
    if (viewName === 'display') loadAllBookings();
}

function goHome() {
    resetForm();
    document.querySelectorAll('.view-panel').forEach(p => p.classList.remove('active'));
    document.getElementById('panel-home').classList.add('active');
}

function attachStrictLettersOnlyFilter(inputEl) {
    if (!inputEl) return;

    inputEl.addEventListener('keydown', (event) => {
        const allowedKeys = ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab'];
        if (allowedKeys.includes(event.key) || event.ctrlKey || event.metaKey) {
            return;
        }
        if (!/^[A-Za-z]$/.test(event.key)) {
            event.preventDefault();
        }
    });

    inputEl.addEventListener('beforeinput', (event) => {
        if (event.data && !/^[A-Za-z]+$/.test(event.data)) {
            event.preventDefault();
        }
    });

    inputEl.addEventListener('input', () => {
        const cleaned = inputEl.value.replace(/[^A-Za-z]/g, '');
        if (inputEl.value !== cleaned) {
            inputEl.value = cleaned;
        }
    });
}

function attachLettersOnlyFilter(inputEl) {
    if (!inputEl) return;

    inputEl.addEventListener('beforeinput', (event) => {
        if (event.data && !/^[A-Za-z ]+$/.test(event.data)) {
            event.preventDefault();
        }
    });

    inputEl.addEventListener('input', () => {
        const cleaned = inputEl.value.replace(/[^A-Za-z ]+/g, '');
        if (inputEl.value !== cleaned) {
            inputEl.value = cleaned;
        }
    });
}

function attachPositiveIntFilter(inputEl) {
    if (!inputEl) return;

    inputEl.addEventListener('keydown', (event) => {
        if (['-', '+', '.', 'e', 'E'].includes(event.key)) {
            event.preventDefault();
        }
    });

    inputEl.addEventListener('beforeinput', (event) => {
        if (event.data && !/^[0-9]+$/.test(event.data)) {
            event.preventDefault();
        }
    });

    inputEl.addEventListener('input', () => {
        const cleaned = inputEl.value.replace(/[^0-9]/g, '').replace(/^0+/, '');
        if (inputEl.value !== cleaned) {
            inputEl.value = cleaned;
        }
    });
}

attachStrictLettersOnlyFilter(document.getElementById('customerName'));
attachLettersOnlyFilter(document.getElementById('repMovie'));
attachLettersOnlyFilter(document.getElementById('repCustomer'));
attachPositiveIntFilter(document.getElementById('searchIdInput'));

document.getElementById('customerName').addEventListener('change', async function () {
    const nameToSearch = this.value.trim();
    if (!nameToSearch || document.getElementById('bookingId').value) return;

    try {
        const params = new URLSearchParams({ customerName: nameToSearch });
        const res = await fetch(`${API_URL}/reports/customer?${params.toString()}`);
        if (res.ok) {
            const bookings = await res.json();
            if (bookings.length > 0) {
                const last = bookings[bookings.length - 1];
                document.getElementById('movieName').value = last.movieName || 'Avatar: The Way of Water';
                document.getElementById('showDate').value = last.showDate || new Date().toISOString().split('T')[0];
                document.getElementById('showTime').value = last.showTime || '19:00';
                document.getElementById('seatsBooked').value = last.seatsBooked || 2;
                if (last.ticketPrice && document.getElementById('ticketPrice')) {
                    document.getElementById('ticketPrice').value = String(last.ticketPrice);
                }
                return;
            }
        }
    } catch (e) {
        console.error('Autofill lookup error:', e);
    }

    document.getElementById('movieName').value = 'Avatar: The Way of Water';
    document.getElementById('showDate').value = new Date().toISOString().split('T')[0];
    document.getElementById('showTime').value = '19:00';
    document.getElementById('seatsBooked').value = 2;
    if (document.getElementById('ticketPrice') && !document.getElementById('ticketPrice').value) {
        document.getElementById('ticketPrice').value = '200';
    }
});

document.getElementById('bookingForm').addEventListener('submit', async function (e) {
    e.preventDefault();
    const id = document.getElementById('bookingId').value;
    const customerName = document.getElementById('customerName').value.trim();
    const seats = parseInt(document.getElementById('seatsBooked').value, 10);
    const time = document.getElementById('showTime').value.trim();
    const priceEl = document.getElementById('ticketPrice');
    const ticketPrice = priceEl ? Number(priceEl.value) : undefined;

    if (!/^[A-Za-z]+$/.test(customerName)) {
        return alert('Customer name must contain only A-Z and a-z letters.');
    }
    if (priceEl && (!ticketPrice || ticketPrice <= 0)) {
        return alert('Please select a ticket price.');
    }
    if (!seats || seats <= 0) {
        return alert('Seats booked must be greater than 0.');
    }
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
        return alert('Show time must be in HH:mm format (e.g., 19:00).');
    }

    const payload = {
        customerName: customerName,
        movieName: document.getElementById('movieName').value,
        showDate: document.getElementById('showDate').value,
        showTime: time,
        seatsBooked: seats
    };

    if (priceEl) {
        payload.ticketPrice = ticketPrice;
    }

    const method = id ? 'PUT' : 'POST';
    const url = id ? `${API_URL}/${id}` : API_URL;

    const res = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });

    if (res.ok) {
        alert(id ? 'Booking Updated Successfully!' : 'Booking Created Successfully!');
        resetForm();
        openView('display');
    } else {
        const err = await res.json().catch(() => null);
        alert(err?.error || `Operation failed (${res.status}).`);
    }
});

async function loadAllBookings() {
    const res = await fetch(API_URL);
    if (!res.ok) return alert('Failed to load bookings.');
    const data = await res.json();
    const tbody = document.getElementById('displayTableBody');
    tbody.innerHTML = '';

    if (data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-center">No records found</td></tr>';
        return;
    }

    data.forEach(b => {
        const safeCustomer = String(b.customerName || '').replace(/'/g, "\\'");
        const safeMovie = String(b.movieName || '').replace(/'/g, "\\'");
        const safeDate = String(b.showDate || '').replace(/'/g, "\\'");
        const safeTime = String(b.showTime || '').replace(/'/g, "\\'");
        const priceVal = b.ticketPrice ?? '';

        tbody.innerHTML += `<tr>
            <td>${b.bookingID}</td>
            <td>${b.customerName}</td>
            <td>${b.movieName}</td>
            <td>${b.showDate}</td>
            <td>${b.showTime}</td>
            <td>${b.seatsBooked}</td>
            <td>${b.totalAmount}</td>
            <td>
                <button class="btn btn-warning btn-sm me-1" onclick="setupEdit(${b.bookingID}, '${safeCustomer}', '${safeMovie}', '${safeDate}', '${safeTime}', ${b.seatsBooked}, '${priceVal}')">Edit</button>
                <button class="btn btn-danger btn-sm" onclick="deleteBooking(${b.bookingID})">Delete</button>
            </td>
        </tr>`;
    });
}

async function fetchById() {
    const rawVal = document.getElementById('searchIdInput').value.trim();
    const id = Number(rawVal);
    if (!rawVal || !Number.isInteger(id) || id <= 0) {
        return alert('Please enter a valid positive Booking ID (1 or greater).');
    }

    const res = await fetch(`${API_URL}/${id}`);
    const div = document.getElementById('singleResult');

    if (res.ok) {
        const b = await res.json();
        div.innerHTML = `<div class="border rounded p-3 bg-light">
            <p class="mb-1"><strong>ID:</strong> ${b.bookingID}</p>
            <p class="mb-1"><strong>Customer:</strong> ${b.customerName}</p>
            <p class="mb-1"><strong>Movie:</strong> ${b.movieName}</p>
            <p class="mb-1"><strong>Date & Time:</strong> ${b.showDate} at ${b.showTime}</p>
            <p class="mb-1"><strong>Seats Booked:</strong> ${b.seatsBooked}</p>
            <p class="mb-0"><strong>Total Amount:</strong> ₹${b.totalAmount}</p>
        </div>`;
    } else {
        div.innerHTML = `<p class="text-danger fw-bold">Booking ID not found (${res.status}).</p>`;
    }
}

async function deleteBooking(id) {
    if (confirm(`Are you sure you want to cancel booking ID ${id}?`)) {
        const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        if (res.ok) {
            alert('Booking Cancelled Successfully!');
            loadAllBookings();
        } else {
            alert(`Failed to cancel booking (${res.status}).`);
        }
    }
}

async function searchReport(type) {
    let endpoint = '';
    let params;

    if (type === 'date') {
        const val = document.getElementById('repDate').value;
        if (!val) return alert('Select date');
        endpoint = 'date';
        params = new URLSearchParams({ showDate: val });
    } else if (type === 'movie') {
        const val = document.getElementById('repMovie').value.trim();
        if (!val) return alert('Enter movie name');
        if (!/^[A-Za-z ]+$/.test(val)) return alert('Please enter letters and spaces only.');
        endpoint = 'movie';
        params = new URLSearchParams({ movieName: val });
    } else if (type === 'customer') {
        const val = document.getElementById('repCustomer').value.trim();
        if (!val) return alert('Enter customer name');
        if (!/^[A-Za-z ]+$/.test(val)) return alert('Please enter letters and spaces only.');
        endpoint = 'customer';
        params = new URLSearchParams({ customerName: val });
    }

    const res = await fetch(`${API_URL}/reports/${endpoint}?${params.toString()}`);
    if (!res.ok) return alert('Failed to fetch report.');
    const data = await res.json();
    const tbody = document.getElementById('reportsTableBody');
    tbody.innerHTML = '';

    if (data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center">No matching records found</td></tr>';
        return;
    }

    data.forEach(b => {
        tbody.innerHTML += `<tr>
            <td>${b.bookingID}</td>
            <td>${b.customerName}</td>
            <td>${b.movieName}</td>
            <td>${b.showDate}</td>
            <td>${b.showTime}</td>
            <td>${b.seatsBooked}</td>
            <td>${b.totalAmount}</td>
        </tr>`;
    });
}

function setupEdit(id, customer, movie, date, time, seats, ticketPrice = '') {
    document.getElementById('bookingId').value = id;
    document.getElementById('customerName').value = String(customer || '').replace(/[^A-Za-z]/g, '');
    document.getElementById('movieName').value = movie;
    document.getElementById('showDate').value = date;
    document.getElementById('showTime').value = time;
    document.getElementById('seatsBooked').value = seats;
    if (document.getElementById('ticketPrice') && ticketPrice) {
        document.getElementById('ticketPrice').value = String(ticketPrice);
    }

    document.getElementById('formTitle').innerText = `Edit Booking ID: ${id}`;
    document.getElementById('submitBtn').innerText = 'Update Booking';

    openView('add');
}

function resetForm() {
    document.getElementById('bookingForm').reset();
    document.getElementById('bookingId').value = '';
    document.getElementById('formTitle').innerText = 'Create New Booking';
    document.getElementById('submitBtn').innerText = 'Submit Booking';
}