'use strict';

// =====================================================================
// 2. APPLICATION STATE, CONFIG, AUTH & PERSISTENT BACKEND SYNC
// =====================================================================
const STORAGE_KEY = 'spip_perpusnas_v4_state';
const SESSION_STORAGE_KEY = 'spip_perpusnas_v4_session';
const DEFAULT_GAS_UPLOAD_URL = 'https://script.google.com/macros/s/AKfycbyJu6qP5kPHrOLy05blAddoWLwHbN2bEpW8h3pt5KvdWNHPb4XD-YWQ9UGb4b2fyuTh/exec';
const DEFAULT_GAS_DB_URL = 'https://script.google.com/macros/s/AKfycbyJu6qP5kPHrOLy05blAddoWLwHbN2bEpW8h3pt5KvdWNHPb4XD-YWQ9UGb4b2fyuTh/exec';

const backendCfg = Object.freeze({
  dbUrl: DEFAULT_GAS_DB_URL,
  uploadUrl: DEFAULT_GAS_UPLOAD_URL
});

let state = {
  session: null, // { token, username, fullName, role, satkerId, allowedKK, mode }
  role: 'admin_ortala',
  activeSatkerId: 'u01',
  activeTab: 'tab1',
  activeK1Sub: 'kk1_1',
  activeK5Sub: 'kk5_1a',
  activeTujuan: 'kk3_1',
  activeSubunsurId: '1.1',
  satkerData: {}
};

let saveTimer = null;

function saveSessionStorage(sess) {
  try {
    if (sess && sess.token && sess.mode === 'gas') {
      sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sess));
    } else {
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
    }
  } catch (_) {}
}

function loadSessionStorage() {
  try {
    const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.token && parsed.username && parsed.mode === 'gas') {
      return parsed;
    }
  } catch (_) {}
  return null;
}

async function callGasApi(url, bodyObj) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(bodyObj)
  });
  const data = await res.json();
  if (data.status !== 'success') {
    throw new Error(data.message || 'Gagal memproses permintaan ke server.');
  }
  return data;
}

function updateSyncBadge(statusText, isConnected) {
  const pill = document.getElementById('backend-sync-pill');
  if (!pill) return;
  pill.textContent = statusText;
  pill.classList.toggle('local', !isConnected);
}

function scheduleBackendSave(satkerId) {
  if (!backendCfg.dbUrl || !state.session || state.session.mode !== 'gas') return;
  const targetId = satkerId || state.activeSatkerId;
  clearTimeout(saveTimer);
  updateSyncBadge('● Menyimpan...', true);
  saveTimer = setTimeout(async () => {
    try {
      const d = getSatkerData(targetId);
      const sc = calcScores(targetId);
      await callGasApi(backendCfg.dbUrl, {
        action: 'saveSatkerData',
        token: state.session.token,
        satkerId: targetId,
        data: d,
        scores: {
          finalScore: Number(sc.finalScore.toFixed(2)),
          finalPkScore: Number(sc.finalPkScore.toFixed(2)),
          mri: Number(sc.mri.toFixed(2)),
          iepk: Number(sc.iepk.toFixed(2))
        }
      });
      updateSyncBadge('● Tersinkron Google Sheets', true);
    } catch (err) {
      updateSyncBadge('● Gagal Sync (Cek Koneksi)', false);
      showToast('Sinkronisasi Google Sheets gagal: ' + err.message, true);
    }
  }, 900);
}

async function syncFromBackend(silent) {
  if (!backendCfg.dbUrl || !state.session || state.session.mode !== 'gas') return;
  try {
    updateSyncBadge('● Memuat dari Sheets...', true);
    const res = await callGasApi(backendCfg.dbUrl, {
      action: 'getBootstrap',
      token: state.session.token
    });
    if (res.satkerData) {
      Object.keys(res.satkerData).forEach(sid => {
        state.satkerData[sid] = mergeSatkerDefaults(res.satkerData[sid]);
      });
    }
    saveStateLocalOnly();
    switchTab(state.activeTab);
    updateSyncBadge('● Tersinkron Google Sheets', true);
    if (!silent) showToast('Data terbaru berhasil disinkronkan dari Google Sheets!');
  } catch (err) {
    updateSyncBadge('● Offline / Sesi Berakhir', false);
    if (/sesi|token|login|akun tidak aktif/i.test(err.message || '')) {
      if (typeof logoutUser === 'function') logoutUser(true);
      showToast(err.message || 'Sesi berakhir. Silakan login kembali.', true);
      return;
    }
    if (!silent) showToast('Sinkronisasi gagal: ' + err.message, true);
  }
}

function mergeSatkerDefaults(partial) {
  const def = createDefaultSatkerData();
  const merged = Object.assign({}, def, partial || {});
  merged.komponen1 = Object.assign({}, def.komponen1, (partial && partial.komponen1) || {});
  merged.komponen3 = Object.assign({}, def.komponen3, (partial && partial.komponen3) || {});
  merged.komponen2 = Object.assign({}, def.komponen2);
  ['kk3_1', 'kk3_2', 'kk3_3', 'kk3_4'].forEach(tk => {
    merged.komponen2[tk] = Object.assign({}, def.komponen2[tk]);
    if (partial && partial.komponen2 && partial.komponen2[tk]) {
      SUBUNSUR_LIST.forEach(su => {
        if (partial.komponen2[tk][su.id]) {
          merged.komponen2[tk][su.id] = Object.assign({}, def.komponen2[tk][su.id], partial.komponen2[tk][su.id]);
        }
      });
    }
  });
  return merged;
}

