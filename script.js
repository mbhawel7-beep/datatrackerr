// Load data from LocalStorage or create an empty array if nothing is saved
let familyData = JSON.parse(localStorage.getItem('rechargeData')) || [];

const grid = document.getElementById('tracker-grid');
const alertsContainer = document.getElementById('alerts-container');
const form = document.getElementById('recharge-form');

// Form Submit Event
form.addEventListener('submit', function(e) {
    e.preventDefault(); // Prevent page refresh

    // Get values from form
    const newRecord = {
        name: document.getElementById('name').value,
        packName: document.getElementById('packName').value,
        price: document.getElementById('price').value,
        validityDays: parseInt(document.getElementById('validity').value),
        rechargeDate: document.getElementById('date').value,
        customNote: document.getElementById('custom').value || "No extra notes"
    };

    // Add to array and save (Using unshift from previous update)
    familyData.unshift(newRecord);
    saveData();
    
    // Reset form and UI
    form.reset();
    renderTracker();
});

// Save to LocalStorage
function saveData() {
    localStorage.setItem('rechargeData', JSON.stringify(familyData));
}

// Delete Record
function deleteRecord(index) {
    familyData.splice(index, 1);
    saveData();
    renderTracker();
}

// Main function to display everything
function renderTracker() {
    const today = new Date();
    
    grid.innerHTML = '';
    alertsContainer.innerHTML = '';

    if (familyData.length === 0) {
        grid.innerHTML = '<p style="text-align:center; width:100%; color:#888;">No records found. Add one above!</p>';
        return;
    }

    familyData.forEach((member, index) => {
        const rechargeDate = new Date(member.rechargeDate);
        const expiryDate = new Date(rechargeDate);
        expiryDate.setDate(expiryDate.getDate() + member.validityDays);

        const diffTime = expiryDate - today;
        const daysLeft = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        let percentage = (daysLeft / member.validityDays) * 100;
        if (percentage < 0) percentage = 0;
        if (percentage > 100) percentage = 100;

        let colorClass = 'level-high';
        if (percentage <= 30 && percentage > 10) {
            colorClass = 'level-medium';
        } else if (percentage <= 10) {
            colorClass = 'level-low';
        }

        // Generate Alerts (Alert for expired removed as requested)
        if (daysLeft <= 3 && daysLeft > 0) {
            alertsContainer.innerHTML += `<div class="alert">⚠️ ${member.name}'s pack is expiring in ${daysLeft} days!</div>`;
        }

        // Exact Days Passed Logic
        let validityText = "";
        let labelText = "Validity Remaining";
        if (diffTime > 0) {
            validityText = `${daysLeft} days`;
        } else {
            const expiredDays = Math.abs(Math.floor(diffTime / (1000 * 60 * 60 * 24)));
            validityText = `${expiredDays} days ago`;
            labelText = "Expired Since";
        }

        // Create HTML for each saved item (Added toLocaleString for exact time display)
        const cardHTML = `
            <div class="card">
                <button class="delete-btn" onclick="deleteRecord(${index})">Delete</button>
                <h2>${member.name}</h2>
                <div class="card-details">
                    <p><strong>Pack:</strong> ${member.packName}</p>
                    <p><strong>Price:</strong> ${member.price}</p>
                    <p><strong>Note:</strong> ${member.customNote}</p>
                    <p><strong>Expiry:</strong> ${expiryDate.toLocaleString()}</p>
                </div>
                
                <div class="battery-label">
                    <span>${labelText}</span>
                    <span>${validityText}</span>
                </div>
                <div class="battery-container">
                    <div class="battery-level ${colorClass}" style="width: ${percentage}%"></div>
                </div>
            </div>
        `;
        
        grid.innerHTML += cardHTML;
    });
}

// Render on page load
renderTracker();

// Dark Mode Logic
const darkModeBtn = document.getElementById('dark-mode-toggle');

// Check saved preference on load
if (localStorage.getItem('darkMode') === 'enabled') {
    document.body.classList.add('dark-mode');
    if (darkModeBtn) darkModeBtn.innerHTML = '☀️ Light Mode';
}

darkModeBtn.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    
    if (document.body.classList.contains('dark-mode')) {
        localStorage.setItem('darkMode', 'enabled');
        darkModeBtn.innerHTML = '☀️ Light Mode';
    } else {
        localStorage.setItem('darkMode', 'disabled');
        darkModeBtn.innerHTML = '🌙 Dark Mode';
    }
});