---
description: Implementasi Fitur Rekening Transfer Pembayaran Admin
---

# Rancangan Implementasi: Rekening Transfer Pembayaran Admin

## 📋 Deskripsi Fitur
Menambahkan fitur untuk menampilkan informasi rekening tujuan transfer pembayaran kepada pembeli, dimana admin dapat mengubah nomor rekening dan nama pemegang rekening melalui dashboard admin.

---

## 🎯 Tujuan
1. Pembeli dapat melihat informasi rekening tujuan saat melakukan pemesanan
2. Admin dapat mengelola (melihat dan mengubah) informasi rekening platform
3. Informasi rekening tersimpan secara terpusat di Firestore
4. Perubahan rekening langsung terlihat oleh semua pembeli

---

## 🗂️ Struktur Database (Firestore)

### Collection: `platform_settings`
```
platform_settings/
  └── payment_account (document)
      ├── bank_name: string (e.g., "BCA")
      ├── account_number: string (e.g., "1234567890")
      ├── account_holder: string (e.g., "PT AgriConnect Indonesia")
      ├── updated_at: timestamp
      └── updated_by: string (admin email)
```

**Catatan:** Gunakan document ID tetap `payment_account` untuk memudahkan akses.

---

## 📐 Komponen yang Perlu Dibuat/Dimodifikasi

### 1. **Admin Dashboard** (`index.html`)

#### A. Section Pengaturan Rekening (Baru)
Lokasi: Setelah section "User Lists Buttons" di admin dashboard

```html
<!-- Payment Account Settings Section -->
<div class="bg-white rounded-xl p-6 card-shadow mb-8">
    <div class="flex items-center justify-between mb-6">
        <div>
            <h2 class="text-2xl font-bold text-gray-800">💳 Rekening Transfer Platform</h2>
            <p class="text-sm text-gray-500 mt-1">Kelola informasi rekening untuk pembayaran pembeli</p>
        </div>
        <button onclick="handleEditPaymentAccount()" 
                class="bg-purple-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-purple-700 transition">
            ✏️ Edit Rekening
        </button>
    </div>
    
    <!-- Current Account Info Display -->
    <div class="grid md:grid-cols-3 gap-6">
        <div class="bg-blue-50 rounded-lg p-4">
            <p class="text-sm text-gray-600 mb-1">Nama Bank</p>
            <p class="text-lg font-bold text-gray-800" id="adminBankName">-</p>
        </div>
        <div class="bg-green-50 rounded-lg p-4">
            <p class="text-sm text-gray-600 mb-1">Nomor Rekening</p>
            <p class="text-lg font-bold text-gray-800" id="adminAccountNumber">-</p>
        </div>
        <div class="bg-purple-50 rounded-lg p-4">
            <p class="text-sm text-gray-600 mb-1">Atas Nama</p>
            <p class="text-lg font-bold text-gray-800" id="adminAccountHolder">-</p>
        </div>
    </div>
    
    <div class="mt-4 text-xs text-gray-500">
        <p>Terakhir diubah: <span id="adminAccountUpdatedAt">-</span></p>
        <p>Oleh: <span id="adminAccountUpdatedBy">-</span></p>
    </div>
</div>
```

#### B. Modal Edit Rekening (Baru)
Lokasi: Sebelum closing tag `</body>`

```html
<!-- Edit Payment Account Modal -->
<div id="editPaymentAccountModal" class="hidden fixed inset-0 bg-black bg-opacity-50 items-center justify-center p-4 z-50">
    <div class="bg-white rounded-2xl card-shadow p-8 max-w-md w-full">
        <div class="flex items-center justify-between mb-6">
            <h2 class="text-2xl font-bold text-gray-800">Edit Rekening Platform</h2>
            <button onclick="handleClosePaymentAccountModal()" class="text-gray-500 hover:text-gray-700 text-2xl">
                ×
            </button>
        </div>
        
        <form id="paymentAccountForm" class="space-y-4">
            <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Nama Bank *</label>
                <select id="editBankName" required
                    class="w-full px-4 py-3 border border-gray-300 rounded-lg input-focus outline-none">
                    <option value="">Pilih Bank</option>
                    <option value="BCA">BCA</option>
                    <option value="Mandiri">Mandiri</option>
                    <option value="BNI">BNI</option>
                    <option value="BRI">BRI</option>
                    <option value="BSI">BSI</option>
                    <option value="CIMB">CIMB Niaga</option>
                    <option value="Permata">Permata Bank</option>
                    <option value="Danamon">Danamon</option>
                </select>
            </div>
            
            <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Nomor Rekening *</label>
                <input type="text" id="editAccountNumber" required
                    class="w-full px-4 py-3 border border-gray-300 rounded-lg input-focus outline-none"
                    placeholder="1234567890">
            </div>
            
            <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Atas Nama *</label>
                <input type="text" id="editAccountHolder" required
                    class="w-full px-4 py-3 border border-gray-300 rounded-lg input-focus outline-none"
                    placeholder="PT AgriConnect Indonesia">
            </div>
            
            <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <p class="text-sm text-yellow-800">
                    ⚠️ <strong>Perhatian:</strong> Perubahan rekening akan langsung terlihat oleh semua pembeli.
                </p>
            </div>
            
            <button type="submit" 
                class="w-full bg-purple-600 text-white py-3 rounded-lg font-semibold hover:bg-purple-700 transition">
                💾 Simpan Perubahan
            </button>
        </form>
    </div>
</div>
```

