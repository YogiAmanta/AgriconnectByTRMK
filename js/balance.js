// Balance and Transaction Functions

// ============================================================================
// FARMER BALANCE
// ============================================================================

async function loadFarmerBalance() {
    try {
        const user = auth.currentUser;
        if (!user) return;

        const ordersSnapshot = await db.collection('orders')
            .where('id_petani', '==', user.uid)
            .where('status', '==', 'disetujui')
            .get();

        let totalBalance = 0;
        let totalTransactions = 0;

        ordersSnapshot.forEach(doc => {
            const order = doc.data();
            // Use harga_petani_per_kg (from new orders) or fallback to harga_petani (legacy)
            const hargaPetani = order.harga_petani_per_kg || order.harga_petani || 0;
            const earnings = hargaPetani * order.jumlah_kg;
            totalBalance += earnings;
            totalTransactions++;
        });

        displayFarmerBalance(totalBalance, totalTransactions);
    } catch (error) {
        console.error('Error loading farmer balance:', error);
    }
}

function displayFarmerBalance(balance, transactions) {
    const balanceEl = document.getElementById('farmerBalance');
    if (balanceEl) balanceEl.textContent = `Rp ${balance.toLocaleString('id-ID')}`;

    const transactionsEl = document.getElementById('farmerTransactions');
    if (transactionsEl) transactionsEl.textContent = transactions;
}

// ============================================================================
// BUYER BALANCE
// ============================================================================

async function loadBuyerBalance() {
    try {
        const user = auth.currentUser;
        if (!user) return;

        const ordersSnapshot = await db.collection('orders')
            .where('id_pembeli', '==', user.uid)
            .where('status', '==', 'disetujui')
            .get();

        let totalSpent = 0;
        let totalTransactions = 0;

        ordersSnapshot.forEach(doc => {
            const order = doc.data();
            totalSpent += order.total_harga;
            totalTransactions++;
        });

        displayBuyerBalance(totalSpent, totalTransactions);
    } catch (error) {
        console.error('Error loading buyer balance:', error);
    }
}

function displayBuyerBalance(balance, transactions) {
    const balanceEl = document.getElementById('buyerBalance');
    if (balanceEl) balanceEl.textContent = `Rp ${balance.toLocaleString('id-ID')}`;

    const transactionsEl = document.getElementById('buyerTransactions');
    if (transactionsEl) transactionsEl.textContent = transactions;
}
