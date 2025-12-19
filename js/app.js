// AgriConnect - Main Application Script (Modular Version)
// This file contains core initialization and page navigation functions

// AgriConnect - Main Application Script (Modular Version)
// This file contains core initialization and page navigation functions

// State variables are now managed by auth.js and exposed to window


// ============================================================================
// ADMIN CONFIGURATION
// ============================================================================
const ADMIN_EMAILS = [
    'admin@agriconnect.com',
    'superadmin@agriconnect.com'
];

// Check if user is admin
function isAdmin(email) {
    return ADMIN_EMAILS.includes(email.toLowerCase());
}

// ============================================================================
// COMMODITIES LIST
// ============================================================================
const COMMODITIES = [
    { value: 'kentang', label: 'Kentang' },
    { value: 'wortel', label: 'Wortel' },
    { value: 'singkong', label: 'Singkong' },
    { value: 'jagung', label: 'Jagung' },
    { value: 'bawang-merah', label: 'Bawang Merah' },
    { value: 'bawang-putih', label: 'Bawang Putih' },
    { value: 'talas', label: 'Talas' },
    { value: 'lobak', label: 'Lobak' },
    { value: 'buncis', label: 'Buncis' },
    { value: 'brokoli', label: 'Brokoli' },
    { value: 'beras', label: 'Beras' },
    { value: 'tomat', label: 'Tomat' },
    { value: 'terong', label: 'Terong' },
    { value: 'timun', label: 'Timun' },
    { value: 'cabai', label: 'Cabai' },
    { value: 'kangkung', label: 'Kangkung' },
    { value: 'sawi', label: 'Sawi' },
    { value: 'seledri', label: 'Seledri' },
    { value: 'daun-bawang', label: 'Daun Bawang' },
    { value: 'jahe', label: 'Jahe' }
];

// ============================================================================
// PAGE NAVIGATION FUNCTIONS
// ============================================================================

function hideAllPages() {
    document.getElementById('roleSelectionPage').classList.add('hidden');
    document.getElementById('loginPage').classList.add('hidden');
    document.getElementById('registerPage').classList.add('hidden');
    document.getElementById('profilePage').classList.add('hidden');
    document.getElementById('marketProfilePage').classList.add('hidden');
    document.getElementById('dashboardPage').classList.add('hidden');
    document.getElementById('marketDashboardPage').classList.add('hidden');
    document.getElementById('adminDashboardPage').classList.add('hidden');
}

function showRoleSelection() {
    hideAllPages();
    document.getElementById('roleSelectionPage').classList.remove('hidden');
}

function showLogin(role) {
    hideAllPages();
    currentRole = role;
    document.getElementById('loginPage').classList.remove('hidden');
    document.getElementById('loginRoleTitle').textContent = role === 'petani' ? 'Petani' : 'Pasar';
}

function showRegister(role) {
    hideAllPages();
    currentRole = role;
    document.getElementById('registerPage').classList.remove('hidden');
    document.getElementById('registerRoleTitle').textContent = role === 'petani' ? 'Petani' : 'Pasar';
}

function showProfile() {
    hideAllPages();
    if (currentRole === 'pasar') {
        document.getElementById('marketProfilePage').classList.remove('hidden');
        loadMarketProfileData();
    } else {
        document.getElementById('profilePage').classList.remove('hidden');
        loadProfileData();
    }
}

function showDashboard() {
    hideAllPages();
    if (currentRole === 'pasar') {
        document.getElementById('marketDashboardPage').classList.remove('hidden');
        loadMarketDashboard();
    } else {
        document.getElementById('dashboardPage').classList.remove('hidden');
        loadDashboard();
    }
}

function showAdminDashboard() {
    hideAllPages();
    document.getElementById('adminDashboardPage').classList.remove('hidden');
    loadAdminDashboard();
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

// Helper function to convert file to base64
function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

// Get commodity label
function getCommodityLabel(value) {
    const labels = {
        'kentang': 'Kentang',
        'wortel': 'Wortel',
        'singkong': 'Singkong',
        'jagung': 'Jagung',
        'bawang-merah': 'Bawang Merah',
        'bawang-putih': 'Bawang Putih',
        'talas': 'Talas',
        'lobak': 'Lobak',
        'buncis': 'Buncis',
        'brokoli': 'Brokoli',
        'beras': 'Beras',
        'tomat': 'Tomat',
        'terong': 'Terong',
        'timun': 'Timun',
        'cabai': 'Cabai',
        'kangkung': 'Kangkung',
        'sawi': 'Sawi',
        'seledri': 'Seledri',
        'daun-bawang': 'Daun Bawang',
        'jahe': 'Jahe'
    };
    return labels[value] || value;
}

// Image Preview
function previewImage(input, previewId) {
    const preview = document.getElementById(previewId);
    if (!preview) return;

    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = function (e) {
            preview.innerHTML = `<img src="${e.target.result}" class="max-w-full h-32 object-contain rounded-lg border">`;
        };
        reader.readAsDataURL(input.files[0]);
    }
}

// Global handler for preview image
window.handlePreviewImage = previewImage;
