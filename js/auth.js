import { auth, db } from './firebase-config.js';
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged
} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';
import {
    doc,
    setDoc,
    getDoc
} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

const ADMIN_EMAILS = [
    'admin@agriconnect.com',
    'superadmin@agriconnect.com'
];

let currentUser = null;
let currentRole = null;

function isAdmin(email) {
    return ADMIN_EMAILS.includes(email.toLowerCase());
}

// Initialize - Check authentication status
export function initAuth() {
    onAuthStateChanged(auth, async (user) => {
        if (user) {
            currentUser = user;
            window.currentUser = user;

            // Check if admin
            if (isAdmin(user.email)) {
                currentRole = 'admin';
                window.currentRole = 'admin';
                showAdminDashboard();
                return;
            }

            // Get user role from Firestore
            const userDoc = await getDoc(doc(db, 'users', user.uid));
            if (userDoc.exists()) {
                const userData = userDoc.data();
                currentRole = userData.role;
                window.currentRole = userData.role;

                if (userData.profileComplete) {
                    showDashboard();
                } else {
                    showProfile();
                }
            } else {
                showProfile();
            }
        } else {
            currentUser = null;
            currentRole = null;
            window.currentUser = null;
            window.currentRole = null;
            showRoleSelection();
        }
    });
}

// Show/Hide Pages
export function showRoleSelection() {
    hideAllPages();
    document.getElementById('roleSelectionPage').classList.remove('hidden');
}

export function showLogin(role) {
    hideAllPages();
    currentRole = role;
    document.getElementById('loginPage').classList.remove('hidden');
    document.getElementById('loginRoleTitle').textContent = role === 'petani' ? 'Petani' : 'Pasar';
}

export function showRegister(role) {
    hideAllPages();
    currentRole = role;
    document.getElementById('registerPage').classList.remove('hidden');
    document.getElementById('registerRoleTitle').textContent = role === 'petani' ? 'Petani' : 'Pasar';
}

export function showProfile() {
    hideAllPages();
    if (currentRole === 'pasar') {
        document.getElementById('marketProfilePage').classList.remove('hidden');
        loadMarketProfileData();
    } else {
        document.getElementById('profilePage').classList.remove('hidden');
        loadProfileData();
    }
}

export function showDashboard() {
    hideAllPages();
    if (currentRole === 'pasar') {
        document.getElementById('marketDashboardPage').classList.remove('hidden');
        loadMarketDashboard();
    } else {
        document.getElementById('dashboardPage').classList.remove('hidden');
        loadDashboard();
    }
}

export function showAdminDashboard() {
    hideAllPages();
    document.getElementById('adminDashboardPage').classList.remove('hidden');
    // Ensure the function exists globally before calling
    if (window.loadAdminDashboard) {
        window.loadAdminDashboard();
    } else {
        console.error('loadAdminDashboard Not Found! Is admin.js loaded?');
    }
}

function hideAllPages() {
    document.getElementById('roleSelectionPage').classList.add('hidden');
    document.getElementById('loginPage').classList.add('hidden');
    document.getElementById('registerPage').classList.add('hidden');
    document.getElementById('profilePage').classList.add('hidden');
    document.getElementById('marketProfilePage').classList.add('hidden');
    document.getElementById('dashboardPage').classList.add('hidden');
    const marketDash = document.getElementById('marketDashboardPage');
    if (marketDash) marketDash.classList.add('hidden');
    document.getElementById('adminDashboardPage').classList.add('hidden');
}

// Register User
export async function registerUser(email, password, name, phone) {
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Save user data to Firestore
        await setDoc(doc(db, 'users', user.uid), {
            name: name,
            phone: phone,
            email: email,
            role: currentRole,
            profileComplete: false,
            registeredAt: new Date().toISOString()
        });

        alert('✅ Registrasi berhasil! Silakan lengkapi profil Anda.');
        showProfile();
    } catch (error) {
        console.error('Registration error:', error);
        if (error.code === 'auth/email-already-in-use') {
            alert('❌ Email sudah terdaftar! Silakan login atau gunakan email lain.');
        } else if (error.code === 'auth/weak-password') {
            alert('❌ Password terlalu lemah! Minimal 6 karakter.');
        } else {
            alert('❌ Registrasi gagal: ' + error.message);
        }
    }
}