---

### 2. **Purchase Modal - Buyer Side** (`index.html`)

#### Modifikasi Modal Pembelian
Lokasi: Di dalam modal pembelian yang sudah ada (cari `id="purchaseModal"`)

Tambahkan section informasi rekening setelah form quantity dan sebelum upload bukti transfer:

```html
<!-- Payment Account Information -->
<div class="bg-gradient-to-r from-blue-50 to-purple-50 border-2 border-blue-200 rounded-xl p-6 mb-6">
    <h3 class="text-lg font-bold text-gray-800 mb-4 flex items-center">
        <span class="text-2xl mr-2">💳</span>
        Informasi Transfer Pembayaran
    </h3>
    
    <div class="space-y-3">
        <div class="bg-white rounded-lg p-4">
            <p class="text-sm text-gray-600 mb-1">Bank Tujuan</p>
            <p class="text-xl font-bold text-gray-800" id="buyerBankName">Memuat...</p>
        </div>
        
        <div class="bg-white rounded-lg p-4">
            <p class="text-sm text-gray-600 mb-1">Nomor Rekening</p>
            <div class="flex items-center justify-between">
                <p class="text-xl font-bold text-blue-600" id="buyerAccountNumber">Memuat...</p>
                <button type="button" onclick="copyAccountNumber()" 
                        class="text-sm bg-blue-100 text-blue-700 px-3 py-1 rounded-lg hover:bg-blue-200 transition">
                    📋 Salin
                </button>
            </div>
        </div>
        
        <div class="bg-white rounded-lg p-4">
            <p class="text-sm text-gray-600 mb-1">Atas Nama</p>
            <p class="text-lg font-semibold text-gray-800" id="buyerAccountHolder">Memuat...</p>
        </div>
    </div>
    
    <div class="mt-4 bg-yellow-50 border border-yellow-200 rounded-lg p-3">
        <p class="text-xs text-yellow-800">
            ℹ️ Silakan transfer sesuai total pembayaran ke rekening di atas, lalu upload bukti transfer.
        </p>
    </div>
</div>
```

---

### 3. **JavaScript Functions** (`js/app.js`)

#### A. Load Payment Account Info (untuk Admin)
```javascript
// ============================================================================
// PAYMENT ACCOUNT MANAGEMENT
// ============================================================================

// Load payment account settings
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
```

#### B. Load Payment Account Info (untuk Buyer)
```javascript
// Load payment account for buyer (in purchase modal)
async function loadPaymentAccountForBuyer() {
    try {
        const docRef = db.collection('platform_settings').doc('payment_account');
        const doc = await docRef.get();
        
        if (doc.exists) {
            const data = doc.data();
            displayPaymentAccountForBuyer(data);
        } else {
            displayPaymentAccountForBuyer({
                bank_name: 'Belum diatur',
                account_number: 'Belum diatur',
                account_holder: 'Belum diatur'
            });
        }
    } catch (error) {
        console.error('Error loading payment account for buyer:', error);
        displayPaymentAccountForBuyer({
            bank_name: 'Error',
            account_number: 'Error',
            account_holder: 'Error'
        });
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
```

#### C. Event Listeners
```javascript
// Add to existing DOMContentLoaded or initialization section

// Payment Account Form Submit Handler
document.getElementById('paymentAccountForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = {
        bank_name: document.getElementById('editBankName').value,
        account_number: document.getElementById('editAccountNumber').value,
        account_holder: document.getElementById('editAccountHolder').value
    };
    
    await savePaymentAccountSettings(formData);
});
```

---

## 🔄 Alur Kerja (Workflow)

