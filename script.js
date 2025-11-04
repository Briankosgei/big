

// Calculate age from birth date
function calculateAge(birthDate) {
    if (!birthDate) return 'Unknown';

    const birth = new Date(birthDate);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
        age--;
    }

    return age;
}

// Format date for display
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
}

// Format currency for display
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-KE', {
        style: 'currency',
        currency: 'KES'
    }).format(amount);
}

// Show alert message
function showAlert(elementId, message, isSuccess = true) {
    const alert = document.getElementById(elementId);
    alert.textContent = message;
    alert.style.display = 'block';
    alert.className = isSuccess ? 'alert alert-success' : 'alert alert-danger';
    
    setTimeout(() => {
        alert.style.display = 'none';
    }, 5000);
}

// Tab functionality
document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
        // Remove active class from all tabs and contents
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        
        // Add active class to clicked tab and corresponding content
        tab.classList.add('active');
        document.getElementById(tab.dataset.tab).classList.add('active');
        
        // Refresh data when switching tabs
        if (tab.dataset.tab === 'dashboard') {
            updateDashboard();
            // Reset dashboard filters when switching to tab
            document.getElementById('dashboardPeriod').value = 'all';
            document.getElementById('dashboardCustomDateRange').style.display = 'none';
        } else if (tab.dataset.tab === 'sheep') {
            renderSheepTable();
        } else if (tab.dataset.tab === 'financial') {
            renderFinancialTable();
            updateFinancialSummary();
            // Reset financial filters when switching to tab
            document.getElementById('transactionPeriod').value = 'all';
            document.getElementById('customDateRange').style.display = 'none';
        } else if (tab.dataset.tab === 'health') {
            renderHealthTable();
        }
    });
});

// Update current date
function updateCurrentDate() {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    document.getElementById('currentDate').textContent = new Date().toLocaleDateString(undefined, options);
}

// Sheep Form Handling
document.getElementById('sheepForm').addEventListener('submit', function(e) {
    e.preventDefault();

    const sheepId = document.getElementById('sheepId').value;
    const additionType = document.getElementById('additionType').value;
    const gender = document.getElementById('gender').value;
    const birthDate = document.getElementById('birthDate').value;
    const purchaseCost = parseFloat(document.getElementById('purchaseCost').value) || 0;
    const notes = document.getElementById('notes').value;

    // Check if sheep ID already exists
    const sheep = getSheepData();
    if (sheep.find(s => s.id === sheepId)) {
        showAlert('sheepAlert', `Sheep with ID ${sheepId} already exists!`, false);
        return;
    }

    // Add new sheep
    const newSheep = {
        id: sheepId,
        gender,
        birthDate,
        purchaseCost: additionType === 'birth' ? 0 : purchaseCost,
        notes,
        status: 'active',
        additionType,
        dateAdded: new Date().toISOString().split('T')[0]
    };

    sheep.push(newSheep);
    saveSheepData(sheep);

    // Clear form
    this.reset();

    // Show success message
    showAlert('sheepAlert', `Sheep ${sheepId} added successfully via ${additionType}!`);

    // Update tables
    renderSheepTable();
    updateDashboard();
});

// Clear sheep form
document.getElementById('clearForm').addEventListener('click', function() {
    document.getElementById('sheepForm').reset();
});

// Financial Form Handling
document.getElementById('financialForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const transactionType = document.getElementById('transactionType').value;
    const sheepId = document.getElementById('sheepIdFinancial').value;
    const amount = parseFloat(document.getElementById('amount').value);
    const transactionDate = document.getElementById('transactionDate').value;
    const description = document.getElementById('description').value;
    
    // For sales, check if sheep exists and is active
    if (transactionType === 'sale' && sheepId) {
        const sheep = getSheepData();
        const sheepRecord = sheep.find(s => s.id === sheepId && s.status === 'active');
        
        if (!sheepRecord) {
            showAlert('financialAlert', `Active sheep with ID ${sheepId} not found!`, false);
            return;
        }
        
        // Mark sheep as sold
        sheepRecord.status = 'sold';
        saveSheepData(sheep);
    }
    
    // Add transaction
    const transactions = getTransactionData();
    const newTransaction = {
        id: Date.now().toString(),
        type: transactionType,
        sheepId: sheepId || null,
        amount,
        date: transactionDate,
        description,
        dateAdded: new Date().toISOString().split('T')[0]
    };
    
    transactions.push(newTransaction);
    saveTransactionData(transactions);
    
    // Clear form
    this.reset();
    
    // Show success message
    showAlert('financialAlert', 'Transaction added successfully!');
    
    // Update tables and summary
    renderFinancialTable();
    updateFinancialSummary();
    updateDashboard();
    renderSheepTable();
});