// Login User
export async function loginUser(email, password) {
    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Check if admin
        if (isAdmin(user.email)) {
            currentRole = 'admin';
            window.currentRole = 'admin';
            showAdminDashboard();
            return;
        }

        // Get user data
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
            const userData = userDoc.data();
            currentRole = userData.role;
            window.currentRole = userData.role;

            if (userData.profileComplete) {
                showDashboard();
            } else {
                showProfile();
            }
        }
    } catch (error) {
        console.error('Login error:', error);
        if (error.code === 'auth/user-not-found') {
            alert('❌ Akun tidak ditemukan! Silakan daftar terlebih dahulu.');
        } else if (error.code === 'auth/wrong-password') {
            alert('❌ Password salah! Silakan coba lagi.');
        } else if (error.code === 'auth/invalid-credential') {
            alert('❌ Email atau password salah!');
        } else {
            alert('❌ Login gagal: ' + error.message);
        }
    }
}

// Logout User
export async function logoutUser() {
    if (confirm('Apakah Anda yakin ingin keluar?')) {
        try {
            await signOut(auth);
            currentUser = null;
            currentRole = null;
            alert('✅ Anda telah keluar dari akun.');
            showRoleSelection();
        } catch (error) {
            console.error('Logout error:', error);
            alert('❌ Logout gagal: ' + error.message);
        }
    }
}

// Save Profile
export async function saveProfile(profileData) {
    try {
        if (!currentUser) {
            alert('❌ Anda harus login terlebih dahulu!');
            return;
        }

        await setDoc(doc(db, 'users', currentUser.uid), {
            ...profileData,
            profileComplete: true,
            updatedAt: new Date().toISOString()
        }, { merge: true });

        alert('✅ Profil berhasil disimpan!');
        showDashboard();
    } catch (error) {
        console.error('Save profile error:', error);
        alert('❌ Gagal menyimpan profil: ' + error.message);
    }
}

// Load Profile Data
async function loadProfileData() {
    if (!currentUser) return;

    try {
        const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
        if (userDoc.exists()) {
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
        console.error('Load profile error:', error);
    }
}

// Load Market Profile Data
async function loadMarketProfileData() {
    if (!currentUser) return;

    try {
        const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
        if (userDoc.exists()) {
            const userData = userDoc.data();

            document.getElementById('marketProfName').value = userData.name || '';
            document.getElementById('marketProfPhone').value = userData.phone || '';
            document.getElementById('marketProfBank').value = userData.bank || '';
            document.getElementById('marketProfAccount').value = userData.account || '';
            document.getElementById('marketProfAccountName').value = userData.accountName || '';
            document.getElementById('marketProfShopName').value = userData.shopName || '';
            document.getElementById('marketProfShopAddress').value = userData.shopAddress || '';
        }
    } catch (error) {
        console.error('Load market profile error:', error);
    }
}

// Load Dashboard
async function loadDashboard() {
    if (window.loadDashboard) {
        await window.loadDashboard();
    } else {
        console.error('Global loadDashboard function not found');
    }
}

// Load Market Dashboard
async function loadMarketDashboard() {
    if (window.loadMarketDashboard) {
        await window.loadMarketDashboard();
    } else {
        console.error('Global loadMarketDashboard function not found');
    }
}

// Image Preview
export function previewImage(input, previewId) {
    const preview = document.getElementById(previewId);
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

// Expose functions to window for global access
window.initAuth = initAuth;
window.showRoleSelection = showRoleSelection;
window.showLogin = showLogin;
window.showRegister = showRegister;
window.showProfile = showProfile;
window.showDashboard = showDashboard;
window.registerUser = registerUser;
window.loginUser = loginUser;
window.logoutUser = logoutUser;
window.saveProfile = saveProfile;
window.previewImage = previewImage;