### Admin Side:
1. Admin login ke dashboard admin
2. Sistem otomatis meload informasi rekening dari Firestore
3. Admin klik tombol "Edit Rekening"
4. Modal edit muncul dengan data rekening saat ini
5. Admin mengubah informasi (bank, nomor, nama)
6. Admin klik "Simpan Perubahan"
7. Data tersimpan ke Firestore dengan timestamp dan email admin
8. Modal tertutup dan tampilan diperbarui

### Buyer Side:
1. Pembeli browse komoditas dan klik "Hubungi Petani"
2. Modal pembelian muncul
3. Sistem otomatis meload informasi rekening dari Firestore
4. Pembeli melihat informasi rekening tujuan transfer
5. Pembeli dapat menyalin nomor rekening dengan tombol "Salin"
6. Pembeli melakukan transfer
7. Pembeli upload bukti transfer
8. Pembeli submit order

---

## 📝 Checklist Implementasi

### Phase 1: Database Setup
- [ ] Buat collection `platform_settings` di Firestore
- [ ] Buat document `payment_account` dengan field default
- [ ] Set Firestore rules untuk admin-only write access

### Phase 2: Admin Dashboard
- [ ] Tambahkan section "Rekening Transfer Platform" di admin dashboard
- [ ] Buat modal edit rekening
- [ ] Implementasi fungsi `loadPaymentAccountSettings()`
- [ ] Implementasi fungsi `handleEditPaymentAccount()`
- [ ] Implementasi fungsi `savePaymentAccountSettings()`
- [ ] Tambahkan event listener untuk form submit
- [ ] Panggil `loadPaymentAccountSettings()` saat admin dashboard load

### Phase 3: Buyer Purchase Modal
- [ ] Tambahkan section informasi rekening di purchase modal
- [ ] Implementasi fungsi `loadPaymentAccountForBuyer()`
- [ ] Implementasi fungsi `copyAccountNumber()`
- [ ] Panggil `loadPaymentAccountForBuyer()` saat purchase modal dibuka
- [ ] Test copy to clipboard functionality

### Phase 4: Testing
- [ ] Test admin dapat melihat rekening
- [ ] Test admin dapat mengubah rekening
- [ ] Test perubahan tersimpan dengan benar
- [ ] Test pembeli dapat melihat rekening
- [ ] Test tombol salin nomor rekening
- [ ] Test tampilan di berbagai ukuran layar

### Phase 5: Security & Validation
- [ ] Validasi input form (tidak boleh kosong)
- [ ] Validasi nomor rekening (hanya angka)
- [ ] Set Firestore security rules
- [ ] Test unauthorized access

---

## 🔒 Firestore Security Rules

Tambahkan rules berikut di Firestore Rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Platform settings - Admin only can write, everyone can read
    match /platform_settings/{document=**} {
      allow read: if true;  // Everyone can read
      allow write: if request.auth != null && 
                     request.auth.token.email in [
                       'admin@agriconnect.com',
                       'superadmin@agriconnect.com'
                     ];
    }
    
    // ... existing rules ...
  }
}
```

---

## 🎨 UI/UX Considerations

1. **Admin Dashboard:**
   - Informasi rekening ditampilkan dengan jelas
   - Tombol edit mudah ditemukan
   - Modal edit sederhana dan intuitif
   - Warning message saat akan menyimpan perubahan

2. **Buyer Purchase Modal:**
   - Informasi rekening menonjol dengan background gradient
   - Nomor rekening dalam font besar dan bold
   - Tombol copy untuk kemudahan
   - Instruksi jelas untuk pembeli

3. **Responsive Design:**
   - Grid layout untuk desktop
   - Stack layout untuk mobile
   - Font size yang readable di semua device

---

## 🚀 Estimasi Waktu Implementasi

- **Phase 1 (Database):** 15 menit
- **Phase 2 (Admin):** 45 menit
- **Phase 3 (Buyer):** 30 menit
- **Phase 4 (Testing):** 30 menit
- **Phase 5 (Security):** 15 menit

**Total:** ~2.5 jam

---

## 📌 Catatan Tambahan

1. **Default Values:** Saat pertama kali, admin perlu set rekening platform
2. **Validation:** Pastikan nomor rekening hanya berisi angka
3. **Audit Trail:** Simpan siapa dan kapan rekening diubah
4. **Backup:** Pertimbangkan untuk menyimpan history perubahan rekening
5. **Notification:** (Optional) Kirim notifikasi ke admin saat rekening diubah

---

## 🔄 Future Enhancements

1. Multiple payment methods (e-wallet, QRIS)
2. Payment gateway integration
3. Automatic payment verification
4. Payment history tracking
5. Multi-currency support

---

**Dibuat:** 2025-12-12  
**Status:** Ready for Implementation  
**Priority:** High