// Health Form Handling
document.getElementById('healthForm').addEventListener('submit', function(e) {
    e.preventDefault();

    const sheepId = document.getElementById('sheepIdHealth').value;
    const recordType = document.getElementById('recordType').value;
    const weight = parseFloat(document.getElementById('weight').value) || null;
    const medication = document.getElementById('medication').value;
    const recordDate = document.getElementById('recordDate').value;
    const notes = document.getElementById('healthNotes').value;

    // Check if sheep exists
    const sheep = getSheepData();
    const sheepRecord = sheep.find(s => s.id === sheepId);
    if (!sheepRecord) {
        showAlert('healthAlert', `Sheep with ID ${sheepId} not found!`, false);
        return;
    }

    // If record type is death, mark sheep as dead
    if (recordType === 'death') {
        sheepRecord.status = 'dead';
        saveSheepData(sheep);
    }

    // Add health record
    const healthRecords = getHealthData();
    const newRecord = {
        id: Date.now().toString(),
        sheepId,
        type: recordType,
        weight,
        medication,
        date: recordDate,
        notes,
        dateAdded: new Date().toISOString().split('T')[0]
    };

    healthRecords.push(newRecord);
    saveHealthData(healthRecords);

    // Clear form
    this.reset();

    // Show success message
    const message = recordType === 'death' ? `Sheep ${sheepId} marked as deceased!` : 'Health record added successfully!';
    showAlert('healthAlert', message);

    // Update tables
    renderHealthTable();
    renderSheepTable();
    updateDashboard();
});

