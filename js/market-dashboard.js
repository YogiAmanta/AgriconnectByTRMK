import { db } from './firebase-config.js';
import {
    collection,
    getDocs,
    query,
    orderBy,
    addDoc,
    doc,
    getDoc,
    where,
    onSnapshot
} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

// Load top 3 commodities by total supply
export async function loadTopCommodities() {
    try {
        const commodityTypes = [
            'kentang', 'wortel', 'singkong', 'jagung', 'bawang-merah',
            'bawang-putih', 'talas', 'lobak', 'buncis', 'brokoli',
            'beras', 'tomat', 'terong', 'timun', 'cabai',
            'kangkung', 'sawi', 'seledri', 'daun-bawang', 'jahe'
        ];

        const commodityTotals = {};

        // Aggregate total supply for each commodity
        for (const commodityType of commodityTypes) {
            const q = query(collection(db, 'komoditas', commodityType, 'pengajuan'));
            const querySnapshot = await getDocs(q);

            let totalSupply = 0;
            querySnapshot.forEach((doc) => {
                const data = doc.data();
                // Only count verified commodities
                if (data.status === 'terverifikasi' || data.status === 'menunggu_verifikasi') {
                    totalSupply += (data.supply_kg - (data.terjual_kg || 0));
                }
            });

            if (totalSupply > 0) {
                commodityTotals[commodityType] = totalSupply;
            }
        }

        // Sort and get top 3
        const sorted = Object.entries(commodityTotals)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3);

        displayTopCommodities(sorted);
    } catch (error) {
        console.error('Error loading top commodities:', error);
    }
}

// Display top commodities
function displayTopCommodities(topCommodities) {
    const container = document.getElementById('topCommoditiesContainer');
    if (!container) return;

    if (topCommodities.length === 0) {
        container.innerHTML = '<p class="text-gray-500 text-center py-8">Belum ada komoditas tersedia</p>';
        return;
    }

    container.innerHTML = topCommodities.map(([commodity, totalKg], index) => {
        const label = getCommodityLabel(commodity);
        const medals = ['🥇', '🥈', '🥉'];

        return `
            <div class="bg-white rounded-xl p-6 card-shadow fade-in">
                <div class="flex items-center justify-between mb-4">
                    <div class="flex items-center gap-3">
                        <span class="text-4xl">${medals[index]}</span>
                        <div>
                            <h4 class="text-xl font-bold text-gray-800">${label}</h4>
                            <p class="text-sm text-gray-500">Peringkat ${index + 1}</p>
                        </div>
                    </div>
                </div>
                <div class="text-center bg-green-50 rounded-lg p-4">
                    <p class="text-3xl font-bold text-green-600">${totalKg.toLocaleString('id-ID')} kg</p>
                    <p class="text-sm text-gray-600 mt-1">Total Stok Tersedia</p>
                </div>
            </div>
        `;
    }).join('');
}

// Search commodities
export async function searchCommodities(searchTerm) {
    try {
        const commodityTypes = [
            'kentang', 'wortel', 'singkong', 'jagung', 'bawang-merah',
            'bawang-putih', 'talas', 'lobak', 'buncis', 'brokoli',
            'beras', 'tomat', 'terong', 'timun', 'cabai',
            'kangkung', 'sawi', 'seledri', 'daun-bawang', 'jahe'
        ];

        const results = [];
        const searchLower = searchTerm.toLowerCase();

        for (const commodityType of commodityTypes) {
            const label = getCommodityLabel(commodityType);

            // Check if commodity name matches search
            if (!searchLower || label.toLowerCase().includes(searchLower)) {
                const q = query(collection(db, 'komoditas', commodityType, 'pengajuan'));
                const querySnapshot = await getDocs(q);

                querySnapshot.forEach((doc) => {
                    const data = doc.data();
                    // Only show verified commodities
                    if (data.status === 'terverifikasi') {
                        results.push({
                            id: doc.id,
                            commodityType: commodityType,
                            commodityLabel: label,
                            ...data
                        });
                    }
                });
            }
        }

        displaySearchResults(results);
    } catch (error) {
        console.error('Error searching commodities:', error);
    }
}

