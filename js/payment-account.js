// ============================================================================
// PAYMENT ACCOUNT MANAGEMENT
// ============================================================================

// Load payment account settings for admin
async function loadPaymentAccountSettings() {
    try {
        const docRef = db.collection('platform_settings').doc('payment_account');
        const doc = await docRef.get();

        if (doc.exists) {
            const data = doc.data();
            displayPaymentAccountSettings(data);
        } else {
            // Set default values if not exists
            displayPaymentAccountSettings({
                bank_name: '-',
                account_number: '-',
                account_holder: '-',
                updated_at: null,
                updated_by: '-'
            });
        }
    } catch (error) {
        console.error('Error loading payment account:', error);
    }
}

// Display payment account settings in admin dashboard
function displayPaymentAccountSettings(data) {
    const bankNameEl = document.getElementById('adminBankName');
    const accountNumberEl = document.getElementById('adminAccountNumber');
    const accountHolderEl = document.getElementById('adminAccountHolder');
    const updatedAtEl = document.getElementById('adminAccountUpdatedAt');
    const updatedByEl = document.getElementById('adminAccountUpdatedBy');

    if (bankNameEl) bankNameEl.textContent = data.bank_name || '-';
    if (accountNumberEl) accountNumberEl.textContent = data.account_number || '-';
    if (accountHolderEl) accountHolderEl.textContent = data.account_holder || '-';

    if (updatedAtEl && data.updated_at) {
        const date = data.updated_at.toDate();
        updatedAtEl.textContent = date.toLocaleString('id-ID');
    } else if (updatedAtEl) {
        updatedAtEl.textContent = '-';
    }

    if (updatedByEl) updatedByEl.textContent = data.updated_by || '-';
}

// Handle edit payment account button
function handleEditPaymentAccount() {
    const modal = document.getElementById('editPaymentAccountModal');
    if (!modal) return;

    // Load current data into form
    loadCurrentPaymentAccountToForm();

    // Show modal
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

// Load current payment account data to edit form
async function loadCurrentPaymentAccountToForm() {
    try {
        const docRef = db.collection('platform_settings').doc('payment_account');
        const doc = await docRef.get();

        if (doc.exists) {
            const data = doc.data();
            document.getElementById('editBankName').value = data.bank_name || '';
            document.getElementById('editAccountNumber').value = data.account_number || '';
            document.getElementById('editAccountHolder').value = data.account_holder || '';
        }
    } catch (error) {
        console.error('Error loading payment account to form:', error);
    }
}

// Handle close payment account modal
function handleClosePaymentAccountModal() {
    const modal = document.getElementById('editPaymentAccountModal');
    if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    }
}

// Save payment account settings
async function savePaymentAccountSettings(formData) {
    try {
        const user = auth.currentUser;
        if (!user) {
            alert('Anda harus login sebagai admin!');
            return;
        }

        const docRef = db.collection('platform_settings').doc('payment_account');

        await docRef.set({
            bank_name: formData.bank_name,
            account_number: formData.account_number,
            account_holder: formData.account_holder,
            updated_at: firebase.firestore.FieldValue.serverTimestamp(),
            updated_by: user.email
        });

        alert('✅ Rekening platform berhasil diperbarui!');
        handleClosePaymentAccountModal();

        // Reload settings
        loadPaymentAccountSettings();
    } catch (error) {
        console.error('Error saving payment account:', error);
        alert('❌ Gagal menyimpan rekening: ' + error.message);
    }
}

// Load payment account for buyer (in purchase modal or info display)
async function loadPaymentAccountForBuyer() {
    try {
        const docRef = db.collection('platform_settings').doc('payment_account');
        const doc = await docRef.get();

        if (doc.exists) {
            const data = doc.data();
            displayPaymentAccountForBuyer(data);
            return data;
        } else {
            const defaultData = {
                bank_name: 'Belum diatur',
                account_number: 'Belum diatur',
                account_holder: 'Belum diatur'
            };
            displayPaymentAccountForBuyer(defaultData);
            return defaultData;
        }
    } catch (error) {
        console.error('Error loading payment account for buyer:', error);
        const errorData = {
            bank_name: 'Error',
            account_number: 'Error',
            account_holder: 'Error'
        };
        displayPaymentAccountForBuyer(errorData);
        return errorData;
    }
}

// Display payment account in buyer's purchase modal
function displayPaymentAccountForBuyer(data) {
    const bankNameEl = document.getElementById('buyerBankName');
    const accountNumberEl = document.getElementById('buyerAccountNumber');
    const accountHolderEl = document.getElementById('buyerAccountHolder');

    if (bankNameEl) bankNameEl.textContent = data.bank_name;
    if (accountNumberEl) accountNumberEl.textContent = data.account_number;
    if (accountHolderEl) accountHolderEl.textContent = data.account_holder;
}

// Copy account number to clipboard
function copyAccountNumber() {
    const accountNumber = document.getElementById('buyerAccountNumber').textContent;

    // Create temporary textarea
    const textarea = document.createElement('textarea');
    textarea.value = accountNumber;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);

    // Select and copy
    textarea.select();
    document.execCommand('copy');

    // Remove textarea
    document.body.removeChild(textarea);

    // Show feedback
    alert('✅ Nomor rekening berhasil disalin: ' + accountNumber);
}

// Expose functions to window
window.loadPaymentAccountSettings = loadPaymentAccountSettings;
window.handleEditPaymentAccount = handleEditPaymentAccount;
window.handleClosePaymentAccountModal = handleClosePaymentAccountModal;
window.savePaymentAccountSettings = savePaymentAccountSettings;
window.loadPaymentAccountForBuyer = loadPaymentAccountForBuyer;
window.copyAccountNumber = copyAccountNumber;
