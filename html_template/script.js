// Global variables
let currentUser = null;
let customers = [
    { id: 1, name: 'John Doe', phone: '+1234567890', email: 'john@email.com', address: '123 Main St, City' },
    { id: 2, name: 'Jane Smith', phone: '+0987654321', email: 'jane@email.com', address: '456 Oak Ave, Town' }
];

let vehicles = [
    { reg: 'ABC123', make: 'Toyota', model: 'Camry', year: 2020, ownerId: 1, ownerName: 'John Doe' },
    { reg: 'XYZ789', make: 'Honda', model: 'Civic', year: 2019, ownerId: 2, ownerName: 'Jane Smith' }
];

let services = [
    {
        jobNumber: 'JOB001',
        date: '2024-01-15',
        vehicleReg: 'ABC123',
        customerId: 1,
        serviceType: 'oil-change',
        mechanic: 'Mike Johnson',
        status: 'pending',
        description: 'Regular oil change service',
        items: [
            { name: 'Engine Oil', qty: 4, price: 15.00 },
            { name: 'Oil Filter', qty: 1, price: 12.00 }
        ],
        laborCost: 50.00
    }
];

let bills = [
    {
        billNumber: 'BILL001',
        date: '2024-01-15',
        jobNumber: 'JOB001',
        customerId: 1,
        vehicleReg: 'ABC123',
        subtotal: 108.00,
        tax: 10.80,
        total: 118.80,
        status: 'paid'
    }
];

// Utility functions
function generateJobNumber() {
    const count = services.length + 1;
    return `JOB${count.toString().padStart(3, '0')}`;
}

function generateBillNumber() {
    const count = bills.length + 1;
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    return `BILL${date}${count.toString().padStart(3, '0')}`;
}

function showMessage(message, type = 'info') {
    const messageEl = document.getElementById('loginMessage') || 
                     document.getElementById('message') || 
                     createMessageElement();
    
    messageEl.textContent = message;
    messageEl.className = `message ${type}`;
    messageEl.classList.remove('hidden');
    
    setTimeout(() => {
        messageEl.classList.add('hidden');
    }, 3000);
}

function createMessageElement() {
    const messageEl = document.createElement('div');
    messageEl.id = 'message';
    messageEl.className = 'message hidden';
    document.body.appendChild(messageEl);
    return messageEl;
}

// Authentication functions
function handleLogin(event) {
    event.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const role = document.getElementById('role').value;
    
    // Simple authentication (in real app, this would be server-side)
    if ((username === 'admin' && password === 'admin123' && role === 'admin') ||
        (username === 'staff' && password === 'staff123' && role === 'staff')) {
        
        currentUser = { username, role };
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        
        showMessage('Login successful!', 'success');
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1000);
    } else {
        showMessage('Invalid credentials!', 'error');
    }
}

function logout() {
    localStorage.removeItem('currentUser');
    window.location.href = 'index.html';
}

function checkAuth() {
    const user = localStorage.getItem('currentUser');
    if (!user && !window.location.pathname.includes('index.html')) {
        window.location.href = 'index.html';
        return false;
    }
    if (user) {
        currentUser = JSON.parse(user);
        updateUserWelcome();
    }
    return true;
}

function updateUserWelcome() {
    const welcomeEl = document.getElementById('userWelcome');
    if (welcomeEl && currentUser) {
        welcomeEl.textContent = `Welcome, ${currentUser.username} (${currentUser.role})`;
    }
}

// Dashboard functions
function loadDashboardStats() {
    document.getElementById('totalVehicles').textContent = vehicles.length;
    document.getElementById('pendingJobs').textContent = services.filter(s => s.status === 'pending').length;
    document.getElementById('completedJobs').textContent = services.filter(s => s.status === 'completed').length;
    
    const totalRevenue = bills.reduce((sum, bill) => sum + bill.total, 0);
    document.getElementById('totalRevenue').textContent = `$${totalRevenue.toFixed(2)}`;
}

