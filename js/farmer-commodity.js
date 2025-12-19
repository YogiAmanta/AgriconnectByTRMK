// Farmer Commodity Management
// No imports - uses global 'firebase' from Compat SDK

const db = firebase.firestore();
const auth = firebase.auth();

// Global map to store commodities
const farmerCommoditiesMap = new Map();
let currentCommodityFilter = 'all'; // Renamed to avoid conflicts

// Handle filter click
function handleFilterCommodities(status) {
    currentCommodityFilter = status;

    // Update button styles
    const buttons = {
        'all': 'filterComAll',
        'menunggu_verifikasi': 'filterComPending',
        'terverifikasi': 'filterComVerified',
        'ditolak': 'filterComRejected'
    };

    Object.entries(buttons).forEach(([key, id]) => {
        const btn = document.getElementById(id);
        if (btn) {
            if (key === status) {
                btn.className = 'px-6 py-2 rounded-lg font-semibold bg-green-600 text-white whitespace-nowrap transition-colors';
            } else {
                btn.className = 'px-6 py-2 rounded-lg font-semibold bg-gray-200 text-gray-700 hover:bg-gray-300 whitespace-nowrap transition-colors';
            }
        }
    });

    // Redisplay
    refreshFarmerCommoditiesDisplay();
}

function refreshFarmerCommoditiesDisplay() {
    // Convert map to array and sort by timestamp
    const commodities = Array.from(farmerCommoditiesMap.values()).sort((a, b) => {
        const timeA = a.timestamp?.toMillis ? a.timestamp.toMillis() : 0;
        const timeB = b.timestamp?.toMillis ? b.timestamp.toMillis() : 0;
        return timeB - timeA;
    });

    displayFarmerCommodities(commodities);
}

// Setup real-time listener
function setupFarmerCommoditiesListener() {
    // Use global auth
    const user = auth.currentUser || (window.currentUser ? window.currentUser : null);

    // Safety check: if user not logged in yet, try again in a moment or wait for auth state change
    if (!user) {
        console.log("Waiting for user auth...");
        return;
    }

    console.log("Setting up commodity listeners for:", user.uid);

    const commodityTypes = [
        'kentang', 'wortel', 'singkong', 'jagung', 'bawang-merah',
        'bawang-putih', 'talas', 'lobak', 'buncis', 'brokoli',
        'beras', 'tomat', 'terong', 'timun', 'cabai',
        'kangkung', 'sawi', 'seledri', 'daun-bawang', 'jahe'
    ];

    farmerCommoditiesMap.clear();

    commodityTypes.forEach(commodityType => {
        // Use global 'db' (Compat SDK)
        db.collection('komoditas')
            .doc(commodityType)
            .collection('pengajuan')
            .where('id_petani', '==', user.uid)
            .onSnapshot((snapshot) => {
                snapshot.docChanges().forEach((change) => {
                    const docData = change.doc.data();
                    const commodityId = change.doc.id;

                    if (change.type === "added" || change.type === "modified") {
                        farmerCommoditiesMap.set(commodityId, {
                            id: commodityId,
                            commodityType: commodityType,
                            ...docData
                        });
                    }
                    if (change.type === "removed") {
                        farmerCommoditiesMap.delete(commodityId);
                    }
                });

                refreshFarmerCommoditiesDisplay();
            }, (error) => {
                console.error(`Error listening to ${commodityType}:`, error);
            });
    });
}

