// Dashboard Functions for Farmer and Market

// ============================================================================
// FARMER DASHBOARD
// ============================================================================

async function loadDashboard() {
    if (!currentUser) return;

    try {
        const userDoc = await db.collection('users').doc(currentUser.uid).get();
        if (userDoc.exists) {
            const userData = userDoc.data();

            // Display user info
            document.getElementById('dashboardName').textContent = userData.name || '-';
            document.getElementById('dashName').textContent = userData.name || '-';
            document.getElementById('dashPhone').textContent = userData.phone || '-';
            document.getElementById('dashLocation').textContent = userData.location || '-';
            document.getElementById('dashLandSize').textContent = userData.landSize || '0';
            document.getElementById('dashCrop').textContent = userData.crop || '-';
            document.getElementById('dashBank').textContent = userData.bank || '-';
            document.getElementById('dashAccount').textContent = userData.account || '-';
            document.getElementById('dashAccountName').textContent = userData.accountName || '-';
        }

        // Initialize real-time commodity listener
        setupFarmerCommoditiesListener();

        // Load farmer orders
        loadFarmerOrders();

        // Load farmer balance
        loadFarmerBalance();
    } catch (error) {
        console.error('Load dashboard error:', error);
    }
}

// ============================================================================
// MARKET DASHBOARD
// ============================================================================

async function loadMarketDashboard() {
    if (!currentUser) return;

    try {
        const userDoc = await db.collection('users').doc(currentUser.uid).get();
        if (userDoc.exists) {
            const userData = userDoc.data();

            // Display user info
            document.getElementById('marketDashboardName').textContent = userData.name || '-';
            document.getElementById('marketShopName').textContent = userData.shopName || '-';
        }

        // Load top commodities
        loadTopCommodities();

        // Load buyer orders
        loadBuyerOrders();

        // Load buyer balance
        loadBuyerBalance();
    } catch (error) {
        console.error('Load market dashboard error:', error);
    }
}

// ============================================================================
// PROFILE DATA LOADING
// ============================================================================

async function loadProfileData() {
    if (!currentUser) return;

    try {
        const userDoc = await db.collection('users').doc(currentUser.uid).get();
        if (userDoc.exists) {
            const userData = userDoc.data();

            document.getElementById('profName').value = userData.name || '';
            document.getElementById('profPhone').value = userData.phone || '';
            document.getElementById('profBank').value = userData.bank || '';
            document.getElementById('profAccount').value = userData.account || '';
            document.getElementById('profAccountName').value = userData.accountName || '';
            document.getElementById('profLocation').value = userData.location || '';
            document.getElementById('profLandSize').value = userData.landSize || '';
            document.getElementById('profCrop').value = userData.crop || '';
        }
    } catch (error) {
        console.error('Load profile data error:', error);
    }
}

async function loadMarketProfileData() {
    if (!currentUser) return;

    try {
        const userDoc = await db.collection('users').doc(currentUser.uid).get();
        if (userDoc.exists) {
            const userData = userDoc.data();

            document.getElementById('marketProfName').value = userData.name || '';
            document.getElementById('marketProfPhone').value = userData.phone || '';
            document.getElementById('marketProfBank').value = userData.bank || '';
            document.getElementById('marketProfAccount').value = userData.account || '';
            document.getElementById('marketProfAccountName').value = userData.accountName || '';
            document.getElementById('marketProfShopName').value = userData.shopName || '';
            document.getElementById('marketProfShopAddress').value = userData.address || '';
        }
    } catch (error) {
        console.error('Load market profile data error:', error);
    }
}

// ============================================================================
// PROFILE EDIT HANDLERS
// ============================================================================

function handleEditProfile() {
    if (!currentUser) {
        alert('Anda harus login terlebih dahulu!');
        return;
    }

    hideAllPages();
    document.getElementById('profilePage').classList.remove('hidden');
    loadProfileData();
}

function handleEditMarketProfile() {
    if (!currentUser) {
        alert('Anda harus login terlebih dahulu!');
        return;
    }

    hideAllPages();
    document.getElementById('marketProfilePage').classList.remove('hidden');
    loadMarketProfileData();
}

function handleContactSupport() {
    const supportMessage = `
🆘 Hubungi Support AgriConnect

Anda dapat menghubungi tim support kami melalui:

📧 Email: support@agriconnect.com
📱 WhatsApp: +62 812-3456-7890
⏰ Jam Operasional: Senin - Jumat, 08:00 - 17:00 WIB

Kami siap membantu Anda!
    `;

    alert(supportMessage);
}
