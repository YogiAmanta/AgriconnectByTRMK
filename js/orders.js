// Orders Management Functions

// ============================================================================
// FARMER ORDERS
// ============================================================================

function loadFarmerOrders() {
    const user = auth.currentUser;
    if (!user) return;

    db.collection('orders')
        .where('id_petani', '==', user.uid)
        .onSnapshot((snapshot) => {
            const orders = [];
            snapshot.forEach((doc) => {
                orders.push({
                    id: doc.id,
                    ...doc.data()
                });
            });

            // Client-side sorting
            orders.sort((a, b) => {
                const dateA = a.tanggal_order?.toDate ? a.tanggal_order.toDate() : new Date(0);
                const dateB = b.tanggal_order?.toDate ? b.tanggal_order.toDate() : new Date(0);
                return dateB - dateA;
            });

            displayFarmerOrders(orders);
        });
}

function displayFarmerOrders(orders) {
    const container = document.getElementById('farmerOrdersContainer');
    if (!container) return;

    if (orders.length === 0) {
        container.innerHTML = `
            <div class="text-center py-8 text-gray-500">
                <p>Belum ada pesanan masuk</p>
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
                        <p class="text-sm text-gray-600">📅 ${orderDate}</p>
                    </div>
                    ${getOrderStatusBadge(order.status)}
                </div>

                <div class="bg-gray-50 rounded-lg p-4 mb-4">
                    <p class="text-sm"><strong>Pembeli:</strong> ${order.nama_pembeli} ${order.nama_toko ? `(${order.nama_toko})` : ''}</p>
                    <p class="text-sm"><strong>Jumlah:</strong> ${order.jumlah_kg} kg</p>
                    <p class="text-sm"><strong>Harga:</strong> Rp ${order.harga_per_kg.toLocaleString('id-ID')}/kg</p>
                    <p class="text-sm"><strong>Total:</strong> Rp ${order.total_harga.toLocaleString('id-ID')}</p>
                </div>

                <div class="mt-4 pt-4 border-t border-gray-100">
                    <h5 class="text-sm font-semibold text-gray-700 mb-2">📦 Informasi Pengiriman</h5>
                    <div class="space-y-1 text-sm text-gray-600">
                        <p><span class="font-medium">Alamat:</span> ${order.alamat_pengiriman || '-'}</p>
                        <p><span class="font-medium">No. HP:</span> ${order.phone_pembeli || '-'}</p>
                        <p><span class="font-medium">Email:</span> ${order.email_pembeli || '-'}</p>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// ============================================================================
// BUYER ORDERS
// ============================================================================

let currentOrderFilter = 'all';

function loadBuyerOrders(statusFilter = 'all') {
    const user = auth.currentUser;
    if (!user) return;

    currentOrderFilter = statusFilter;

    let query = db.collection('orders')
        .where('id_pembeli', '==', user.uid);

    if (statusFilter !== 'all') {
        query = query.where('status', '==', statusFilter);
    }

    query.onSnapshot((snapshot) => {
        const orders = [];
        snapshot.forEach((doc) => {
            orders.push({
                id: doc.id,
                ...doc.data()
            });
        });

        // Client-side sorting
        orders.sort((a, b) => {
            const dateA = a.tanggal_order?.toDate ? a.tanggal_order.toDate() : new Date(0);
            const dateB = b.tanggal_order?.toDate ? b.tanggal_order.toDate() : new Date(0);
            return dateB - dateA;
        });

        displayBuyerOrders(orders);
    });
}

function displayBuyerOrders(orders) {
    const container = document.getElementById('buyerOrdersContainer');
    if (!container) return;

    if (orders.length === 0) {
        container.innerHTML = `
            <div class="text-center py-8 text-gray-500">
                <p>Tidak ada pesanan ditemukan</p>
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
                        <p class="text-sm text-gray-600">Petani: ${order.nama_petani}</p>
                        <p class="text-sm text-gray-600">📅 ${orderDate}</p>
                    </div>
                    ${getOrderStatusBadge(order.status)}
                </div>

                <div class="bg-gray-50 rounded-lg p-4">
                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <p class="text-sm text-gray-600">Jumlah</p>
                            <p class="font-bold">${order.jumlah_kg} kg</p>
                        </div>
                        <div>
                            <p class="text-sm text-gray-600">Total Harga</p>
                            <p class="font-bold text-green-600">Rp ${order.total_harga.toLocaleString('id-ID')}</p>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function getOrderStatusBadge(status) {
    const badges = {
        'menunggu_konfirmasi': '<span class="px-3 py-1 bg-yellow-100 text-yellow-800 text-xs font-semibold rounded-full">Menunggu Konfirmasi</span>',
        'disetujui': '<span class="px-3 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded-full">Disetujui</span>',
        'ditolak': '<span class="px-3 py-1 bg-red-100 text-red-800 text-xs font-semibold rounded-full">Ditolak</span>'
    };
    return badges[status] || '<span class="px-3 py-1 bg-gray-100 text-gray-800 text-xs font-semibold rounded-full">Unknown</span>';
}

function filterOrders(status) {
    // Update button styles
    const buttons = {
        'all': document.getElementById('filterAll'),
        'menunggu_konfirmasi': document.getElementById('filterPending'),
        'disetujui': document.getElementById('filterApproved'),
        'ditolak': document.getElementById('filterRejected')
    };

    Object.values(buttons).forEach(btn => {
        if (btn) {
            btn.classList.remove('bg-green-600', 'text-white');
            btn.classList.add('bg-gray-200', 'text-gray-700');
        }
    });

    if (buttons[status]) {
        buttons[status].classList.remove('bg-gray-200', 'text-gray-700');
        buttons[status].classList.add('bg-green-600', 'text-white');
    }

    // Load filtered orders
    loadBuyerOrders(status);
}

// Global handler
window.handleFilterOrders = function (status) {
    filterOrders(status);
};