// Display function
function displayFarmerCommodities(commodities) {
    const container = document.getElementById('farmerCommoditiesContainer');
    if (!container) return;

    // Filter
    const filtered = commodities.filter(item => {
        if (currentCommodityFilter === 'all') return true;
        // Map UI filter to Database status
        // UI: 'menunggu_verifikasi', 'disetujui' (mapped from button click which sends 'terverifikasi'), 'ditolak'
        // DB: 'menunggu_verifikasi', 'terverifikasi', 'ditolak'
        return item.status === currentCommodityFilter;
    });

    if (filtered.length === 0) {
        let emptyMsg = 'Tidak ada komoditas yang diajukan';
        if (currentCommodityFilter !== 'all') emptyMsg = 'Tidak ada komoditas dengan status ini';

        container.innerHTML = `
            <div class="col-span-full text-center py-8 text-gray-500">
                <p class="text-lg">${emptyMsg}</p>
                ${currentCommodityFilter === 'all' ? '<p class="text-sm mt-2">Klik "Jual Komoditas" untuk mulai menjual</p>' : ''}
            </div>
        `;
        return;
    }

    container.innerHTML = filtered.map(commodity => {
        const statusBadge = getCommodityStatusBadge(commodity.status);
        const timestamp = commodity.timestamp?.toDate ?
            commodity.timestamp.toDate().toLocaleString('id-ID') :
            'Baru saja';
        const progress = ((commodity.terjual_kg || 0) / commodity.supply_kg * 100).toFixed(0);

        // Use global helper or local fallback
        const commodityLabel = window.getCommodityLabel ? window.getCommodityLabel(commodity.commodityType) : commodity.commodityType;

        return `
            <div class="bg-white rounded-xl p-6 card-shadow fade-in transform transition hover:scale-[1.01]">
                <div class="flex justify-between items-start mb-4">
                    <div>
                        <h4 class="text-lg font-bold text-gray-800">${commodityLabel}</h4>
                        <p class="text-sm text-gray-500">${timestamp}</p>
                    </div>
                    ${statusBadge}
                </div>
                
                <div class="grid grid-cols-2 gap-4 mb-4">
                    <div>
                        <p class="text-xs text-gray-500">Stok Total</p>
                        <p class="text-lg font-semibold text-gray-800">${commodity.supply_kg} kg</p>
                    </div>
                    <div>
                        <p class="text-xs text-gray-500">Harga/kg</p>
                        <p class="text-lg font-semibold text-gray-800">Rp ${commodity.harga_kg.toLocaleString('id-ID')}</p>
                    </div>
                    <div>
                        <p class="text-xs text-gray-500">Grade</p>
                        <p class="text-lg font-semibold text-gray-800">${commodity.quality_grade}</p>
                    </div>
                    <div>
                        <p class="text-xs text-gray-500">Lokasi</p>
                        <p class="text-sm font-semibold text-gray-800">${commodity.lokasi}</p>
                    </div>
                </div>

                <div class="mt-4">
                    <div class="flex justify-between text-sm mb-2">
                        <span class="text-gray-600">Terjual</span>
                        <span class="font-semibold">${commodity.terjual_kg || 0} / ${commodity.supply_kg} kg (${progress}%)</span>
                    </div>
                    <div class="w-full bg-gray-200 rounded-full h-2">
                        <div class="bg-green-600 h-2 rounded-full" style="width: ${progress}%"></div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function getCommodityStatusBadge(status) {
    const badges = {
        'menunggu_verifikasi': '<span class="px-3 py-1 bg-yellow-100 text-yellow-800 text-xs font-semibold rounded-full">Menunggu Verifikasi</span>',
        'terverifikasi': '<span class="px-3 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded-full">Disetujui</span>',
        'ditolak': '<span class="px-3 py-1 bg-red-100 text-red-800 text-xs font-semibold rounded-full">Ditolak</span>',
        'terjual': '<span class="px-3 py-1 bg-blue-100 text-blue-800 text-xs font-semibold rounded-full">Terjual</span>'
    };
    return badges[status] || '<span class="px-3 py-1 bg-gray-100 text-gray-800 text-xs font-semibold rounded-full">Status: ' + status + '</span>';
}

// Expose to window
window.handleFilterCommodities = handleFilterCommodities;
window.setupFarmerCommoditiesListener = setupFarmerCommoditiesListener;
window.displayFarmerCommodities = displayFarmerCommodities;