function createDefaultSatkerData() {
  const k2 = { kk3_1: {}, kk3_2: {}, kk3_3: {}, kk3_4: {} };
  ['kk3_1', 'kk3_2', 'kk3_3', 'kk3_4'].forEach(tk => {
    SUBUNSUR_LIST.forEach(su => {
      k2[tk][su.id] = {
        grade: '',
        gradePk: '',
        uraian: '',
        files: [],
        klusterAoi: '',
        uraianAoi: '',
        klusterPenyebab: '',
        uraianPenyebab: '',
        catatanReviu: ''
      };
    });
  });

  return {
    status: 'Draft Pengisian',
    locked: false,
    periode: '01 Juli 2025 s.d. 30 Juni 2026',
    komponen1: {
      kk1_1: [
        {
          _uid: 's11-default-1',
          sasaranStrategis: 'Meningkatnya tata kelola birokrasi Perpustakaan Nasional RI yang akuntabel, efektif, dan efisien',
          collapsed: false,
          indikators: [
            {
              indikator: 'Nilai Reformasi Birokrasi / Maturitas Penyelenggaraan SPIP Perpusnas RI',
              target: '4,10',
              satuan: 'Indeks',
              sasaranTepat: 'Ya',
              indikatorTepat: 'Ya',
              targetBaik: 'Ya',
              klusterAoi: '',
              uraianAoi: '',
              klusterPenyebab: '',
              uraianPenyebab: ''
            }
          ]
        }
      ],
      kk2_1: [],
      kk2_2: [],
      kk2_3: []
    },
    komponen2: k2,
    komponen3: {
      outcomePct: '',
      outputPct: '',
      kk5_1a: [],
      kk5_1b: [],
      kk5_2: [],
      kk5Files: [],
      kk5Notes: '',
      opiniBpk: '5',
      kk6Files: [],
      kk6Notes: '',
      asetKondisi: '4',
      kk7Files: [],
      kk7Notes: '',
      tlhpPct: '',
      ketaatanLevel: '4',
      kk89Files: [],
      kk89Notes: ''
    }
  };
}

function getSatkerData(id) {
  if (!state.satkerData[id]) {
    state.satkerData[id] = createDefaultSatkerData();
  }
  return state.satkerData[id];
}

function getCurrentData() {
  return getSatkerData(state.activeSatkerId);
}

function saveStateLocalOnly() {
  saveSessionStorage(state.session);
  try {
    const toStore = Object.assign({}, state, { session: null });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toStore));
  } catch (err) {
    // Abaikan jika storage dibatasi sandbox
  }
}

function saveState(skipRemote) {
  saveStateLocalOnly();
  if (!skipRemote) {
    scheduleBackendSave(state.activeSatkerId);
  }
}

function loadState() {
  try {
    localStorage.removeItem('spip_perpusnas_v4_cfg');
    localStorage.removeItem('spip_perpusnas_v4_users');
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      delete parsed.session;
      state = Object.assign({}, state, parsed);
    }
  } catch (err) {
    // Gunakan default state
  }
  state.session = loadSessionStorage();
  SATKER_LIST.forEach(s => {
    state.satkerData[s.id] = mergeSatkerDefaults(state.satkerData[s.id]);
  });
}

// =====================================================================
// 3. PERMISSION & ROLE HELPERS (MATRIKS RESMI DAFTAR KK PERPUSNAS)
// =====================================================================
function isEditable() {
  const d = getCurrentData();
  if (d.locked) return false;
  if (state.role === 'reviewer_pk') return false;
  if (state.role === 'pic_unit' && (d.status === 'Terkirim ke Ortala' || d.status === 'Terverifikasi PK')) {
    return false;
  }
  return true;
}

function getAllowedTujuanForRole() {
  if (state.role === 'asesor_aset') return 'kk3_3';
  if (state.role === 'asesor_keuangan') return 'kk3_2';
  if (state.role === 'asesor_ketaatan') return 'kk3_4';
  if (state.role === 'pic_unit') {
    if (state.activeSatkerId === 'u02') return 'kk3_2';
    if (state.activeSatkerId === 'u03') return 'kk3_3';
    if (state.activeSatkerId === 'u15') return 'kk3_4';
    return 'kk3_1';
  }
  return null; // Admin Ortala & Reviewer PK dapat melihat seluruh Tujuan
}

function isK3CardEditable(cardKey) {
  if (!isEditable()) return false;
  if (state.role === 'admin_ortala') return true;
  if (state.role === 'asesor_aset') return cardKey === 'kk7';
  if (state.role === 'asesor_keuangan') return cardKey === 'kk6';
  if (state.role === 'asesor_ketaatan') return cardKey === 'kk89';
  if (state.role === 'pic_unit') {
    if (state.activeSatkerId === 'u02') return cardKey === 'kk5' || cardKey === 'kk6';
    if (state.activeSatkerId === 'u03') return cardKey === 'kk7';
    if (state.activeSatkerId === 'u15') return cardKey === 'kk89';
    return cardKey === 'kk5';
  }
  return false;
}

