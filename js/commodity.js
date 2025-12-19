import { auth, db } from './firebase-config.js';
import {
    collection,
    doc,
    setDoc,
    getDoc,
    serverTimestamp
} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

// List of available commodities
export const COMMODITIES = [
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

// Show commodity sales modal
export function showCommodityModal() {
    document.getElementById('commodityModal').classList.remove('hidden');
    document.getElementById('commodityModal').classList.add('flex');
}

// Hide commodity sales modal
export function hideCommodityModal() {
    document.getElementById('commodityModal').classList.add('hidden');
    document.getElementById('commodityModal').classList.remove('flex');
    document.getElementById('commodityForm').reset();
    document.getElementById('productPhotoPreview').innerHTML = '';
}

// Preview product photo
export function previewProductPhoto(input) {
    const preview = document.getElementById('productPhotoPreview');
    preview.innerHTML = '';

    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = function (e) {
            const img = document.createElement('img');
            img.src = e.target.result;
            img.className = 'preview-image';
            preview.appendChild(img);
        };
        reader.readAsDataURL(input.files[0]);
    }
}

// Submit commodity for sale
export async function submitCommodity(formData) {
    try {
        const user = auth.currentUser;
        if (!user) {
            alert('❌ Anda harus login terlebih dahulu!');
            return;
        }

        // Get user data from Firestore
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (!userDoc.exists()) {
            alert('❌ Data pengguna tidak ditemukan!');
            return;
        }

        const userData = userDoc.data();

        // Convert photo to base64
        const photoFile = formData.get('foto_produk');
        let photoBase64 = null;
        if (photoFile && photoFile.size > 0) {
            photoBase64 = await fileToBase64(photoFile);
        }

        // Prepare commodity data
        const commodityData = {
            id_petani: user.uid,
            nama_petani: userData.name,
            lokasi: formData.get('lokasi'),
            supply_kg: parseFloat(formData.get('supply_kg')),
            harga_kg: parseFloat(formData.get('harga_kg')),
            quality_grade: formData.get('quality_grade'),
            tanggal_panen: formData.get('tanggal_panen'),
            foto_produk: photoBase64,
            status: 'menunggu_verifikasi',
            terjual_kg: 0,
            timestamp: serverTimestamp()
        };

        // Get commodity name
        const commodityName = formData.get('nama_komoditas');

        // Create reference to subcollection using farmer name as document ID
        // Sanitize name: remove spaces and special characters, convert to lowercase
        const sanitizedName = userData.name.toLowerCase().replace(/[^a-z0-9]/g, '_');
        const pengajuanRef = doc(db, 'komoditas', commodityName, 'pengajuan', sanitizedName);

        // Save to Firestore
        await setDoc(pengajuanRef, commodityData);

        alert('✅ Komoditas berhasil ditambahkan!');
        hideCommodityModal();
    } catch (error) {
        console.error('Submit commodity error:', error);
        alert('❌ Gagal menambahkan komoditas: ' + error.message);
    }
}

// Helper function to convert file to base64
// Helper function to convert file to base64
function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

// Expose functions to window
window.COMMODITIES = COMMODITIES;
window.showCommodityModal = showCommodityModal;
window.hideCommodityModal = hideCommodityModal;
window.previewProductPhoto = previewProductPhoto;
window.submitCommodity = submitCommodity;