// Customer management functions
function loadCustomers() {
    const tbody = document.getElementById('customersTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = customers.map(customer => `
        <tr>
            <td>${customer.id}</td>
            <td>${customer.name}</td>
            <td>${customer.phone}</td>
            <td>${customer.email || '-'}</td>
            <td>${customer.address || '-'}</td>
            <td>
                <button class="edit-btn" onclick="editCustomer(${customer.id})">Edit</button>
                <button class="delete-btn" onclick="deleteCustomer(${customer.id})">Delete</button>
            </td>
        </tr>
    `).join('');
}

function openCustomerModal(customerId = null) {
    const modal = document.getElementById('customerModal');
    const title = document.getElementById('modalTitle');
    const form = document.getElementById('customerForm');
    
    if (customerId) {
        const customer = customers.find(c => c.id === customerId);
        title.textContent = 'Edit Customer';
        document.getElementById('customerName').value = customer.name;
        document.getElementById('customerPhone').value = customer.phone;
        document.getElementById('customerEmail').value = customer.email || '';
        document.getElementById('customerAddress').value = customer.address || '';
        form.dataset.customerId = customerId;
    } else {
        title.textContent = 'Add Customer';
        form.reset();
        delete form.dataset.customerId;
    }
    
    modal.style.display = 'block';
}

function closeCustomerModal() {
    document.getElementById('customerModal').style.display = 'none';
}

function handleCustomerSubmit(event) {
    event.preventDefault();
    
    const form = event.target;
    const customerId = form.dataset.customerId;
    const customerData = {
        name: document.getElementById('customerName').value,
        phone: document.getElementById('customerPhone').value,
        email: document.getElementById('customerEmail').value,
        address: document.getElementById('customerAddress').value
    };
    
    if (customerId) {
        // Edit existing customer
        const index = customers.findIndex(c => c.id === parseInt(customerId));
        customers[index] = { ...customers[index], ...customerData };
        showMessage('Customer updated successfully!', 'success');
    } else {
        // Add new customer
        const newId = Math.max(...customers.map(c => c.id)) + 1;
        customers.push({ id: newId, ...customerData });
        showMessage('Customer added successfully!', 'success');
    }
    
    closeCustomerModal();
    loadCustomers();
    updateVehicleOwnerOptions();
}

function editCustomer(customerId) {
    openCustomerModal(customerId);
}

function deleteCustomer(customerId) {
    if (confirm('Are you sure you want to delete this customer?')) {
        customers = customers.filter(c => c.id !== customerId);
        showMessage('Customer deleted successfully!', 'success');
        loadCustomers();
    }
}

function searchCustomers() {
    const searchTerm = document.getElementById('customerSearch').value.toLowerCase();
    const filteredCustomers = customers.filter(customer => 
        customer.name.toLowerCase().includes(searchTerm) ||
        customer.phone.includes(searchTerm)
    );
    
    const tbody = document.getElementById('customersTableBody');
    tbody.innerHTML = filteredCustomers.map(customer => `
        <tr>
            <td>${customer.id}</td>
            <td>${customer.name}</td>
            <td>${customer.phone}</td>
            <td>${customer.email || '-'}</td>
            <td>${customer.address || '-'}</td>
            <td>
                <button class="edit-btn" onclick="editCustomer(${customer.id})">Edit</button>
                <button class="delete-btn" onclick="deleteCustomer(${customer.id})">Delete</button>
            </td>
        </tr>
    `).join('');
}

// Vehicle management functions
function loadVehicles() {
    const tbody = document.getElementById('vehiclesTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = vehicles.map(vehicle => `
        <tr>
            <td>${vehicle.reg}</td>
            <td>${vehicle.make}</td>
            <td>${vehicle.model}</td>
            <td>${vehicle.year}</td>
            <td>${vehicle.ownerName}</td>
            <td>
                <button class="view-btn" onclick="viewServiceHistory('${vehicle.reg}')">History</button>
                <button class="edit-btn" onclick="editVehicle('${vehicle.reg}')">Edit</button>
                <button class="delete-btn" onclick="deleteVehicle('${vehicle.reg}')">Delete</button>
            </td>
        </tr>
    `).join('');
}

function updateVehicleOwnerOptions() {
    const select = document.getElementById('vehicleOwner');
    if (!select) return;
    
    select.innerHTML = '<option value="">Select Owner</option>' +
        customers.map(customer => 
            `<option value="${customer.id}">${customer.name}</option>`
        ).join('');
}

function openVehicleModal(vehicleReg = null) {
    const modal = document.getElementById('vehicleModal');
    const title = document.getElementById('vehicleModalTitle');
    const form = document.getElementById('vehicleForm');
    
    updateVehicleOwnerOptions();
    
    if (vehicleReg) {
        const vehicle = vehicles.find(v => v.reg === vehicleReg);
        title.textContent = 'Edit Vehicle';
        document.getElementById('vehicleReg').value = vehicle.reg;
        document.getElementById('vehicleMake').value = vehicle.make;
        document.getElementById('vehicleModel').value = vehicle.model;
        document.getElementById('vehicleYear').value = vehicle.year;
        document.getElementById('vehicleOwner').value = vehicle.ownerId;
        form.dataset.vehicleReg = vehicleReg;
    } else {
        title.textContent = 'Add Vehicle';
        form.reset();
        delete form.dataset.vehicleReg;
    }
    
    modal.style.display = 'block';
}

function closeVehicleModal() {
    document.getElementById('vehicleModal').style.display = 'none';
}

function handleVehicleSubmit(event) {
    event.preventDefault();
    
    const form = event.target;
    const originalReg = form.dataset.vehicleReg;
    const owner = customers.find(c => c.id === parseInt(document.getElementById('vehicleOwner').value));
    
    const vehicleData = {
        reg: document.getElementById('vehicleReg').value,
        make: document.getElementById('vehicleMake').value,
        model: document.getElementById('vehicleModel').value,
        year: parseInt(document.getElementById('vehicleYear').value),
        ownerId: parseInt(document.getElementById('vehicleOwner').value),
        ownerName: owner.name
    };
    
    if (originalReg) {
        // Edit existing vehicle
        const index = vehicles.findIndex(v => v.reg === originalReg);
        vehicles[index] = vehicleData;
        showMessage('Vehicle updated successfully!', 'success');
    } else {
        // Add new vehicle
        vehicles.push(vehicleData);
        showMessage('Vehicle added successfully!', 'success');
    }
    
    closeVehicleModal();
    loadVehicles();
    updateServiceVehicleOptions();
}

function editVehicle(vehicleReg) {
    openVehicleModal(vehicleReg);
}

function deleteVehicle(vehicleReg) {
    if (confirm('Are you sure you want to delete this vehicle?')) {
        vehicles = vehicles.filter(v => v.reg !== vehicleReg);
        showMessage('Vehicle deleted successfully!', 'success');
        loadVehicles();
    }
}

function viewServiceHistory(vehicleReg) {
    const vehicleServices = services.filter(s => s.vehicleReg === vehicleReg);
    alert(`Service history for ${vehicleReg}:\n${vehicleServices.length} services found`);
}

// Service management functions
function loadServices() {
    const tbody = document.getElementById('servicesTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = services.map(service => {
        const vehicle = vehicles.find(v => v.reg === service.vehicleReg);
        const customer = customers.find(c => c.id === service.customerId);
        
        return `
            <tr>
                <td>${service.jobNumber}</td>
                <td>${service.date}</td>
                <td>${service.vehicleReg} - ${vehicle?.make} ${vehicle?.model}</td>
                <td>${customer?.name}</td>
                <td>${service.serviceType.replace('-', ' ').toUpperCase()}</td>
                <td>${service.mechanic}</td>
                <td><span class="status-badge ${service.status}">${service.status.replace('-', ' ').toUpperCase()}</span></td>
                <td>
                    <button class="edit-btn" onclick="editService('${service.jobNumber}')">Edit</button>
                    <button class="view-btn" onclick="viewService('${service.jobNumber}')">View</button>
                    <button class="primary-btn" onclick="createBill('${service.jobNumber}')">Bill</button>
                </td>
            </tr>
        `;
    }).join('');
}

function updateServiceVehicleOptions() {
    const select = document.getElementById('serviceVehicle');
    if (!select) return;
    
    select.innerHTML = '<option value="">Select Vehicle</option>' +
        vehicles.map(vehicle => 
            `<option value="${vehicle.reg}">${vehicle.reg} - ${vehicle.make} ${vehicle.model} (${vehicle.ownerName})</option>`
        ).join('');
}

function openServiceModal(jobNumber = null) {
    const modal = document.getElementById('serviceModal');
    const title = document.getElementById('serviceModalTitle');
    const form = document.getElementById('serviceForm');
    
    updateServiceVehicleOptions();
    
    if (jobNumber) {
        const service = services.find(s => s.jobNumber === jobNumber);
        title.textContent = 'Edit Service Job';
        document.getElementById('jobNumber').value = service.jobNumber;
        document.getElementById('serviceDate').value = service.date;
        document.getElementById('serviceVehicle').value = service.vehicleReg;
        document.getElementById('serviceMechanic').value = service.mechanic;
        document.getElementById('serviceType').value = service.serviceType;
        document.getElementById('serviceDescription').value = service.description;
        document.getElementById('laborCost').value = service.laborCost;
        
        // Load service items
        const itemsContainer = document.getElementById('serviceItems');
        itemsContainer.innerHTML = service.items.map(item => `
            <div class="service-item">
                <input type="text" placeholder="Item/Part name" class="item-name" value="${item.name}">
                <input type="number" placeholder="Quantity" class="item-qty" min="1" value="${item.qty}">
                <input type="number" placeholder="Unit Price" class="item-price" step="0.01" value="${item.price}">
                <button type="button" class="remove-item" onclick="removeServiceItem(this)">×</button>
            </div>
        `).join('');
        
        form.dataset.jobNumber = jobNumber;
    } else {
        title.textContent = 'New Service Job';
        form.reset();
        document.getElementById('jobNumber').value = generateJobNumber();
        document.getElementById('serviceDate').value = new Date().toISOString().slice(0, 10);
        
        // Reset service items
        document.getElementById('serviceItems').innerHTML = `
            <div class="service-item">
                <input type="text" placeholder="Item/Part name" class="item-name">
                <input type="number" placeholder="Quantity" class="item-qty" min="1">
                <input type="number" placeholder="Unit Price" class="item-price" step="0.01">
                <button type="button" class="remove-item" onclick="removeServiceItem(this)">×</button>
            </div>
        `;
        
        delete form.dataset.jobNumber;
    }
    
    modal.style.display = 'block';
}

function closeServiceModal() {
    document.getElementById('serviceModal').style.display = 'none';
}

function addServiceItem() {
    const container = document.getElementById('serviceItems');
    const newItem = document.createElement('div');
    newItem.className = 'service-item';
    newItem.innerHTML = `
        <input type="text" placeholder="Item/Part name" class="item-name">
        <input type="number" placeholder="Quantity" class="item-qty" min="1">
        <input type="number" placeholder="Unit Price" class="item-price" step="0.01">
        <button type="button" class="remove-item" onclick="removeServiceItem(this)">×</button>
    `;
    container.appendChild(newItem);
}

function removeServiceItem(button) {
    button.parentElement.remove();
}

function handleServiceSubmit(event) {
    event.preventDefault();
    
    const form = event.target;
    const originalJobNumber = form.dataset.jobNumber;
    const vehicleReg = document.getElementById('serviceVehicle').value;
    const vehicle = vehicles.find(v => v.reg === vehicleReg);
    
    // Collect service items
    const itemElements = document.querySelectorAll('.service-item');
    const items = Array.from(itemElements).map(item => ({
        name: item.querySelector('.item-name').value,
        qty: parseInt(item.querySelector('.item-qty').value) || 0,
        price: parseFloat(item.querySelector('.item-price').value) || 0
    })).filter(item => item.name && item.qty > 0);
    
    const serviceData = {
        jobNumber: document.getElementById('jobNumber').value,
        date: document.getElementById('serviceDate').value,
        vehicleReg: vehicleReg,
        customerId: vehicle.ownerId,
        serviceType: document.getElementById('serviceType').value,
        mechanic: document.getElementById('serviceMechanic').value,
        description: document.getElementById('serviceDescription').value,
        items: items,
        laborCost: parseFloat(document.getElementById('laborCost').value) || 0,
        status: 'pending'
    };
    
    if (originalJobNumber) {
        // Edit existing service
        const index = services.findIndex(s => s.jobNumber === originalJobNumber);
        services[index] = { ...services[index], ...serviceData };
        showMessage('Service job updated successfully!', 'success');
    } else {
        // Add new service
        services.push(serviceData);
        showMessage('Service job created successfully!', 'success');
    }
    
    closeServiceModal();
    loadServices();
}

function editService(jobNumber) {
    openServiceModal(jobNumber);
}

function viewService(jobNumber) {
    const service = services.find(s => s.jobNumber === jobNumber);
    const vehicle = vehicles.find(v => v.reg === service.vehicleReg);
    const customer = customers.find(c => c.id === service.customerId);
    
    alert(`Service Details:\nJob: ${service.jobNumber}\nVehicle: ${vehicle.make} ${vehicle.model}\nCustomer: ${customer.name}\nStatus: ${service.status}`);
}

function createBill(jobNumber) {
    // Redirect to billing page with job number
    window.location.href = `billing.html?job=${jobNumber}`;
}

// Billing functions
function loadBills() {
    const tbody = document.getElementById('billsTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = bills.map(bill => {
        const customer = customers.find(c => c.id === bill.customerId);
        
        return `
            <tr>
                <td>${bill.billNumber}</td>
                <td>${bill.date}</td>
                <td>${customer?.name}</td>
                <td>${bill.vehicleReg}</td>
                <td>$${bill.total.toFixed(2)}</td>
                <td><span class="status-badge ${bill.status}">${bill.status.toUpperCase()}</span></td>
                <td>
                    <button class="view-btn" onclick="viewBill('${bill.billNumber}')">View</button>
                    <button class="primary-btn" onclick="printBill('${bill.billNumber}')">Print</button>
                    <button class="secondary-btn" onclick="downloadBill('${bill.billNumber}')">PDF</button>
                </td>
            </tr>
        `;
    }).join('');
}

function openBillModal(jobNumber = null) {
    const modal = document.getElementById('billModal');
    const form = document.getElementById('billForm');
    
    // Generate new bill number
    document.getElementById('billNumber').value = generateBillNumber();
    document.getElementById('billDate').value = new Date().toISOString().slice(0, 10);
    
    // Populate service job options
    const serviceSelect = document.getElementById('billServiceJob');
    serviceSelect.innerHTML = '<option value="">Select Service Job</option>' +
        services.filter(s => s.status === 'completed').map(service => {
            const vehicle = vehicles.find(v => v.reg === service.vehicleReg);
            const customer = customers.find(c => c.id === service.customerId);
            return `<option value="${service.jobNumber}">${service.jobNumber} - ${service.serviceType.replace('-', ' ')} (${service.vehicleReg} - ${customer?.name})</option>`;
        }).join('');
    
    // Pre-select job if provided
    if (jobNumber) {
        serviceSelect.value = jobNumber;
        loadServiceDetails();
    }
    
    modal.style.display = 'block';
}

function closeBillModal() {
    document.getElementById('billModal').style.display = 'none';
}

function loadServiceDetails() {
    const jobNumber = document.getElementById('billServiceJob').value;
    if (!jobNumber) return;
    
    const service = services.find(s => s.jobNumber === jobNumber);
    const vehicle = vehicles.find(v => v.reg === service.vehicleReg);
    const customer = customers.find(c => c.id === service.customerId);
    
    // Update customer info
    document.getElementById('customerInfo').innerHTML = `
        <strong>${customer.name}</strong><br>
        Phone: ${customer.phone}<br>
        Email: ${customer.email || 'N/A'}<br>
        Address: ${customer.address || 'N/A'}
    `;
    
    // Update vehicle info
    document.getElementById('vehicleInfo').innerHTML = `
        <strong>${vehicle.reg}</strong><br>
        ${vehicle.make} ${vehicle.model}<br>
        Year: ${vehicle.year}
    `;
    
    // Update bill items
    const tbody = document.getElementById('billItemsTable');
    let subtotal = 0;
    
    const itemsHtml = service.items.map(item => {
        const total = item.qty * item.price;
        subtotal += total;
        return `
            <tr>
                <td>${item.name}</td>
                <td>${item.qty}</td>
                <td>$${item.price.toFixed(2)}</td>
                <td>$${total.toFixed(2)}</td>
            </tr>
        `;
    }).join('');
    
    // Add labor cost
    if (service.laborCost > 0) {
        subtotal += service.laborCost;
        tbody.innerHTML = itemsHtml + `
            <tr>
                <td>Labor</td>
                <td>1</td>
                <td>$${service.laborCost.toFixed(2)}</td>
                <td>$${service.laborCost.toFixed(2)}</td>
            </tr>
        `;
    } else {
        tbody.innerHTML = itemsHtml;
    }
    
    // Update totals
    const tax = subtotal * 0.1; // 10% tax
    const total = subtotal + tax;
    
    document.getElementById('billSubtotal').textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById('billTax').textContent = `$${tax.toFixed(2)}`;
    document.getElementById('billTotal').textContent = `$${total.toFixed(2)}`;
}

function handleBillSubmit(event) {
    event.preventDefault();
    
    const jobNumber = document.getElementById('billServiceJob').value;
    const service = services.find(s => s.jobNumber === jobNumber);
    const vehicle = vehicles.find(v => v.reg === service.vehicleReg);
    
    const subtotal = service.items.reduce((sum, item) => sum + (item.qty * item.price), 0) + service.laborCost;
    const tax = subtotal * 0.1;
    const total = subtotal + tax;
    
    const billData = {
        billNumber: document.getElementById('billNumber').value,
        date: document.getElementById('billDate').value,
        jobNumber: jobNumber,
        customerId: service.customerId,
        vehicleReg: service.vehicleReg,
        subtotal: subtotal,
        tax: tax,
        total: total,
        status: 'unpaid'
    };
    
    bills.push(billData);
    
    // Update service status to completed
    service.status = 'completed';
    
    showMessage('Bill generated successfully!', 'success');
    closeBillModal();
    loadBills();
}

function viewBill(billNumber) {
    const bill = bills.find(b => b.billNumber === billNumber);
    alert(`Bill Details:\nNumber: ${bill.billNumber}\nTotal: $${bill.total.toFixed(2)}\nStatus: ${bill.status}`);
}

function printBill(billNumber) {
    alert(`Printing bill ${billNumber}...`);
}

function downloadBill(billNumber) {
    alert(`Downloading PDF for bill ${billNumber}...`);
}

// Reports functions
function generateDailyReport() {
    const date = document.getElementById('dailyReportDate').value;
    const dailyServices = services.filter(s => s.date === date);
    
    const reportHtml = `
        <h3>Daily Service Report - ${date}</h3>
        <p>Total Services: ${dailyServices.length}</p>
        <p>Completed: ${dailyServices.filter(s => s.status === 'completed').length}</p>
        <p>Pending: ${dailyServices.filter(s => s.status === 'pending').length}</p>
    `;
    
    document.getElementById('reportDisplay').innerHTML = reportHtml;
}

function generateMonthlyReport() {
    const month = document.getElementById('monthlyReportMonth').value;
    const monthlyBills = bills.filter(b => b.date.startsWith(month));
    const revenue = monthlyBills.reduce((sum, bill) => sum + bill.total, 0);
    
    const reportHtml = `
        <h3>Monthly Revenue Report - ${month}</h3>
        <p>Total Bills: ${monthlyBills.length}</p>
        <p>Total Revenue: $${revenue.toFixed(2)}</p>
        <p>Average Bill: $${monthlyBills.length ? (revenue / monthlyBills.length).toFixed(2) : '0.00'}</p>
    `;
    
    document.getElementById('reportDisplay').innerHTML = reportHtml;
}

function generateMechanicReport() {
    const mechanics = {};
    services.forEach(service => {
        if (!mechanics[service.mechanic]) {
            mechanics[service.mechanic] = 0;
        }
        mechanics[service.mechanic]++;
    });
    
    const reportHtml = `
        <h3>Mechanic Performance Report</h3>
        ${Object.entries(mechanics).map(([mechanic, count]) => 
            `<p>${mechanic}: ${count} jobs</p>`
        ).join('')}
    `;
    
    document.getElementById('reportDisplay').innerHTML = reportHtml;
}

function generateServiceAnalysis() {
    const serviceTypes = {};
    services.forEach(service => {
        if (!serviceTypes[service.serviceType]) {
            serviceTypes[service.serviceType] = 0;
        }
        serviceTypes[service.serviceType]++;
    });
    
    const reportHtml = `
        <h3>Service Types Analysis</h3>
        ${Object.entries(serviceTypes).map(([type, count]) => 
            `<p>${type.replace('-', ' ').toUpperCase()}: ${count} services</p>`
        ).join('')}
    `;
    
    document.getElementById('reportDisplay').innerHTML = reportHtml;
}

// Event listeners
document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    checkAuth();
    
    // Login form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    // Customer form
    const customerForm = document.getElementById('customerForm');
    if (customerForm) {
        customerForm.addEventListener('submit', handleCustomerSubmit);
        loadCustomers();
    }
    
    // Vehicle form
    const vehicleForm = document.getElementById('vehicleForm');
    if (vehicleForm) {
        vehicleForm.addEventListener('submit', handleVehicleSubmit);
        loadVehicles();
    }
    
    // Service form
    const serviceForm = document.getElementById('serviceForm');
    if (serviceForm) {
        serviceForm.addEventListener('submit', handleServiceSubmit);
        loadServices();
    }
    
    // Bill form
    const billForm = document.getElementById('billForm');
    if (billForm) {
        billForm.addEventListener('submit', handleBillSubmit);
        loadBills();
        
        // Check for job parameter in URL
        const urlParams = new URLSearchParams(window.location.search);
        const jobParam = urlParams.get('job');
        if (jobParam) {
            openBillModal(jobParam);
        }
    }
    
    // Load dashboard stats
    if (document.getElementById('totalVehicles')) {
        loadDashboardStats();
    }
    
    // Modal close on outside click
    window.addEventListener('click', function(event) {
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => {
            if (event.target === modal) {
                modal.style.display = 'none';
            }
        });
    });
});