// 1. DATA INITIALIZATION
let inventory = [
    { id: 1, name: "FORK", total: 30, borrowed: 0 },
    { id: 2, name: "SPOON", total: 30, borrowed: 0 },
    { id: 3, name: "GLASS", total: 30, borrowed: 0 },
    { id: 4, name: "PLATE", total: 30, borrowed: 0 },
    { id: 5, name: "KNIFE", total: 30, borrowed: 0 },
    { id: 6, name: "MEASURING CUPS", total: 30, borrowed: 0 },
    { id: 7, name: "MEASURING SPOONS", total: 30, borrowed: 0 },
    { id: 8, name: "TONGS", total: 30, borrowed: 0 },
    { id: 9, name: "SPATULA", total: 30, borrowed: 0 },
    { id: 10, name: "GRATER", total: 30, borrowed: 0 },
    { id: 11, name: "SAUCE PAN", total: 30, borrowed: 0 },
    { id: 12, name: "PAN", total: 30, borrowed: 0 },
    { id: 13, name: "LADLE", total: 30, borrowed: 0 },
    { id: 14, name: "CHOPPING BOARD", total: 30, borrowed: 0 },
    { id: 15, name: "ROLLING PIN", total: 30, borrowed: 0 }
];

let loanHistory = [];

// 2. INITIALIZE ON LOAD
window.onload = () => {
    console.log("System Initialized");
    renderInventory();
    populateItemDropdown();
};

// 3. POPULATE DROPDOWN (FIXED)
function populateItemDropdown() {
    const select = document.getElementById('itemSelect');
    if (!select) return; 
    
    // Ginagamit ang map para gawing <option> ang inventory data
    const itemOptions = inventory.map(item => 
        `<option value="${item.id}">${item.name}</option>`
    ).join('');
    
    // PLUS EQUALS (+=) para manatili yung placeholder na nilagay natin sa HTML
    select.innerHTML += itemOptions; 
}

// 4. NAVIGATION
function showSection(sectionId) {
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.add('hidden');
    });
    
    document.getElementById(sectionId).classList.remove('hidden');

    document.querySelectorAll('.nav-links li').forEach(li => {
        li.classList.remove('active');
        if (li.getAttribute('onclick').includes(sectionId)) {
            li.classList.add('active');
        }
    });

    if (sectionId === 'inventory') renderInventory();
    if (sectionId === 'logs') renderLogs();
}

// 5. SUBMIT REQUEST (FIXED VALIDATION)
function submitRequest() {
    const studentNameInput = document.getElementById('studentName');
    const itemSelectInput = document.getElementById('itemSelect');
    const dueDateInput = document.getElementById('dueDate');

    // Check if fields are empty OR if "Select an Item" placeholder is selected
    if (!studentNameInput.value || !dueDateInput.value || !itemSelectInput.value) {
        alert("Please fill in all details and select an item!");
        return;
    }

    const itemId = parseInt(itemSelectInput.value);
    const item = inventory.find(i => i.id === itemId);

    if (item.borrowed >= item.total) {
        alert("Sorry! Out of stock.");
        return;
    }

    // Update Logic
    item.borrowed++;

    const transaction = {
        id: Date.now(),
        student: studentNameInput.value,
        itemName: item.name,
        itemId: itemId,
        dueDate: dueDateInput.value,
        status: 'BORROWED'
    };

    loanHistory.unshift(transaction);
    
    // UI Updates
    document.getElementById('borrowForm').reset();
    alert(`Success! ${item.name} borrowed by ${studentNameInput.value}`);
    showSection('logs');
}

// 6. RENDER INVENTORY
function renderInventory() {
    const tbody = document.getElementById('inventoryBody');
    if (!tbody) return;

    tbody.innerHTML = inventory.map(item => {
        const available = item.total - item.borrowed;
        return `
            <tr>
                <td>${item.name}</td>
                <td>${item.total}</td>
                <td>${item.borrowed}</td>
                <td><span class="${available > 0 ? 'status-avail' : 'status-borrowed'}">
                    ${available > 0 ? 'AVAILABLE' : 'OUT OF STOCK'}
                </span></td>
            </tr>
        `;
    }).join('');
}

// 7. RENDER LOGS
function renderLogs() {
    const container = document.getElementById('logList');
    if (!container) return;

    if (loanHistory.length === 0) {
        container.innerHTML = '<p class="subtitle">No active borrows.</p>';
        return;
    }

    container.innerHTML = loanHistory.map(log => `
        <div class="log-item">
            <div>
                <strong>${log.student}</strong>
                <small>${log.itemName} — Due: ${log.dueDate}</small>
            </div>
            <div>
                ${log.status === 'BORROWED' 
                    ? `<button class="return-btn" onclick="confirmReturn(${log.id})">Confirm Return</button>`
                    : '<span class="status-avail">RETURNED</span>'
                }
            </div>
        </div>
    `).join('');
}

// 8. CONFIRM RETURN (FIXED TO UPDATE INVENTORY TAB)
function confirmReturn(transactionId) {
    const transaction = loanHistory.find(t => t.id === transactionId);
    const item = inventory.find(i => i.id === transaction.itemId);

    item.borrowed--;
    transaction.status = 'RETURNED';

    renderLogs();
    renderInventory(); // Dinagdag ito para mag-update agad ang stock count sa kabilang tab
}

// NEW: Save data to phone memory
function saveData() {
    localStorage.setItem('kitchenInventory', JSON.stringify(inventory));
    localStorage.setItem('kitchenHistory', JSON.stringify(loanHistory));
}

// NEW: Load data when the app starts
function loadData() {
    const savedInventory = localStorage.getItem('kitchenInventory');
    const savedHistory = localStorage.getItem('kitchenHistory');

    if (savedInventory) {
        inventory = JSON.parse(savedInventory);
    }
    if (savedHistory) {
        loanHistory = JSON.parse(savedHistory);
    }
}