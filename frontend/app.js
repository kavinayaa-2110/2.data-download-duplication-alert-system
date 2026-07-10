const API_URL = "http://127.0.0.1:8000/api";

// Elements DOM Cache
const form = document.getElementById('download-form');
const recordIdInput = document.getElementById('record-id');
const fileNameInput = document.getElementById('file_name');
const userNameInput = document.getElementById('user_name');
const fileSizeInput = document.getElementById('file_size');
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');
const formTitle = document.getElementById('form-title');
const tableBody = document.getElementById('data-table-body');
const searchInput = document.getElementById('search-input');
const alertBanner = document.getElementById('alert-banner');

// Runtime App state variable
let globalRecords = [];

// Initialize Page
document.addEventListener('DOMContentLoaded', () => {
    fetchStats();
    fetchRecords();
});

// Fetch Stats Counter
async function fetchStats() {
    try {
        const response = await fetch(`${API_URL}/dashboard/stats`);
        const stats = await response.json();
        document.getElementById('stat-total').innerText = stats.total_downloads;
        document.getElementById('stat-unique').innerText = stats.unique_files;
        document.getElementById('stat-duplicate').innerText = stats.duplicate_downloads;
    } catch (err) {
        console.error("Error pulling metrics numbers: ", err);
    }
}

// Fetch and Render records table
async function fetchRecords(searchQuery = '') {
    try {
        let url = `${API_URL}/downloads`;
        if (searchQuery) {
            url += `?search=${encodeURIComponent(searchQuery)}`;
        }
        const response = await fetch(url);
        globalRecords = await response.json();
        renderTable(globalRecords);
    } catch (err) {
        console.error("Error getting records data logs: ", err);
    }
}

// Render utility mapping arrays elements inside table UI HTML definitions
function renderTable(records) {
    tableBody.innerHTML = '';
    if(records.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:var(--text-light);">No data logs matched or logged yet.</td></tr>`;
        return;
    }
    
    records.forEach(row => {
        const tr = document.createElement('tr');
        if(row.is_duplicate) {
            tr.classList.add('row-duplicate');
        }
        
        tr.innerHTML = `
            <td><strong>${escapeHtml(row.file_name)}</strong></td>
            <td>${escapeHtml(row.user_name)}</td>
            <td>${row.file_size_mb} MB</td>
            <td><small>${row.download_date}</small></td>
            <td>
                ${row.is_duplicate ? '<span class="badge badge-dup">⚠️ Duplicate</span>' : '<span class="badge" style="background:#d1fae5; color:#065f46;">Unique</span>'}
            </td>
            <td>
                <button class="action-btn edit-btn" onclick="setupEdit(${row.id})">Edit</button>
                <button class="action-btn delete-btn" onclick="deleteRecord(${row.id})">Delete</button>
            </td>
        `;
        tableBody.appendChild(tr);
    });
}

// Handling form processing safely
form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const payload = {
        file_name: fileNameInput.value,
        user_name: userNameInput.value,
        file_size_mb: parseFloat(fileSizeInput.value)
    };
    
    const id = recordIdInput.value;
    try {
        if(id) {
            // Update sequence route
            const res = await fetch(`${API_URL}/downloads/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const data = await res.json();
            showAlert(data.is_duplicate, "Log updated successfully.");
        } else {
            // Creation post sequence layout processing setup logic
            const res = await fetch(`${API_URL}/downloads`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const data = await res.json();
            showAlert(data.is_duplicate, "Log entered into database.");
        }
        
        resetForm();
        fetchStats();
        fetchRecords();
    } catch(err) {
        console.error("Failed handling database updates transactions forms inputs processing actions.", err);
    }
});

// Setup input forms data structures mapped back to visual UI values fields updates modes modifications states mapping hooks operations setup configurations actions triggers definition handles
function setupEdit(id) {
    const record = globalRecords.find(r => r.id === id);
    if(!record) return;
    
    recordIdInput.value = record.id;
    fileNameInput.value = record.file_name;
    userNameInput.value = record.user_name;
    fileSizeInput.value = record.file_size_mb;
    
    formTitle.innerText = "Edit Download Record Log";
    submitBtn.innerText = "Apply Updates Changes Records Saved";
    cancelBtn.style.display = "block";
}

cancelBtn.addEventListener('click', resetForm);

function resetForm() {
    recordIdInput.value = '';
    form.reset();
    formTitle.innerText = "Log New Download";
    submitBtn.innerText = "Save Download Log";
    cancelBtn.style.display = "none";
}

// Deleting dynamic event loop setup mapping functions hook procedures logic rules operations handling blocks
async function deleteRecord(id) {
    if(confirm("Are you sure you want to delete this track records logging database index file structure metric entries values?")) {
        try {
            await fetch(`${API_URL}/downloads/${id}`, { method: 'DELETE' });
            fetchStats();
            fetchRecords();
        } catch(err) {
            console.error("An issue encountered wiping down index tracking value target.", err);
        }
    }
}

// Real-time Search Processing Listener Event Loop Hooks
searchInput.addEventListener('input', (e) => {
    fetchRecords(e.target.value);
});

// Show alerts dynamically
function showAlert(isDuplicate, baseMessage) {
    if(isDuplicate) {
        alertBanner.innerHTML = `<strong>⚠️ Alert Warning notification Duplication Track flag triggered!</strong> ${baseMessage} The user has already downloaded this identical structural file schema matching metadata resources names tracks in histories logs database index references registers counts records list structures arrays maps objects properties parameters tracking logs counters.`;
        alertBanner.style.display = "block";
    } else {
        alertBanner.style.display = "none";
    }
}

// Clean Input Security Utilities
function escapeHtml(str) {
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}