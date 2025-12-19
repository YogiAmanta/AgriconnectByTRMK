// Admin Dashboard Functions

// ============================================================================
// ADMIN DASHBOARD LOADING
// ============================================================================

async function loadAdminDashboard() {
    if (!currentUser) return;

    try {
        // Display admin info
        document.getElementById('adminEmail').textContent = currentUser.email;

        // Load all pending orders with real-time updates
        loadAdminOrders();

        // Load all pending commodities with real-time updates
        loadPendingCommodities();

        // Load admin statistics
        loadAdminStatistics();

        // Load payment account settings
        loadPaymentAccountSettings();
    } catch (error) {
        console.error('Load admin dashboard error:', error);
    }
}

// Load all pending orders for admin
function loadAdminOrders() {
    db.collection('orders')
        .where('status', '==', 'menunggu_konfirmasi')
        .onSnapshot((snapshot) => {
            const orders = [];
            snapshot.forEach((doc) => {
                orders.push({
                    id: doc.id,
                    ...doc.data()
                });
            });
            displayAdminOrders(orders);
        }, (error) => {
            console.error('Error loading admin orders:', error);
        });
}

function displayAdminOrders(orders) {
    const container = document.getElementById('adminOrdersContainer');
    if (!container) return;

    if (orders.length === 0) {
        container.innerHTML = `
            <div class="text-center py-12 text-gray-500">
                <p class="text-lg">Tidak ada pesanan pending</p>
                <p class="text-sm mt-2">Semua pesanan sudah diproses</p>
            </div>
        `;
        return;
    }

    container.innerHTML = orders.map(order => {
        const orderDate = order.tanggal_order?.toDate ?
            order.tanggal_order.toDate().toLocaleString('id-ID') :
            'Baru saja';

        return `
            <div class="bg-white rounded-xl p-6 card-shadow fade-in">
                <div class="flex justify-between items-start mb-4">
                    <div>
                        <h4 class="text-lg font-bold text-gray-800">${order.commodity_label}</h4>
                        <p class="text-xs text-gray-400">Order ID: ${order.id}</p>
                        <p class="text-sm text-gray-600 mt-1">📅 ${orderDate}</p>
                    </div>
                    <span class="px-3 py-1 bg-yellow-100 text-yellow-800 text-xs font-semibold rounded-full">
                        Pending
                    </span>
                </div>

                <div class="grid md:grid-cols-2 gap-6 mb-4">
                    <div class="bg-blue-50 rounded-lg p-4">
                        <h5 class="font-semibold text-gray-800 mb-2">👤 Pembeli</h5>
                        <p class="text-sm"><strong>Nama:</strong> ${order.nama_pembeli}</p>
                        <p class="text-sm"><strong>Toko:</strong> ${order.nama_toko || '-'}</p>
                        <p class="text-sm"><strong>Email:</strong> ${order.email_pembeli}</p>
                        <p class="text-sm"><strong>Phone:</strong> ${order.phone_pembeli}</p>
                    </div>

                    <div class="bg-green-50 rounded-lg p-4">
                        <h5 class="font-semibold text-gray-800 mb-2">🌾 Petani</h5>
                        <p class="text-sm"><strong>Nama:</strong> ${order.nama_petani}</p>
                        <p class="text-sm"><strong>Komoditas:</strong> ${order.commodity_label}</p>
                        <p class="text-sm"><strong>Grade:</strong> ${order.quality_grade || '-'}</p>
                        <div class="mt-2 pt-2 border-t border-green-200">
                             <p class="text-xs text-gray-600">📱 ${order.phone_petani || '-'}</p>
                             <p class="text-xs text-gray-600">✉️ ${order.email_petani || '-'}</p>
                             <p class="text-xs text-gray-600 mt-1">🏦 ${order.bank_petani || '-'} - ${order.rekening_petani || '-'}</p>
                        </div>
                    </div>
                </div>

                <div class="bg-gray-50 rounded-lg p-4 mb-4">
                    <div class="grid grid-cols-3 gap-4 text-center">
                        <div>
                            <p class="text-xs text-gray-500">Jumlah</p>
                            <p class="text-lg font-bold text-gray-800">${order.jumlah_kg} kg</p>
                        </div>
                        <div>
                            <p class="text-xs text-gray-500">Harga/kg</p>
                            <p class="text-lg font-bold text-gray-800">Rp ${order.harga_per_kg.toLocaleString('id-ID')}</p>
                        </div>
                        <div>
                            <p class="text-xs text-gray-500">Total</p>
                            <p class="text-lg font-bold text-green-600">Rp ${order.total_harga.toLocaleString('id-ID')}</p>
                        </div>
                    </div>
                </div>

                ${order.bukti_transfer ? `
                    <div class="mb-4">
                        <p class="text-sm font-semibold text-gray-700 mb-2">Bukti Transfer:</p>
                        <img src="${order.bukti_transfer}" alt="Bukti Transfer" 
                             class="max-w-full h-48 object-contain rounded-lg border cursor-pointer"
                             onclick="window.open('${order.bukti_transfer}', '_blank')">
                    </div>
                ` : ''}

                <div class="flex gap-3">
                    <button onclick="handleApproveOrder('${order.id}')" 
                            class="flex-1 bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition">
                        ✅ Setujui
                    </button>
                    <button onclick="handleRejectOrder('${order.id}')" 
                            class="flex-1 bg-red-600 text-white py-3 rounded-lg font-semibold hover:bg-red-700 transition">
                        ❌ Tolak
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

// Approve order
async function approveOrder(orderId) {
    try {
        await db.collection('orders').doc(orderId).update({
            status: 'disetujui',
            tanggal_disetujui: firebase.firestore.FieldValue.serverTimestamp()
        });

        alert('✅ Pesanan berhasil disetujui!');
    } catch (error) {
        console.error('Error approving order:', error);
        alert('❌ Gagal menyetujui pesanan: ' + error.message);
    }
}

// Reject order
async function rejectOrder(orderId) {
    if (!confirm('Apakah Anda yakin ingin menolak pesanan ini?')) {
        return;
    }

    try {
        await db.collection('orders').doc(orderId).update({
            status: 'ditolak',
            tanggal_ditolak: firebase.firestore.FieldValue.serverTimestamp()
        });

        alert('✅ Pesanan berhasil ditolak.');
    } catch (error) {
        console.error('Error rejecting order:', error);
        alert('❌ Gagal menolak pesanan: ' + error.message);
    }
}

// Global handlers
window.handleApproveOrder = async function (orderId) {
    await approveOrder(orderId);
};

window.handleRejectOrder = async function (orderId) {
    await rejectOrder(orderId);
};

// ============================================================================
// ADMIN STATISTICS
// ============================================================================

async function loadAdminStatistics() {
    try {
        // Count farmers
        const farmersSnapshot = await db.collection('users')
            .where('role', '==', 'petani').get();
        const totalFarmers = farmersSnapshot.size;
        const farmersData = [];
        farmersSnapshot.forEach(doc => {
            farmersData.push({
                id: doc.id,
                ...doc.data()
            });
        });

        // Count buyers
        const buyersSnapshot = await db.collection('users')
            .where('role', '==', 'pasar').get();
        const totalBuyers = buyersSnapshot.size;
        const buyersData = [];
        buyersSnapshot.forEach(doc => {
            buyersData.push({
                id: doc.id,
                ...doc.data()
            });
        });

        // Calculate platform balance and profit
        const allOrdersSnapshot = await db.collection('orders').get();

        let totalPaymentsIn = 0;
        let totalPaidToFarmers = 0;
        let platformBalance = 0;
        let platformProfit = 0;
        let successfulTransactions = 0;

        // Iterate ALL orders to calculate balance state
        allOrdersSnapshot.forEach(doc => {
            const order = doc.data();
            const sellingPrice = order.harga_per_kg || 0;
            // Fallback to selling price if base is missing (profit = 0), or some logic. 
            // If missing, assume no markup for safety or use estimate.
            const basePrice = order.harga_petani_per_kg || order.harga_petani || sellingPrice;
            const qty = order.jumlah_kg || 0;
            const totalOrderValue = order.total_harga || (sellingPrice * qty);

            const costToFarmer = basePrice * qty;
            const margin = totalOrderValue - costToFarmer;

            if (order.status === 'menunggu_konfirmasi') {
                // Pending: Money is in platform account
                platformBalance += totalOrderValue;
            } else if (order.status === 'disetujui') {
                // Approved: We paid the farmer, kept the margin
                platformBalance += margin;
                platformProfit += margin;
                successfulTransactions++;
            }
            // Rejected: Money refunded, balance effect 0.
        });

        displayAdminStatistics({
            totalFarmers,
            totalBuyers,
            platformBalance,
            platformProfit,
            successfulTransactions,
            farmersData,
            buyersData
        });
    } catch (error) {
        console.error('Error loading admin statistics:', error);
    }
}

let globalFarmersData = [];
let globalBuyersData = [];

function displayAdminStatistics(stats) {
    globalFarmersData = stats.farmersData || [];
    globalBuyersData = stats.buyersData || [];

    const totalFarmersEl = document.getElementById('totalFarmers');
    if (totalFarmersEl) totalFarmersEl.textContent = stats.totalFarmers;

    const totalFarmersBtnEl = document.getElementById('totalFarmersBtn');
    if (totalFarmersBtnEl) totalFarmersBtnEl.textContent = stats.totalFarmers;

    const totalBuyersEl = document.getElementById('totalBuyers');
    if (totalBuyersEl) totalBuyersEl.textContent = stats.totalBuyers;

    const totalBuyersBtnEl = document.getElementById('totalBuyersBtn');
    if (totalBuyersBtnEl) totalBuyersBtnEl.textContent = stats.totalBuyers;

    const platformBalanceEl = document.getElementById('platformBalance');
    if (platformBalanceEl) platformBalanceEl.textContent = `Rp ${stats.platformBalance.toLocaleString('id-ID')}`;

    const platformProfitEl = document.getElementById('platformProfit');
    if (platformProfitEl) platformProfitEl.textContent = `Rp ${stats.platformProfit.toLocaleString('id-ID')}`;

    const successfulTransactionsEl = document.getElementById('successfulTransactions');
    if (successfulTransactionsEl) successfulTransactionsEl.textContent = stats.successfulTransactions;
}

// ============================================================================
// PENDING COMMODITIES
// ============================================================================

function loadPendingCommodities() {
    const pendingCommodities = [];
    let loadedTypes = 0;

    COMMODITIES.forEach((commodity) => {
        db.collection('komoditas')
            .doc(commodity.value)
            .collection('pengajuan')
            .where('status', '==', 'menunggu_verifikasi')
            .onSnapshot((snapshot) => {
                const filtered = pendingCommodities.filter(c => c.commodityType !== commodity.value);
                pendingCommodities.length = 0;
                pendingCommodities.push(...filtered);

                snapshot.forEach((doc) => {
                    pendingCommodities.push({
                        id: doc.id,
                        commodityType: commodity.value,
                        commodityLabel: getCommodityLabel(commodity.value),
                        docPath: `komoditas/${commodity.value}/pengajuan/${doc.id}`,
                        ...doc.data()
                    });
                });

                loadedTypes++;
                if (loadedTypes >= COMMODITIES.length) {
                    pendingCommodities.sort((a, b) => {
                        const dateA = a.timestamp?.toDate ? a.timestamp.toDate() : new Date(0);
                        const dateB = b.timestamp?.toDate ? b.timestamp.toDate() : new Date(0);
                        return dateB - dateA;
                    });
                    displayPendingCommodities(pendingCommodities);
                }
            });
    });
}

function displayPendingCommodities(commodities) {
    const container = document.getElementById('pendingCommoditiesContainer');
    if (!container) return;

    if (commodities.length === 0) {
        container.innerHTML = `
            <div class="text-center py-12 text-gray-500">
                <p class="text-lg">Tidak ada komoditas pending</p>
                <p class="text-sm mt-2">Semua pengajuan sudah diproses</p>
            </div>
        `;
        return;
    }

    container.innerHTML = commodities.map(commodity => {
        const submittedDate = commodity.timestamp?.toDate ?
            commodity.timestamp.toDate().toLocaleString('id-ID') :
            'Baru saja';

        const basePrice = commodity.harga_petani || commodity.harga_kg || 0;
        const markupOptions = [];

        for (let i = 5; i <= 50; i += 5) {
            const marketPrice = basePrice * (1 + i / 100);
            markupOptions.push(`
                <option value="${i}">${i}% - Rp ${marketPrice.toLocaleString('id-ID')}/kg</option>
            `);
        }

        return `
            <div class="bg-white rounded-xl p-6 card-shadow fade-in">
                <div class="flex justify-between items-start mb-4">
                    <div>
                        <h4 class="text-lg font-bold text-gray-800">${commodity.commodityLabel}</h4>
                        <p class="text-sm text-gray-500">Petani: ${commodity.nama_petani}</p>
                        <p class="text-xs text-gray-400">📅 ${submittedDate}</p>
                    </div>
                    <span class="px-3 py-1 bg-orange-100 text-orange-800 text-xs font-semibold rounded-full">
                        Pending Approval
                    </span>
                </div>

                <div class="grid md:grid-cols-2 gap-6 mb-4">
                    <div class="bg-green-50 rounded-lg p-4">
                        <h5 class="font-semibold text-gray-800 mb-2">📦 Info Komoditas</h5>
                        <p class="text-sm"><strong>Stok:</strong> ${commodity.supply_kg} kg</p>
                        <p class="text-sm"><strong>Grade:</strong> ${commodity.quality_grade}</p>
                        <p class="text-sm"><strong>Lokasi:</strong> ${commodity.lokasi}</p>
                        <p class="text-sm"><strong>Panen:</strong> ${commodity.tanggal_panen}</p>
                    </div>

                    <div class="bg-blue-50 rounded-lg p-4">
                        <h5 class="font-semibold text-gray-800 mb-2">💰 Harga</h5>
                        <p class="text-sm"><strong>Harga Petani:</strong></p>
                        <p class="text-2xl font-bold text-green-600 mb-3">Rp ${basePrice.toLocaleString('id-ID')}/kg</p>
                        
                        <label class="block text-sm font-semibold text-gray-700 mb-2">Pilih Markup:</label>
                        <select id="markup_${commodity.commodityType}_${commodity.id}" 
                                class="w-full px-3 py-2 border border-gray-300 rounded-lg">
                            <option value="0">Pilih markup...</option>
                            ${markupOptions.join('')}
                        </select>
                    </div>
                </div>

                ${commodity.foto_produk ? `
                    <div class="mb-4">
                        <p class="text-sm font-semibold text-gray-700 mb-2">Foto Produk:</p>
                        <img src="${commodity.foto_produk}" alt="Foto Produk" 
                             class="max-w-full h-48 object-contain rounded-lg border">
                    </div>
                ` : ''}

                <div class="flex gap-3">
                    <button onclick="handleApproveCommodity('${commodity.docPath}', '${commodity.commodityType}', '${commodity.id}')" 
                            class="flex-1 bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition">
                        ✅ Setujui
                    </button>
                    <button onclick="handleRejectCommodity('${commodity.docPath}')" 
                            class="flex-1 bg-red-600 text-white py-3 rounded-lg font-semibold hover:bg-red-700 transition">
                        ❌ Tolak
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

// Approve commodity
async function approveCommodity(docPath, commodityType, commodityId) {
    const selectId = `markup_${commodityType}_${commodityId}`;
    const markupPersen = parseFloat(document.getElementById(selectId).value);

    if (!markupPersen || markupPersen === 0) {
        alert('❌ Silakan pilih markup terlebih dahulu!');
        return;
    }

    try {
        const docRef = db.doc(docPath);
        const doc = await docRef.get();

        if (!doc.exists) {
            alert('❌ Komoditas tidak ditemukan!');
            return;
        }

        const data = doc.data();
        const basePriceFromData = data.harga_petani || data.harga_kg || 0;
        const hargaPasar = basePriceFromData * (1 + markupPersen / 100);

        const updateData = {
            status: 'terverifikasi',
            harga_pasar: hargaPasar,
            markup_persen: markupPersen,
            tanggal_disetujui: firebase.firestore.FieldValue.serverTimestamp()
        };

        if (!data.harga_petani && data.harga_kg) {
            updateData.harga_petani = data.harga_kg;
        }

        await docRef.update(updateData);

        alert(`✅ Komoditas berhasil disetujui dengan markup ${markupPersen}%!`);
    } catch (error) {
        console.error('Error approving commodity:', error);
        alert('❌ Gagal menyetujui komoditas: ' + error.message);
    }
}

// Reject commodity
async function rejectCommodity(docPath) {
    if (!confirm('Apakah Anda yakin ingin menolak pengajuan komoditas ini?')) {
        return;
    }

    try {
        await db.doc(docPath).update({
            status: 'ditolak',
            tanggal_ditolak: firebase.firestore.FieldValue.serverTimestamp()
        });

        alert('✅ Komoditas berhasil ditolak.');
    } catch (error) {
        console.error('Error rejecting commodity:', error);
        alert('❌ Gagal menolak komoditas: ' + error.message);
    }
}

// Global handlers
window.handleApproveCommodity = async function (docPath, commodityType, commodityId) {
    await approveCommodity(docPath, commodityType, commodityId);
};

window.handleRejectCommodity = async function (docPath) {
    await rejectCommodity(docPath);
};