// Render sheep table
function renderSheepTable() {
    const sheep = getSheepData();
    const tableBody = document.querySelector('#sheepTable tbody');
    tableBody.innerHTML = '';

    sheep.forEach(s => {
        const row = document.createElement('tr');
        row.setAttribute('data-id', s.id);
        row.innerHTML = `
            <td>${s.id}</td>
            <td>${s.gender}</td>
            <td>${calculateAge(s.birthDate)} years</td>
            <td>${formatCurrency(s.purchaseCost)}</td>
            <td>${s.status}</td>
            <td class="action-buttons">
                <button class="action-btn btn-edit" onclick="startEditSheep('${s.id}')">Edit</button>
                <button class="action-btn btn-danger" onclick="deleteSheep('${s.id}')">Delete</button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

// Render financial table
function renderFinancialTable(filters = {}) {
    const transactions = getTransactionData();
    const tableBody = document.querySelector('#financialTable tbody');
    tableBody.innerHTML = '';

    // Apply filters if provided
    let filteredTransactions = transactions;
    if (filters.period && filters.period !== 'all') {
        filteredTransactions = filterTransactionsByPeriod(transactions, filters);
    }

    // Sort by date (newest first)
    filteredTransactions.sort((a, b) => new Date(b.date) - new Date(a.date));

    filteredTransactions.forEach(t => {
        const row = document.createElement('tr');
        row.setAttribute('data-id', t.id);
        row.innerHTML = `
            <td>${formatDate(t.date)}</td>
            <td>${t.type}</td>
            <td>${t.description} ${t.sheepId ? `(Sheep: ${t.sheepId})` : ''}</td>
            <td>${formatCurrency(t.amount)}</td>
            <td class="action-buttons">
                <button class="action-btn btn-edit" onclick="startEditTransaction('${t.id}')">Edit</button>
                <button class="action-btn btn-danger" onclick="deleteTransaction('${t.id}')">Delete</button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

// Render health table
function renderHealthTable() {
    const healthRecords = getHealthData();
    const tableBody = document.querySelector('#healthTable tbody');
    tableBody.innerHTML = '';

    // Sort by date (newest first)
    healthRecords.sort((a, b) => new Date(b.date) - new Date(a.date));

    healthRecords.forEach(r => {
        const row = document.createElement('tr');
        row.setAttribute('data-id', r.id);
        row.innerHTML = `
            <td>${r.sheepId}</td>
            <td>${formatDate(r.date)}</td>
            <td>${r.type}</td>
            <td>${r.weight ? `${r.weight} kg` : 'N/A'}</td>
            <td>${r.medication || r.notes || 'N/A'}</td>
            <td class="action-buttons">
                <button class="action-btn btn-edit" onclick="startEditHealthRecord('${r.id}')">Edit</button>
                <button class="action-btn btn-danger" onclick="deleteHealthRecord('${r.id}')">Delete</button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}



// Update dashboard
function updateDashboard(filters = {}) {
    const sheep = getSheepData();
    const transactions = getTransactionData();

    // Apply filters to transactions if provided
    let filteredTransactions = transactions;
    if (filters.period && filters.period !== 'all') {
        filteredTransactions = filterTransactionsByPeriod(transactions, filters);
    }

    // Count sheep by gender
    const totalSheep = sheep.length;
    const totalEwes = sheep.filter(s => s.gender === 'Ewe').length;
    const totalRams = sheep.filter(s => s.gender === 'Ram').length;
    const totalLambs = sheep.filter(s => s.gender === 'Lamb').length;

    // Calculate total value (active sheep purchase cost)
    const totalValue = sheep
        .filter(s => s.status === 'active')
        .reduce((sum, s) => sum + (s.purchaseCost || 0), 0);

    // Calculate net profit
    const totalSales = filteredTransactions
        .filter(t => t.type === 'sale')
        .reduce((sum, t) => sum + t.amount, 0);

    const totalPurchases = filteredTransactions
        .filter(t => t.type === 'purchase')
        .reduce((sum, t) => sum + t.amount, 0);

    const totalExpenses = filteredTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);

    const netProfit = totalSales - totalPurchases - totalExpenses;

    // Update dashboard values
    document.getElementById('totalSheep').textContent = totalSheep;
    document.getElementById('totalEwes').textContent = totalEwes;
    document.getElementById('totalRams').textContent = totalRams;
    document.getElementById('totalLambs').textContent = totalLambs;
    document.getElementById('totalValue').textContent = formatCurrency(totalValue);
    document.getElementById('netProfit').textContent = formatCurrency(netProfit);

    // Update recent transactions
    const recentTransactionsBody = document.querySelector('#recentTransactions tbody');
    recentTransactionsBody.innerHTML = '';

    // Get last 5 transactions from filtered data
    const recentTransactions = filteredTransactions
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5);

    recentTransactions.forEach(t => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${formatDate(t.date)}</td>
            <td>${t.type}</td>
            <td>${t.description} ${t.sheepId ? `(Sheep: ${t.sheepId})` : ''}</td>
            <td>${formatCurrency(t.amount)}</td>
        `;
        recentTransactionsBody.appendChild(row);
    });
}

// Update financial summary
function updateFinancialSummary(filters = {}) {
    const transactions = getTransactionData();

    // Apply filters if provided
    let filteredTransactions = transactions;
    if (filters.period && filters.period !== 'all') {
        filteredTransactions = filterTransactionsByPeriod(transactions, filters);
    }

    const totalSales = filteredTransactions
        .filter(t => t.type === 'sale')
        .reduce((sum, t) => sum + t.amount, 0);

    const totalPurchases = filteredTransactions
        .filter(t => t.type === 'purchase')
        .reduce((sum, t) => sum + t.amount, 0);

    const totalExpenses = filteredTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);

    const netProfit = totalSales - totalPurchases - totalExpenses;

    document.getElementById('totalSales').textContent = formatCurrency(totalSales);
    document.getElementById('totalPurchases').textContent = formatCurrency(totalPurchases);
    document.getElementById('totalExpenses').textContent = formatCurrency(totalExpenses);
    document.getElementById('financialNetProfit').textContent = formatCurrency(netProfit);
}

// Delete sheep
function deleteSheep(sheepId) {
    if (confirm(`Are you sure you want to delete sheep ${sheepId}?`)) {
        const sheep = getSheepData();
        const updatedSheep = sheep.filter(s => s.id !== sheepId);
        saveSheepData(updatedSheep);
        
        showAlert('sheepAlert', `Sheep ${sheepId} deleted successfully!`);
        renderSheepTable();
        updateDashboard();
    }
}

// Delete transaction
function deleteTransaction(transactionId) {
    if (confirm('Are you sure you want to delete this transaction?')) {
        const transactions = getTransactionData();
        const transaction = transactions.find(t => t.id === transactionId);
        const updatedTransactions = transactions.filter(t => t.id !== transactionId);
        saveTransactionData(updatedTransactions);
        
        // If it was a sale, mark the sheep as active again
        if (transaction.type === 'sale' && transaction.sheepId) {
            const sheep = getSheepData();
            const sheepRecord = sheep.find(s => s.id === transaction.sheepId);
            if (sheepRecord) {
                sheepRecord.status = 'active';
                saveSheepData(sheep);
            }
        }
        
        showAlert('financialAlert', 'Transaction deleted successfully!');
        renderFinancialTable();
        updateFinancialSummary();
        updateDashboard();
        renderSheepTable();
    }
}

// Delete health record
function deleteHealthRecord(recordId) {
    if (confirm('Are you sure you want to delete this health record?')) {
        const healthRecords = getHealthData();
        const updatedRecords = healthRecords.filter(r => r.id !== recordId);
        saveHealthData(updatedRecords);

        showAlert('healthAlert', 'Health record deleted successfully!');
        renderHealthTable();
    }
}

// Inline editing functions for sheep
function startEditSheep(sheepId) {
    const sheep = getSheepData();
    const sheepRecord = sheep.find(s => s.id === sheepId);
    if (!sheepRecord) return;

    const row = document.querySelector(`#sheepTable tr[data-id="${sheepId}"]`);
    const cells = row.querySelectorAll('td');

    // Store original values
    row.setAttribute('data-original', JSON.stringify(sheepRecord));

    // Make cells editable
    cells[1].innerHTML = `<select>
        <option value="Ewe" ${sheepRecord.gender === 'Ewe' ? 'selected' : ''}>Ewe (Female)</option>
        <option value="Ram" ${sheepRecord.gender === 'Ram' ? 'selected' : ''}>Ram (Male)</option>
        <option value="Lamb" ${sheepRecord.gender === 'Lamb' ? 'selected' : ''}>Lamb (Young)</option>
        <option value="Wether" ${sheepRecord.gender === 'Wether' ? 'selected' : ''}>Wether (Castrated)</option>
    </select>`;

    cells[3].innerHTML = `<input type="number" value="${sheepRecord.purchaseCost || 0}" min="0" step="0.01">`;
    cells[4].innerHTML = `<select>
        <option value="active" ${sheepRecord.status === 'active' ? 'selected' : ''}>active</option>
        <option value="sold" ${sheepRecord.status === 'sold' ? 'selected' : ''}>sold</option>
        <option value="dead" ${sheepRecord.status === 'dead' ? 'selected' : ''}>dead</option>
    </select>`;

    // Change buttons first
    cells[5].innerHTML = `
        <button class="action-btn btn-save" onclick="saveEditSheep(this.parentElement.parentElement.getAttribute('data-id'))">Save</button>
        <button class="action-btn btn-cancel" onclick="cancelEditSheep(this.parentElement.parentElement.getAttribute('data-id'))">Cancel</button>
    `;

    // Then add hidden notes input
    const notesInput = document.createElement('input');
    notesInput.type = 'hidden';
    notesInput.value = sheepRecord.notes || '';
    cells[5].appendChild(notesInput);
}

function saveEditSheep(sheepId) {
    console.log('saveEditSheep called with ID:', sheepId);
    const row = document.querySelector(`#sheepTable tr[data-id="${sheepId}"]`);
    if (!row) {
        console.error('Row not found for ID:', sheepId);
        return;
    }
    const cells = row.querySelectorAll('td');

    const purchaseCostValue = cells[3].querySelector('input').value;
    console.log('Purchase cost input value:', purchaseCostValue);

    const updatedSheep = {
        id: sheepId,
        gender: cells[1].querySelector('select').value,
        birthDate: JSON.parse(row.getAttribute('data-original')).birthDate,
        purchaseCost: parseFloat(purchaseCostValue) || 0,
        status: cells[4].querySelector('select').value,
        additionType: JSON.parse(row.getAttribute('data-original')).additionType || 'purchase',
        notes: cells[5].querySelector('input[type="hidden"]').value,
        dateAdded: JSON.parse(row.getAttribute('data-original')).dateAdded
    };

    console.log('Updated sheep object:', updatedSheep);

    const sheep = getSheepData();
    const index = sheep.findIndex(s => s.id === sheepId);
    console.log('Sheep index found:', index);
    if (index !== -1) {
        sheep[index] = updatedSheep;
        saveSheepData(sheep);
        console.log('Data saved to localStorage');
        showAlert('sheepAlert', 'Sheep record updated successfully!');
        renderSheepTable();
        updateDashboard();
    } else {
        console.error('Sheep not found in array');
    }
}

function cancelEditSheep(sheepId) {
    renderSheepTable();
}

// Inline editing functions for transactions
function startEditTransaction(transactionId) {
    const transactions = getTransactionData();
    const transaction = transactions.find(t => t.id === transactionId);
    if (!transaction) return;

    const row = document.querySelector(`#financialTable tr[data-id="${transactionId}"]`);
    const cells = row.querySelectorAll('td');

    // Store original values
    row.setAttribute('data-original', JSON.stringify(transaction));

    // Make cells editable
    cells[0].innerHTML = `<input type="date" value="${transaction.date}">`;
    cells[1].innerHTML = `<select>
        <option value="sale" ${transaction.type === 'sale' ? 'selected' : ''}>Sale</option>
        <option value="purchase" ${transaction.type === 'purchase' ? 'selected' : ''}>Purchase</option>
        <option value="expense" ${transaction.type === 'expense' ? 'selected' : ''}>Expense</option>
    </select>`;
    cells[2].innerHTML = `<input type="text" value="${transaction.sheepId || ''}" placeholder="Sheep ID (for sales)">`;
    cells[3].innerHTML = `<input type="number" value="${transaction.amount}" min="0" step="0.01">`;
    cells[4].innerHTML = `<textarea rows="2">${transaction.description}</textarea>`;

    // Change buttons
    cells[5].innerHTML = `
        <button class="action-btn btn-save" onclick="saveEditTransaction(this.parentElement.parentElement.getAttribute('data-id'))">Save</button>
        <button class="action-btn btn-cancel" onclick="cancelEditTransaction(this.parentElement.parentElement.getAttribute('data-id'))">Cancel</button>
    `;
}

function saveEditTransaction(transactionId) {
    console.log('saveEditTransaction called with ID:', transactionId);
    const row = document.querySelector(`#financialTable tr[data-id="${transactionId}"]`);
    if (!row) {
        console.error('Row not found for ID:', transactionId);
        return;
    }
    const cells = row.querySelectorAll('td');

    // Check if elements exist before accessing their values
    const typeSelect = cells[1].querySelector('select');
    const sheepIdInput = cells[2].querySelector('input');
    const amountInput = cells[3].querySelector('input');
    const dateInput = cells[0].querySelector('input');
    const descriptionTextarea = cells[4].querySelector('textarea');

    if (!typeSelect || !amountInput || !dateInput || !descriptionTextarea) {
        console.error('Required form elements not found');
        return;
    }

    const updatedTransaction = {
        id: transactionId,
        type: typeSelect.value,
        sheepId: sheepIdInput ? sheepIdInput.value || null : null,
        amount: parseFloat(amountInput.value),
        date: dateInput.value,
        description: descriptionTextarea.value,
        dateAdded: JSON.parse(row.getAttribute('data-original')).dateAdded
    };

    console.log('Updated transaction object:', updatedTransaction);

    // Validation
    if (!updatedTransaction.amount || !updatedTransaction.date || !updatedTransaction.description) {
        showAlert('financialAlert', 'Please fill in all required fields.', false);
        return;
    }

    // For sales, check if sheep exists and is active
    if (updatedTransaction.type === 'sale' && updatedTransaction.sheepId) {
        const sheep = getSheepData();
        const sheepRecord = sheep.find(s => s.id === updatedTransaction.sheepId);
        if (!sheepRecord) {
            showAlert('financialAlert', `Sheep with ID ${updatedTransaction.sheepId} not found!`, false);
            return;
        }
        // Update sheep status if it was a sale
        sheepRecord.status = 'sold';
        saveSheepData(sheep);
    }

    const transactions = getTransactionData();
    const index = transactions.findIndex(t => t.id === transactionId);
    console.log('Transaction index found:', index);
    if (index !== -1) {
        transactions[index] = updatedTransaction;
        saveTransactionData(transactions);
        console.log('Transaction data saved to localStorage');
        showAlert('financialAlert', 'Transaction updated successfully!');
        renderFinancialTable();
        updateFinancialSummary();
        updateDashboard();
        renderSheepTable();
    } else {
        console.error('Transaction not found in array');
    }
}

function cancelEditTransaction(transactionId) {
    renderFinancialTable();
}

// Inline editing functions for health records
function startEditHealthRecord(recordId) {
    const healthRecords = getHealthData();
    const record = healthRecords.find(r => r.id === recordId);
    if (!record) return;

    const row = document.querySelector(`#healthTable tr[data-id="${recordId}"]`);
    const cells = row.querySelectorAll('td');

    // Store original values
    row.setAttribute('data-original', JSON.stringify(record));

    // Make cells editable
    cells[0].innerHTML = `<input type="text" value="${record.sheepId}">`;
    cells[1].innerHTML = `<input type="date" value="${record.date}">`;
    cells[2].innerHTML = `<select>
        <option value="weight" ${record.type === 'weight' ? 'selected' : ''}>Weight</option>
        <option value="medication" ${record.type === 'medication' ? 'selected' : ''}>Medication</option>
        <option value="vaccination" ${record.type === 'vaccination' ? 'selected' : ''}>Vaccination</option>
        <option value="death" ${record.type === 'death' ? 'selected' : ''}>Death</option>
        <option value="other" ${record.type === 'other' ? 'selected' : ''}>Other</option>
    </select>`;
    cells[3].innerHTML = `<input type="number" value="${record.weight || ''}" min="0" step="0.1" placeholder="kg">`;
    cells[4].innerHTML = `<textarea rows="2">${record.medication || record.notes || ''}</textarea>`;

    // Change buttons
    cells[5].innerHTML = `
        <button class="action-btn btn-save" onclick="saveEditHealthRecord(this.parentElement.parentElement.getAttribute('data-id'))">Save</button>
        <button class="action-btn btn-cancel" onclick="cancelEditHealthRecord(this.parentElement.parentElement.getAttribute('data-id'))">Cancel</button>
    `;
}

function saveEditHealthRecord(recordId) {
    console.log('saveEditHealthRecord called with ID:', recordId);
    const row = document.querySelector(`#healthTable tr[data-id="${recordId}"]`);
    if (!row) {
        console.error('Row not found for ID:', recordId);
        return;
    }
    const cells = row.querySelectorAll('td');

    // Check if elements exist before accessing their values
    const sheepIdInput = cells[0].querySelector('input');
    const dateInput = cells[1].querySelector('input');
    const typeSelect = cells[2].querySelector('select');
    const weightInput = cells[3].querySelector('input');
    const notesTextarea = cells[4].querySelector('textarea');

    if (!sheepIdInput || !dateInput || !typeSelect || !notesTextarea) {
        console.error('Required form elements not found');
        return;
    }

    const updatedRecord = {
        id: recordId,
        sheepId: sheepIdInput.value,
        type: typeSelect.value,
        weight: weightInput ? parseFloat(weightInput.value) || null : null,
        medication: notesTextarea.value,
        date: dateInput.value,
        notes: notesTextarea.value,
        dateAdded: JSON.parse(row.getAttribute('data-original')).dateAdded
    };

    console.log('Updated health record object:', updatedRecord);

    // Validation
    if (!updatedRecord.sheepId || !updatedRecord.date) {
        showAlert('healthAlert', 'Please fill in required fields (Sheep ID and Date).', false);
        return;
    }

    // Check if sheep exists
    const sheep = getSheepData();
    const sheepRecord = sheep.find(s => s.id === updatedRecord.sheepId);
    if (!sheepRecord) {
        showAlert('healthAlert', `Sheep with ID ${updatedRecord.sheepId} not found!`, false);
        return;
    }

    // If record type is death, mark sheep as dead
    if (updatedRecord.type === 'death') {
        sheepRecord.status = 'dead';
        saveSheepData(sheep);
    }

    const healthRecords = getHealthData();
    const index = healthRecords.findIndex(r => r.id === recordId);
    console.log('Health record index found:', index);
    if (index !== -1) {
        healthRecords[index] = updatedRecord;
        saveHealthData(healthRecords);
        console.log('Health record data saved to localStorage');
        const message = updatedRecord.type === 'death' ? `Sheep ${updatedRecord.sheepId} marked as deceased!` : 'Health record updated successfully!';
        showAlert('healthAlert', message);
        renderHealthTable();
        renderSheepTable();
        updateDashboard();
    } else {
        console.error('Health record not found in array');
    }
}

function cancelEditHealthRecord(recordId) {
    renderHealthTable();
}

// Filter functions
function filterTransactionsByPeriod(transactions, filters) {
    const now = new Date();
    let startDate, endDate;

    switch (filters.period) {
        case 'thisMonth':
            startDate = new Date(now.getFullYear(), now.getMonth(), 1);
            endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
            break;
        case 'thisYear':
            startDate = new Date(now.getFullYear(), 0, 1);
            endDate = new Date(now.getFullYear(), 11, 31);
            break;
        case 'custom':
            if (filters.startDate && filters.endDate) {
                startDate = new Date(filters.startDate);
                endDate = new Date(filters.endDate);
            } else {
                return transactions; // No valid custom range, return all
            }
            break;
        default:
            return transactions; // 'all' or invalid period
    }

    return transactions.filter(t => {
        const transactionDate = new Date(t.date);
        return transactionDate >= startDate && transactionDate <= endDate;
    });
}

// Toggle custom date range visibility
document.getElementById('transactionPeriod').addEventListener('change', function() {
    const customRange = document.getElementById('customDateRange');
    if (this.value === 'custom') {
        customRange.style.display = 'block';
    } else {
        customRange.style.display = 'none';
    }
});

document.getElementById('dashboardPeriod').addEventListener('change', function() {
    const customRange = document.getElementById('dashboardCustomDateRange');
    if (this.value === 'custom') {
        customRange.style.display = 'block';
    } else {
        customRange.style.display = 'none';
    }
});

// Financial filters event handlers
document.getElementById('applyFinancialFilters').addEventListener('click', function() {
    const period = document.getElementById('transactionPeriod').value;
    const filters = { period };

    if (period === 'custom') {
        const startDate = document.getElementById('startDate').value;
        const endDate = document.getElementById('endDate').value;
        if (startDate && endDate) {
            filters.startDate = startDate;
            filters.endDate = endDate;
        }
    }

    renderFinancialTable(filters);
    updateFinancialSummary(filters);
});

document.getElementById('clearFinancialFilters').addEventListener('click', function() {
    document.getElementById('transactionPeriod').value = 'all';
    document.getElementById('startDate').value = '';
    document.getElementById('endDate').value = '';
    document.getElementById('customDateRange').style.display = 'none';
    renderFinancialTable();
    updateFinancialSummary();
});

// Dashboard filters event handlers
document.getElementById('applyDashboardFilters').addEventListener('click', function() {
    const period = document.getElementById('dashboardPeriod').value;
    const filters = { period };

    if (period === 'custom') {
        const startDate = document.getElementById('dashboardStartDate').value;
        const endDate = document.getElementById('dashboardEndDate').value;
        if (startDate && endDate) {
            filters.startDate = startDate;
            filters.endDate = endDate;
        }
    }

    updateDashboard(filters);
});

document.getElementById('clearDashboardFilters').addEventListener('click', function() {
    document.getElementById('dashboardPeriod').value = 'all';
    document.getElementById('dashboardStartDate').value = '';
    document.getElementById('dashboardEndDate').value = '';
    document.getElementById('dashboardCustomDateRange').style.display = 'none';
    updateDashboard();
});

// Toggle purchase cost field based on addition type
document.getElementById('additionType').addEventListener('change', function() {
    const purchaseCostGroup = document.getElementById('purchaseCostGroup');
    if (this.value === 'birth') {
        purchaseCostGroup.style.display = 'none';
    } else {
        purchaseCostGroup.style.display = 'block';
    }
});

// Initialize the application
async function init() {
    await initializeDatabase();
    updateCurrentDate();
    updateDashboard();
    renderSheepTable();
    renderFinancialTable();
    updateFinancialSummary();
    renderHealthTable();

    // Set default dates to today
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('birthDate').value = today;
    document.getElementById('transactionDate').value = today;
    document.getElementById('recordDate').value = today;

    // Initialize purchase cost field visibility
    document.getElementById('additionType').dispatchEvent(new Event('change'));
}

// Run initialization when page loads
document.addEventListener('DOMContentLoaded', init);