// Display search results
function displaySearchResults(results) {
    const container = document.getElementById('searchResultsContainer');
    if (!container) return;

    if (results.length === 0) {
        container.innerHTML = `
            <div class="col-span-full text-center py-12 text-gray-500">
                <p class="text-lg">Tidak ada komoditas ditemukan</p>
                <p class="text-sm mt-2">Coba kata kunci lain</p>
            </div>
        `;
        return;
    }

    container.innerHTML = results.map(commodity => {
        const availableKg = commodity.supply_kg - (commodity.terjual_kg || 0);
        const timestamp = commodity.timestamp?.toDate ?
            commodity.timestamp.toDate().toLocaleDateString('id-ID') :
            'Baru';

        return `
            <div class="bg-white rounded-xl p-6 card-shadow fade-in hover:shadow-xl transition">
                ${commodity.foto_produk ? `
                    <img src="${commodity.foto_produk}" alt="${commodity.commodityLabel}" 
                         class="w-full h-48 object-cover rounded-lg mb-4">
                ` : ''}
                
                <div class="flex justify-between items-start mb-3">
                    <div>
                        <h4 class="text-lg font-bold text-gray-800">${commodity.commodityLabel}</h4>
                        <p class="text-sm text-gray-500">oleh ${commodity.nama_petani}</p>
                    </div>
                    <span class="px-3 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded-full">
                        Grade ${commodity.quality_grade}
                    </span>
                </div>

                <div class="grid grid-cols-2 gap-3 mb-4">
                    <div>
                        <p class="text-xs text-gray-500">Tersedia</p>
                        <p class="text-lg font-semibold text-gray-800">${availableKg} kg</p>
                    </div>
                    <div>
                        <p class="text-xs text-gray-500">Harga/kg</p>
                        <p class="text-lg font-semibold text-green-600">Rp ${(commodity.harga_pasar || commodity.harga_kg).toLocaleString('id-ID')}</p>
                    </div>
                </div>

                <div class="text-sm text-gray-600 mb-3">
                    <p>📍 ${commodity.lokasi}</p>
                    <p>📅 Panen: ${commodity.tanggal_panen}</p>
                </div>

                <button onclick="handleBuyCommodity('${commodity.id}', '${commodity.commodityLabel}', ${commodity.harga_pasar || commodity.harga_kg}, '${commodity.nama_petani}', '${commodity.id_petani}', ${availableKg}, '${commodity.quality_grade}', ${commodity.harga_kg})" 
                        class="w-full bg-green-600 text-white py-2 rounded-lg font-semibold hover:bg-green-700 transition">
                    Beli Sekarang
                </button>
            </div>
        `;
    }).join('');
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

// Handle Buy Commodity
let selectedCommodity = null;

window.handleBuyCommodity = function (id, label, price, farmerName, farmerId, maxStock, grade, basePrice) {
    // If basePrice is missing (legacy), assume equal to price (no markup)
    basePrice = basePrice || price;
    selectedCommodity = { id, label, price, farmerName, farmerId, maxStock, grade, basePrice };

    // Show modal
    const modal = document.getElementById('purchaseModal');
    if (modal) {
        modal.classList.remove('hidden');

        // Populate info
        document.getElementById('buyCommodityLabel').textContent = label;
        document.getElementById('buyFarmerName').textContent = farmerName;
        document.getElementById('buyPricePerKg').textContent = `Rp ${price.toLocaleString('id-ID')}`;
        document.getElementById('buyMaxStock').textContent = `${maxStock} kg`;

        // Load Payment Info
        if (window.loadPaymentAccountForBuyer) {
            window.loadPaymentAccountForBuyer();
        }

        // Reset form
        document.getElementById('buyQuantity').value = '';
        document.getElementById('buyQuantity').max = maxStock;
        document.getElementById('buyAddress').value = '';
        document.getElementById('buyTotal').textContent = 'Rp 0';
    }
};

window.calculatePurchaseTotal = function () {
    if (!selectedCommodity) return;

    const qtyInput = document.getElementById('buyQuantity');
    let qty = parseFloat(qtyInput.value) || 0;

    // Validate max stock
    if (qty > selectedCommodity.maxStock) {
        qty = selectedCommodity.maxStock;
        qtyInput.value = qty;
        alert(`Maksimal pembelian adalah ${selectedCommodity.maxStock} kg`);
    }

    const total = qty * selectedCommodity.price;
    document.getElementById('buyTotal').textContent = `Rp ${total.toLocaleString('id-ID')}`;
};

window.closePurchaseModal = function () {
    const modal = document.getElementById('purchaseModal');
    if (modal) modal.classList.add('hidden');
    selectedCommodity = null;
};

// Helper to get base64
function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

window.submitPurchaseOrder = async function () {
    if (!selectedCommodity || !currentUser) return;

    const qty = parseFloat(document.getElementById('buyQuantity').value);
    const address = document.getElementById('buyAddress').value;
    const transferProofInput = document.getElementById('buyTransferProof');

    if (!qty || qty <= 0) {
        alert('❌ Masukkan jumlah yang valid');
        return;
    }

    if (!address) {
        alert('❌ Masukkan alamat pengiriman');
        return;
    }

    if (!transferProofInput.files || !transferProofInput.files[0]) {
        alert('❌ Wajib upload bukti transfer!');
        return;
    }

    const transferProofFile = transferProofInput.files[0];
    if (transferProofFile.size > 2 * 1024 * 1024) {
        alert('❌ Ukuran file terlalu besar! Maksimal 2MB.');
        return;
    }

    try {
        const transferProofBase64 = await fileToBase64(transferProofFile);
        const totalHarga = qty * selectedCommodity.price;

        // Fetch buyer details
        const buyerRef = doc(db, 'users', currentUser.uid);
        const buyerSnap = await getDoc(buyerRef);
        const buyerData = buyerSnap.data();

        // Fetch farmer details
        const farmerRef = doc(db, 'users', selectedCommodity.farmerId);
        const farmerSnap = await getDoc(farmerRef);
        const farmerData = farmerSnap.exists() ? farmerSnap.data() : {};

        const orderData = {
            id_pembeli: currentUser.uid,
            nama_pembeli: buyerData.name,
            email_pembeli: buyerData.email,
            phone_pembeli: buyerData.phone,
            nama_toko: buyerData.shopName || buyerData.nama_usaha || '-', // Capture shop name
            alamat_pengiriman: address,
            bukti_transfer: transferProofBase64,

            id_petani: selectedCommodity.farmerId,
            nama_petani: selectedCommodity.farmerName,
            email_petani: farmerData.email || '-',
            phone_petani: farmerData.phone || '-',
            bank_petani: farmerData.bank || '-',
            rekening_petani: farmerData.account || '-',
            atas_nama_petani: farmerData.accountName || '-',

            id_komoditas: selectedCommodity.id,
            commodity_label: selectedCommodity.label,
            quality_grade: selectedCommodity.grade || '-', // Capture grade
            harga_per_kg: selectedCommodity.price, // Selling Price
            harga_petani_per_kg: selectedCommodity.basePrice, // Base Farmer Price
            jumlah_kg: qty,
            total_harga: totalHarga,

            status: 'menunggu_konfirmasi',
            tanggal_order: new Date(),
            timestamp: new Date() // Duplicate for sorting/compat
        };

        // Add to orders collection
        await addDoc(collection(db, 'orders'), orderData);

        alert('✅ Pesanan berhasil dibuat! Menunggu konfirmasi admin.');
        closePurchaseModal();
        searchCommodities(''); // Refresh

    } catch (error) {
        console.error('Error submitting order:', error);
        alert('❌ Gagal membuat pesanan: ' + error.message);

    }
};


// ============================================================================
// BUYER ORDER HISTORY
// ============================================================================

let buyerOrderUnsubscribe = null;
let currentOrderFilter = 'all';

async function loadBuyerOrders(statusFilter = 'all') {
    if (!currentUser) return;
    currentOrderFilter = statusFilter;

    // Update active tab style
    const tabs = ['filterAll', 'filterPending', 'filterApproved', 'filterRejected'];
    tabs.forEach(tab => {
        const btn = document.getElementById(tab);
        if (!btn) return;

        // Reset styles
        btn.classList.remove('bg-green-600', 'text-white');
        btn.classList.add('bg-gray-200', 'text-gray-700');

        // Set active style
        if (
            (statusFilter === 'all' && tab === 'filterAll') ||
            (statusFilter === 'menunggu_konfirmasi' && tab === 'filterPending') ||
            (statusFilter === 'disetujui' && tab === 'filterApproved') ||
            (statusFilter === 'ditolak' && tab === 'filterRejected')
        ) {
            btn.classList.remove('bg-gray-200', 'text-gray-700');
            btn.classList.add('bg-green-600', 'text-white');
        }
    });

    const container = document.getElementById('buyerOrdersContainer');
    container.innerHTML = '<p class="text-center text-gray-500 py-8">Memuat riwayat pesanan...</p>';

    // Unsubscribe from previous listener if exists
    if (buyerOrderUnsubscribe) {
        buyerOrderUnsubscribe();
    }

    let q = query(
        collection(db, 'orders'),
        where('id_pembeli', '==', currentUser.uid),
        orderBy('timestamp', 'desc')
    );

    // Note: If you don't have a composite index for id_pembeli + timestamp, 
    // real-time ordering might fail or require index creation.
    // Fallback: client-side sorting if index issue occurs.
    // For now try simple query first if complex one fails? 
    // Actually, simple query by id_pembeli and client sort is safer without index.

    q = query(collection(db, 'orders'), where('id_pembeli', '==', currentUser.uid));

    buyerOrderUnsubscribe = onSnapshot(q, (snapshot) => {
        const orders = [];
        snapshot.forEach((doc) => {
            const data = doc.data();
            // Client-side filtering
            if (statusFilter === 'all' || data.status === statusFilter) {
                orders.push({ id: doc.id, ...data });
            }
        });

        // Client-side sorting (newest first)
        orders.sort((a, b) => {
            const dateA = a.timestamp?.toDate ? a.timestamp.toDate() : new Date(0);
            const dateB = b.timestamp?.toDate ? b.timestamp.toDate() : new Date(0);
            return dateB - dateA;
        });

        displayBuyerOrders(orders);
    }, (error) => {
        console.error('Error loading buyer orders:', error);
        container.innerHTML = `<p class="text-center text-red-500 py-8">Gagal memuat pesanan: ${error.message}</p>`;
    });
}

function displayBuyerOrders(orders) {
    const container = document.getElementById('buyerOrdersContainer');
    if (!container) return;

    if (orders.length === 0) {
        container.innerHTML = `
            <div class="text-center py-12 text-gray-500">
                <p class="text-lg">Belum ada pesanan ${currentOrderFilter !== 'all' ? 'dengan status ini' : ''}</p>
                <button onclick="document.getElementById('commoditySearchInput').focus()" class="text-green-600 font-semibold hover:underline mt-2">
                    Mulai Belanja
                </button>
            </div>
        `;
        return;
    }

    container.innerHTML = orders.map(order => {
        const date = order.timestamp?.toDate ? order.timestamp.toDate().toLocaleDateString('id-ID') : '-';

        let statusBadge = '';
        if (order.status === 'menunggu_konfirmasi') {
            statusBadge = '<span class="px-3 py-1 bg-yellow-100 text-yellow-800 text-xs font-semibold rounded-full">Menunggu Konfirmasi</span>';
        } else if (order.status === 'disetujui') {
            statusBadge = '<span class="px-3 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded-full">✅ Disetujui</span>';
        } else if (order.status === 'ditolak') {
            statusBadge = '<span class="px-3 py-1 bg-red-100 text-red-800 text-xs font-semibold rounded-full">❌ Ditolak</span>';
        } else {
            statusBadge = `<span class="px-3 py-1 bg-gray-100 text-gray-800 text-xs font-semibold rounded-full">${order.status}</span>`;
        }

        return `
            <div class="bg-white rounded-xl p-6 card-shadow fade-in border-l-4 ${order.status === 'disetujui' ? 'border-green-500' : 'border-gray-300'}">
                <div class="flex justify-between items-start mb-4">
                    <div>
                        <h4 class="text-lg font-bold text-gray-800">${order.commodity_label}</h4>
                        <p class="text-sm text-gray-500">Petani: ${order.nama_petani}</p>
                        <p class="text-xs text-gray-400">Order ID: ${order.id}</p>
                    </div>
                    ${statusBadge}
                </div>

                <div class="grid grid-cols-3 gap-4 mb-4">
                    <div class="text-center bg-gray-50 p-2 rounded-lg">
                        <p class="text-xs text-gray-500">Jumlah</p>
                        <p class="font-semibold text-gray-800">${order.jumlah_kg} kg</p>
                    </div>
                    <div class="text-center bg-gray-50 p-2 rounded-lg">
                        <p class="text-xs text-gray-500">Harga/kg</p>
                        <p class="font-semibold text-gray-800">Rp ${order.harga_per_kg?.toLocaleString('id-ID')}</p>
                    </div>
                    <div class="text-center bg-green-50 p-2 rounded-lg">
                        <p class="text-xs text-gray-500">Total</p>
                        <p class="font-bold text-green-600">Rp ${order.total_harga?.toLocaleString('id-ID')}</p>
                    </div>
                </div>

                <div class="flex justify-between items-center text-sm text-gray-600">
                    <p>📅 ${date}</p>
                    ${order.alamat_pengiriman ? `<p class="truncate max-w-xs" title="${order.alamat_pengiriman}">📍 ${order.alamat_pengiriman}</p>` : ''}
                </div>
            </div>
        `;
    }).join('');
}

// Expose functions to window
window.loadTopCommodities = loadTopCommodities;
window.searchCommodities = searchCommodities;
window.loadBuyerOrders = loadBuyerOrders;
window.handleFilterOrders = loadBuyerOrders; // Alias for button click

