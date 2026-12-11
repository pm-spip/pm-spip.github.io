'use strict';

// =====================================================================
// 14. AUTHENTICATION, USER MANAGEMENT & SETTINGS
// =====================================================================
function applySessionToApp(sess) {
  state.session = sess;
  state.role = sess.role;
  if (sess.role === 'pic_unit' && sess.satkerId) {
    state.activeSatkerId = sess.satkerId;
  } else if (!SATKER_LIST.some(s => s.id === state.activeSatkerId)) {
    state.activeSatkerId = 'u01';
  }
  document.getElementById('login-screen').classList.add('hidden');
  saveStateLocalOnly();

  switchTab('tab1');
}

async function handleLoginSubmit(e) {
  e.preventDefault();
  const errBox = document.getElementById('login-error');
  const btn = document.getElementById('btn-login-submit');
  errBox.classList.add('hidden');

  const username = (document.getElementById('login-username').value || '').trim().toLowerCase();
  const password = document.getElementById('login-password').value || '';
  if (!username || !password) return;

  btn.disabled = true;
  btn.textContent = 'Memverifikasi akun...';

  try {
    const res = await callGasApi(backendCfg.dbUrl, {
      action: 'login',
      username,
      password
    });
    if (res.satkerData) {
      Object.keys(res.satkerData).forEach(sid => {
        state.satkerData[sid] = mergeSatkerDefaults(res.satkerData[sid]);
      });
    }
    applySessionToApp({
      token: res.token,
      username: res.user.username,
      fullName: res.user.fullName,
      role: res.user.role,
      satkerId: res.user.satkerId,
      allowedKK: res.user.allowedKK,
      mode: 'gas'
    });
    showToast(`Selamat datang, ${res.user.fullName}!`);
  } catch (err) {
    errBox.textContent = err.message || 'Gagal login.';
    errBox.classList.remove('hidden');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Masuk ke Sistem SPIP →';
  }
}

function logoutUser(skipRemote) {
  const tok = state.session && state.session.token;
  if (!skipRemote && tok && backendCfg.dbUrl) {
    callGasApi(backendCfg.dbUrl, { action: 'logout', token: tok }).catch(() => {});
  }
  state.session = null;
  saveStateLocalOnly();
  document.getElementById('login-password').value = '';
  document.getElementById('login-error').classList.add('hidden');
  document.getElementById('login-screen').classList.remove('hidden');
}

let cachedUsersList = [];

const ROLE_LABELS = {
  admin_ortala: 'Admin Ortala',
  pic_unit: 'PIC Unit',
  asesor_aset: 'Asesor Aset',
  asesor_keuangan: 'Asesor Keuangan',
  asesor_ketaatan: 'Asesor Ketaatan',
  reviewer_pk: 'Reviewer PK'
};

async function openUsersModal() {
  if (!state.session || !state.session.token) return;
  const satSel = document.getElementById('usr-satker');
  satSel.innerHTML = `<option value="">-- Semua Unit (Admin / Reviewer) --</option>` +
    SATKER_LIST.map(s => `<option value="${s.id}">${escapeHtml(s.name)} [${escapeHtml(s.code)}]</option>`).join('');

  try {
    const res = await callGasApi(backendCfg.dbUrl, { action: 'listUsers', token: state.session.token });
    cachedUsersList = res.users || [];
  } catch (err) {
    showToast('Gagal memuat daftar user dari server: ' + err.message, true);
  }
  renderUsersTable();
  document.getElementById('users-modal').classList.remove('hidden');
}

function openUserEditModal(userObj) {
  const isEdit = Boolean(userObj && userObj.username);
  const titleEl = document.getElementById('user-edit-modal-title');
  const subEl = document.getElementById('user-edit-modal-sub');
  const usrInput = document.getElementById('usr-username');
  const pwdLabel = document.getElementById('usr-password-label');
  const pwdInput = document.getElementById('usr-password');
  const saveBtn = document.getElementById('btn-save-user');

  titleEl.textContent = isEdit ? `Edit Akun: ${userObj.username}` : 'Tambah Akun Pengguna Baru';
  subEl.textContent = isEdit
    ? 'Perbarui nama, peran, unit kerja, status, atau reset password akun ini.'
    : 'Lengkapi informasi akun dan hak akses unit kerja.';
  saveBtn.textContent = isEdit ? 'Simpan Perubahan' : 'Simpan Akun';

  usrInput.value = isEdit ? userObj.username : '';
  usrInput.readOnly = isEdit;
  usrInput.style.background = isEdit ? 'var(--bg-subtle)' : '';

  pwdLabel.textContent = isEdit ? 'Password Baru (opsional)' : 'Password Awal';
  pwdInput.placeholder = isEdit ? 'Kosongkan jika tidak diubah' : 'Masukkan password awal...';
  pwdInput.value = '';
  pwdInput.type = 'password';
  const usrPwdToggle = document.querySelector('[data-toggle-pwd="usr-password"]');
  if (usrPwdToggle) usrPwdToggle.textContent = 'Lihat';

  document.getElementById('usr-fullname').value = isEdit ? (userObj.fullName || '') : '';
  document.getElementById('usr-role').value = isEdit ? (userObj.role || 'pic_unit') : 'pic_unit';
  document.getElementById('usr-satker').value = isEdit ? (userObj.satkerId || '') : '';
  document.getElementById('usr-active').value = isEdit ? (userObj.active ? 'true' : 'false') : 'true';

  document.getElementById('user-edit-modal').classList.remove('hidden');
}

function renderUsersTable() {
  const q = (document.getElementById('users-search-input')?.value || '').trim().toLowerCase();
  const roleFilter = document.getElementById('users-role-filter')?.value || '';
  const filtered = (cachedUsersList || []).filter(u => {
    if (roleFilter && u.role !== roleFilter) return false;
    if (!q) return true;
    const sat = SATKER_LIST.find(s => s.id === u.satkerId);
    const hay = `${u.username} ${u.fullName} ${u.role} ${sat ? sat.name + ' ' + sat.code : 'semua unit'}`.toLowerCase();
    return hay.includes(q);
  });

  const badgeEl = document.getElementById('users-count-badge');
  if (badgeEl) badgeEl.textContent = `${filtered.length} / ${cachedUsersList.length} Akun`;

  const tbody = document.getElementById('tbody-users');
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; padding: 20px; color: var(--text-muted);">Tidak ada akun yang cocok dengan filter.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map(u => {
    const sat = SATKER_LIST.find(s => s.id === u.satkerId);
    const roleLabel = ROLE_LABELS[u.role] || u.role;
    return `
      <tr>
        <td><strong>${escapeHtml(u.username)}</strong></td>
        <td>${escapeHtml(u.fullName)}</td>
        <td><span class="tag tag-indigo">${escapeHtml(roleLabel)}</span></td>
        <td>${sat ? escapeHtml(sat.code + ' — ' + sat.name.replace(/^\d+\.\s*/, '')) : 'Semua Unit'}</td>
        <td><code style="font-size: 11px;">${escapeHtml(u.allowedKK || '-')}</code></td>
        <td><span class="tag ${u.active !== false ? 'tag-emerald' : 'tag-rose'}">${u.active !== false ? 'Aktif' : 'Nonaktif'}</span></td>
        <td class="text-right">
          <button type="button" class="btn btn-outline" style="padding: 4px 10px; font-size: 11px;" data-action="edit-user-row" data-username="${escapeHtml(u.username)}" data-fullname="${escapeHtml(u.fullName)}" data-role="${escapeHtml(u.role)}" data-satker="${escapeHtml(u.satkerId || '')}" data-active="${u.active !== false ? 'true' : 'false'}">Edit</button>
        </td>
      </tr>
    `;
  }).join('');
}

function showConfirmDialog(title, message, okLabel, isDanger) {
  return new Promise((resolve) => {
    const modal = document.getElementById('confirm-modal');
    const titleEl = document.getElementById('confirm-modal-title');
    const bodyEl = document.getElementById('confirm-modal-body');
    const okBtn = document.getElementById('btn-confirm-ok');
    const cancelBtn = document.getElementById('btn-confirm-cancel');
    const cancelX = document.getElementById('btn-confirm-cancel-x');
    if (!modal || !okBtn) {
      resolve(window.confirm(message));
      return;
    }
    titleEl.textContent = title || 'Konfirmasi';
    bodyEl.textContent = message || '';
    okBtn.textContent = okLabel || 'Ya, Lanjutkan';
    okBtn.className = isDanger ? 'btn btn-rose' : 'btn btn-emerald';
    modal.classList.remove('hidden');

    const cleanup = (ans) => {
      modal.classList.add('hidden');
      okBtn.removeEventListener('click', onOk);
      cancelBtn.removeEventListener('click', onCancel);
      cancelX.removeEventListener('click', onCancel);
      resolve(ans);
    };
    const onOk = () => cleanup(true);
    const onCancel = () => cleanup(false);
    okBtn.addEventListener('click', onOk);
    cancelBtn.addEventListener('click', onCancel);
    cancelX.addEventListener('click', onCancel);
  });
}

async function triggerWorkflowBackend(wfAction) {
  if (!state.session || !state.session.token) {
    showToast('Sesi berakhir. Silakan login kembali.', true);
    logoutUser(true);
    return false;
  }
  try {
    // Simpan data terbaru dulu sebelum ubah status workflow
    const d = getCurrentData();
    const sc = calcScores(state.activeSatkerId);
    await callGasApi(backendCfg.dbUrl, {
      action: 'saveSatkerData',
      token: state.session.token,
      satkerId: state.activeSatkerId,
      data: d,
      scores: {
        finalScore: Number(sc.finalScore.toFixed(2)),
        finalPkScore: Number(sc.finalPkScore.toFixed(2)),
        mri: Number(sc.mri.toFixed(2)),
        iepk: Number(sc.iepk.toFixed(2))
      }
    });
    const res = await callGasApi(backendCfg.dbUrl, {
      action: 'updateWorkflow',
      token: state.session.token,
      satkerId: state.activeSatkerId,
      wfAction
    });
    d.status = res.statusLabel;
    d.locked = Boolean(res.locked);
    saveStateLocalOnly();
    switchTab(state.activeTab);
    return true;
  } catch (err) {
    showToast('Gagal update status di server: ' + err.message, true);
    return false;
  }
}

// =====================================================================
// 15. CENTRALIZED EVENT LISTENERS (100% ANTI-MACET / CSP-SAFE)
// =====================================================================
function bindEvents() {
  // Login & Session buttons
  document.getElementById('login-form').addEventListener('submit', handleLoginSubmit);
  document.getElementById('btn-logout').addEventListener('click', () => logoutUser(false));
  document.getElementById('btn-open-users').addEventListener('click', openUsersModal);
  document.getElementById('btn-sync-now').addEventListener('click', () => syncFromBackend(false));

  // Close any modal with data-close-modal
  document.querySelectorAll('[data-close-modal]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.getElementById(btn.getAttribute('data-close-modal')).classList.add('hidden');
    });
  });

  document.getElementById('export-template-picker').addEventListener('change', async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const buf = await f.arrayBuffer();
    await saveCachedTemplateBuffer(buf);
    document.getElementById('template-modal').classList.add('hidden');
    e.target.value = '';
    await injectAndDownloadOfficialXlsx(buf);
  });

  document.getElementById('btn-export-fallback-xls').addEventListener('click', () => {
    document.getElementById('template-modal').classList.add('hidden');
    exportMasterTemplateWorkbook();
  });

  // User Management search, filter, and modal triggers
  document.getElementById('btn-add-user').addEventListener('click', () => openUserEditModal(null));
  document.getElementById('users-search-input').addEventListener('input', renderUsersTable);
  document.getElementById('users-role-filter').addEventListener('change', renderUsersTable);

  document.getElementById('user-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = (document.getElementById('usr-username').value || '').trim().toLowerCase();
    const password = document.getElementById('usr-password').value || '';
    const fullName = (document.getElementById('usr-fullname').value || '').trim();
    const role = document.getElementById('usr-role').value;
    const satkerId = document.getElementById('usr-satker').value;
    const active = document.getElementById('usr-active').value === 'true';
    if (!username) return;

    const allowedKK = role === 'admin_ortala' ? 'ALL'
      : role === 'reviewer_pk' ? 'PK_ALL'
        : role === 'asesor_aset' ? 'KK3.3,KK7'
          : role === 'asesor_keuangan' ? 'KK3.2,KK6'
            : role === 'asesor_ketaatan' ? 'KK3.4,KK9'
              : satkerId === 'u02' ? 'KK1,KK2,KK3.2,KK5.1,KK5.2,KK6'
                : satkerId === 'u03' ? 'KK3.3,KK7'
                  : satkerId === 'u15' ? 'KK3.4,KK8,KK9'
                    : 'KK3.1,KKE2.2,KKE2.3,KK5.2';

    if (!state.session || !state.session.token) {
      showToast('Sesi berakhir. Silakan login kembali.', true);
      return;
    }
    try {
      await callGasApi(backendCfg.dbUrl, {
        action: 'saveUser',
        token: state.session.token,
        user: { username, password, fullName, role, satkerId, allowedKK, active }
      });
      showToast(`Akun ${username} disimpan ke server.`);
      document.getElementById('user-edit-modal').classList.add('hidden');
      await openUsersModal();
      document.getElementById('user-form').reset();
    } catch (err) {
      showToast('Gagal menyimpan akun: ' + err.message, true);
    }
  });

  // Satker selector (hanya aktif untuk non-pic_unit)
  document.getElementById('select-satker').addEventListener('change', (e) => {
    if (state.role === 'pic_unit') return;
    state.activeSatkerId = e.target.value;
    saveState(true);
    switchTab(state.activeTab);
    showToast('Beralih ke unit kerja terpilih.');
  });

  document.getElementById('input-periode').addEventListener('change', (e) => {
    getCurrentData().periode = e.target.value;
    saveState();
  });

  // Header action buttons
  document.getElementById('btn-load-sample').addEventListener('click', async () => {
    const satObj = SATKER_LIST.find(s => s.id === state.activeSatkerId);
    const confirmed = await showConfirmDialog(
      'Muat Data Simulasi?',
      `Data kertas kerja pada unit "${satObj?.name || state.activeSatkerId}" saat ini akan ditimpa dengan data contoh simulasi dan langsung tersimpan ke server. Lanjutkan?`,
      'Ya, Timpa dengan Simulasi',
      true
    );
    if (!confirmed) return;
    loadSampleSimulation();
  });
  document.getElementById('btn-reset-satker').addEventListener('click', async () => {
    const satObj = SATKER_LIST.find(s => s.id === state.activeSatkerId);
    const confirmed = await showConfirmDialog(
      'Reset Kertas Kerja Unit Ini?',
      `PERINGATAN: Seluruh isian kertas kerja (Komponen I, II, dan III) pada unit "${satObj?.name || state.activeSatkerId}" akan dikosongkan dan langsung tersimpan ke server. Tindakan ini tidak dapat dibatalkan.`,
      'Ya, Reset Unit Ini',
      true
    );
    if (!confirmed) return;
    state.satkerData[state.activeSatkerId] = createDefaultSatkerData();
    saveState();
    switchTab(state.activeTab);
    showToast('Kertas kerja unit kerja aktif telah di-reset.');
  });
  document.getElementById('btn-export-master').addEventListener('click', handleOfficialExcelExport);
  document.getElementById('btn-export-master-tab5').addEventListener('click', handleOfficialExcelExport);
  document.getElementById('btn-export-aoi').addEventListener('click', exportCsvReport);
  document.getElementById('btn-print-page').addEventListener('click', () => window.print());

  // Modal close buttons
  document.getElementById('btn-close-modal').addEventListener('click', () => {
    document.getElementById('gdrive-modal').classList.add('hidden');
  });
  document.getElementById('btn-close-modal-footer').addEventListener('click', () => {
    document.getElementById('gdrive-modal').classList.add('hidden');
  });

  // Main Navigation Tabs
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      switchTab(btn.getAttribute('data-tab'));
    });
  });

  // Tab 2 Sub-tabs & Add Row
  document.querySelectorAll('[data-k1sub]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.activeK1Sub = btn.getAttribute('data-k1sub');
      renderTab2();
    });
  });

  document.getElementById('btn-add-k1-row').addEventListener('click', () => {
    const d = getCurrentData();
    d.komponen1[state.activeK1Sub] = normalizeK1Tree(state.activeK1Sub, d.komponen1[state.activeK1Sub]);
    d.komponen1[state.activeK1Sub].push(createK1TreeNode(state.activeK1Sub, 'sastra'));
    syncK1Cascade(d);
    saveState();
    renderTab2();
    updateGlobalChips();
  });

  // Tab 3 Tujuan cards & Filters
  document.querySelectorAll('[data-tujuan]').forEach(card => {
    card.addEventListener('click', () => {
      if (card.disabled) return;
      state.activeTujuan = card.getAttribute('data-tujuan');
      renderTab3();
    });
  });

  document.getElementById('k2-search-input').addEventListener('input', renderTab3);
  document.getElementById('k2-unsur-filter').addEventListener('change', renderTab3);
  document.getElementById('btn-copy-31').addEventListener('click', () => {
    const d = getCurrentData();
    if (state.activeTujuan === 'kk3_1') return;
    d.komponen2[state.activeTujuan] = JSON.parse(JSON.stringify(d.komponen2.kk3_1));
    saveState();
    renderTab3();
    updateGlobalChips();
    showToast('Isian dasar berhasil disalin dari KK 3.1.');
  });

  // Delegated Click Events inside Main & Header & Modals
  document.body.addEventListener('click', async (e) => {
    const pwdToggleBtn = e.target.closest('[data-toggle-pwd]');
    if (pwdToggleBtn) {
      const inputEl = document.getElementById(pwdToggleBtn.getAttribute('data-toggle-pwd'));
      if (inputEl) {
        const show = inputEl.type === 'password';
        inputEl.type = show ? 'text' : 'password';
        pwdToggleBtn.textContent = show ? 'Tutup' : 'Lihat';
      }
      return;
    }

    const k5SubBtn = e.target.closest('[data-k5sub]');
    if (k5SubBtn) {
      state.activeK5Sub = k5SubBtn.getAttribute('data-k5sub');
      renderTab4();
      return;
    }

    const target = e.target.closest('[data-action]');
    if (!target) return;
    const action = target.getAttribute('data-action');
    const d = getCurrentData();

    if (action === 'edit-user-row') {
      openUserEditModal({
        username: target.getAttribute('data-username') || '',
        fullName: target.getAttribute('data-fullname') || '',
        role: target.getAttribute('data-role') || 'pic_unit',
        satkerId: target.getAttribute('data-satker') || '',
        active: (target.getAttribute('data-active') || 'true') === 'true'
      });
    } else if (action === 'wf-submit') {
      const allowedT = getAllowedTujuanForRole();
      const tList = allowedT ? [allowedT] : ['kk3_1', 'kk3_2', 'kk3_3', 'kk3_4'];
      const missingAoi = [];
      tList.forEach(tk => {
        SUBUNSUR_LIST.forEach(su => {
          const entry = d.komponen2?.[tk]?.[su.id];
          if (entry && (entry.grade === 'D' || entry.grade === 'E')) {
            if (!String(entry.klusterAoi || '').trim() || !String(entry.uraianAoi || '').trim()) {
              missingAoi.push(`${tk.toUpperCase().replace('_', '.')} ${su.id}`);
            }
          }
        });
      });
      if (missingAoi.length > 0) {
        showToast(`Lengkapi Kluster & Uraian AoI untuk Grade D/E terlebih dahulu: ${missingAoi.slice(0, 3).join(', ')}${missingAoi.length > 3 ? '...' : ''}`, true);
        return;
      }
      const satObj = SATKER_LIST.find(s => s.id === state.activeSatkerId);
      const confirmed = await showConfirmDialog(
        'Konfirmasi Submit ke Tim Ortala',
        `Kirim kertas kerja "${satObj?.name || state.activeSatkerId}" ke Tim Ortala? Setelah dikirim, isian PIC Unit akan terkunci sampai dikembalikan untuk revisi oleh Tim Ortala.`,
        'Ya, Submit Sekarang'
      );
      if (!confirmed) return;
      const ok = await triggerWorkflowBackend('submit', () => { d.status = 'Terkirim ke Ortala'; });
      if (ok) showToast('Kertas kerja & eviden berhasil dikirim ke Tim Ortala!');
    } else if (action === 'wf-revisi') {
      const ok = await triggerWorkflowBackend('revisi', () => { d.status = 'Perlu Revisi'; d.locked = false; });
      if (ok) showToast('Kertas kerja dikembalikan ke unit kerja untuk revisi.', true);
    } else if (action === 'wf-lock') {
      const ok = await triggerWorkflowBackend('toggle_lock', () => { d.locked = !d.locked; });
      if (ok) showToast(d.locked ? 'Kertas kerja unit kerja dikunci.' : 'Kunci kertas kerja dibuka.');
    } else if (action === 'wf-approve-pk') {
      const ok = await triggerWorkflowBackend('approve_pk', () => { d.status = 'Terverifikasi PK'; d.locked = true; });
      if (ok) showToast('Hasil Penjaminan Kualitas (PK) Inspektorat disetujui!');
    } else if (action === 'open-satker') {
      state.activeSatkerId = target.getAttribute('data-satker-id');
      saveState(true);
      switchTab('tab3');
      showToast('Membuka kertas kerja unit terpilih.');
    } else if (action === 'del-k1-row') {
      const idx = parseInt(target.getAttribute('data-idx'), 10);
      d.komponen1[state.activeK1Sub].splice(idx, 1);
      saveState();
      renderTab2();
      updateGlobalChips();
    } else if (action === 'set-k1-yt') {
      const idx = parseInt(target.getAttribute('data-idx'), 10);
      const field = target.getAttribute('data-field');
      const val = target.getAttribute('data-val');
      d.komponen1[state.activeK1Sub][idx][field] = val;
      saveState();
      renderTab2();
      updateGlobalChips();
    } else if (action === 'k1-tree-toggle') {
      const si = parseInt(target.getAttribute('data-path'), 10);
      const tree = d.komponen1[state.activeK1Sub];
      if (tree && tree[si]) {
        tree[si].collapsed = !tree[si].collapsed;
        saveState(true);
        renderTab2();
      }
    } else if (action === 'k1-tree-add') {
      const level = target.getAttribute('data-level');
      const parts = (target.getAttribute('data-path') || '').split('.').map(n => parseInt(n, 10));
      const kkKey = state.activeK1Sub;
      const tree = d.komponen1[kkKey];
      if (level === 'program' && tree[parts[0]]) {
        tree[parts[0]].programs.push(createK1TreeNode(kkKey, 'program'));
      } else if (level === 'kegiatan' && tree[parts[0]]?.programs?.[parts[1]]) {
        tree[parts[0]].programs[parts[1]].kegiatans.push(createK1TreeNode(kkKey, 'kegiatan'));
      } else if (level === 'ro' && tree[parts[0]]?.programs?.[parts[1]]?.kegiatans?.[parts[2]]) {
        tree[parts[0]].programs[parts[1]].kegiatans[parts[2]].ros.push(createK1TreeNode(kkKey, 'ro'));
      } else if (level === 'indikator') {
        if (kkKey === 'kk1_1' && tree[parts[0]]) {
          tree[parts[0]].indikators.push(createK1Indikator(kkKey));
        } else if (kkKey === 'kk2_1' && tree[parts[0]]?.programs?.[parts[1]]) {
          tree[parts[0]].programs[parts[1]].indikators.push(createK1Indikator(kkKey));
        } else if (kkKey === 'kk2_2' && tree[parts[0]]?.programs?.[parts[1]]?.kegiatans?.[parts[2]]) {
          tree[parts[0]].programs[parts[1]].kegiatans[parts[2]].indikators.push(createK1Indikator(kkKey));
        } else if (kkKey === 'kk2_3' && tree[parts[0]]?.programs?.[parts[1]]?.kegiatans?.[parts[2]]?.ros?.[parts[3]]) {
          tree[parts[0]].programs[parts[1]].kegiatans[parts[2]].ros[parts[3]].indikators.push(createK1Indikator(kkKey));
        }
      }
      syncK1Cascade(d);
      saveState();
      renderTab2();
      updateGlobalChips();
    } else if (action === 'k1-tree-del') {
      const level = target.getAttribute('data-level');
      const parts = (target.getAttribute('data-path') || '').split('.').map(n => parseInt(n, 10));
      const kkKey = state.activeK1Sub;
      const tree = d.komponen1[kkKey];
      if (level === 'sastra') tree.splice(parts[0], 1);
      else if (level === 'program') tree[parts[0]]?.programs?.splice(parts[1], 1);
      else if (level === 'kegiatan') tree[parts[0]]?.programs?.[parts[1]]?.kegiatans?.splice(parts[2], 1);
      else if (level === 'ro') tree[parts[0]]?.programs?.[parts[1]]?.kegiatans?.[parts[2]]?.ros?.splice(parts[3], 1);
      else if (level === 'indikator') {
        if (kkKey === 'kk1_1') tree[parts[0]]?.indikators?.splice(parts[1], 1);
        else if (kkKey === 'kk2_1') tree[parts[0]]?.programs?.[parts[1]]?.indikators?.splice(parts[2], 1);
        else if (kkKey === 'kk2_2') tree[parts[0]]?.programs?.[parts[1]]?.kegiatans?.[parts[2]]?.indikators?.splice(parts[3], 1);
        else if (kkKey === 'kk2_3') tree[parts[0]]?.programs?.[parts[1]]?.kegiatans?.[parts[2]]?.ros?.[parts[3]]?.indikators?.splice(parts[4], 1);
      }
      syncK1Cascade(d);
      saveState();
      renderTab2();
      updateGlobalChips();
    } else if (action === 'k1-tree-yt') {
      const parts = (target.getAttribute('data-path') || '').split('.').map(n => parseInt(n, 10));
      const field = target.getAttribute('data-field');
      const val = target.getAttribute('data-val');
      const kkKey = state.activeK1Sub;
      const tree = d.komponen1[kkKey];
      let ind = null;
      if (kkKey === 'kk1_1') ind = tree[parts[0]]?.indikators?.[parts[1]];
      else if (kkKey === 'kk2_1') ind = tree[parts[0]]?.programs?.[parts[1]]?.indikators?.[parts[2]];
      else if (kkKey === 'kk2_2') ind = tree[parts[0]]?.programs?.[parts[1]]?.kegiatans?.[parts[2]]?.indikators?.[parts[3]];
      else if (kkKey === 'kk2_3') ind = tree[parts[0]]?.programs?.[parts[1]]?.kegiatans?.[parts[2]]?.ros?.[parts[3]]?.indikators?.[parts[4]];
      if (ind) {
        ind[field] = val;
        saveState();
        renderTab2();
        updateGlobalChips();
      }
    } else if (action === 'k5-sync-from-k1') {
      const k5Key = state.activeK5Sub || 'kk5_1a';
      const cnt = syncK5Cascade(d, k5Key);
      saveState();
      renderTab4();
      updateGlobalChips();
      if (cnt > 0) {
        showToast(`Berhasil menyinkronkan ${cnt} indikator dari Tab Penetapan Tujuan.`);
      } else {
        showToast('Belum ada data indikator pada sumber KK 1.1 / 2.1 / 2.2 untuk disinkronkan.', true);
      }
    } else if (action === 'k5-tree-add') {
      const level = target.getAttribute('data-level');
      const pathRaw = target.getAttribute('data-path') || '';
      const parts = pathRaw ? pathRaw.split('.').map(n => parseInt(n, 10)) : [];
      const k5Key = state.activeK5Sub || 'kk5_1a';
      if (!Array.isArray(d.komponen3[k5Key])) d.komponen3[k5Key] = [];
      const tree = d.komponen3[k5Key];
      if (level === 'sastra') {
        tree.push(createK5TreeNode(k5Key, 'sastra'));
      } else if (level === 'program' && tree[parts[0]]) {
        if (!Array.isArray(tree[parts[0]].programs)) tree[parts[0]].programs = [];
        tree[parts[0]].programs.push(createK5TreeNode(k5Key, 'program'));
      } else if (level === 'kegiatan' && tree[parts[0]]?.programs?.[parts[1]]) {
        if (!Array.isArray(tree[parts[0]].programs[parts[1]].kegiatans)) tree[parts[0]].programs[parts[1]].kegiatans = [];
        tree[parts[0]].programs[parts[1]].kegiatans.push(createK5TreeNode(k5Key, 'kegiatan'));
      } else if (level === 'indikator') {
        if (k5Key === 'kk5_1a' && tree[parts[0]]) {
          tree[parts[0]].indikators.push(createK5Indikator(k5Key));
        } else if (k5Key === 'kk5_1b' && tree[parts[0]]?.programs?.[parts[1]]) {
          tree[parts[0]].programs[parts[1]].indikators.push(createK5Indikator(k5Key));
        } else if (k5Key === 'kk5_2' && tree[parts[0]]?.programs?.[parts[1]]?.kegiatans?.[parts[2]]) {
          tree[parts[0]].programs[parts[1]].kegiatans[parts[2]].indikators.push(createK5Indikator(k5Key));
        }
      }
      saveState();
      renderTab4();
      updateGlobalChips();
    } else if (action === 'k5-tree-del') {
      const level = target.getAttribute('data-level');
      const parts = (target.getAttribute('data-path') || '').split('.').map(n => parseInt(n, 10));
      const k5Key = state.activeK5Sub || 'kk5_1a';
      const tree = d.komponen3[k5Key] || [];
      if (level === 'sastra') tree.splice(parts[0], 1);
      else if (level === 'program') tree[parts[0]]?.programs?.splice(parts[1], 1);
      else if (level === 'kegiatan') tree[parts[0]]?.programs?.[parts[1]]?.kegiatans?.splice(parts[2], 1);
      else if (level === 'indikator') {
        if (k5Key === 'kk5_1a') tree[parts[0]]?.indikators?.splice(parts[1], 1);
        else if (k5Key === 'kk5_1b') tree[parts[0]]?.programs?.[parts[1]]?.indikators?.splice(parts[2], 1);
        else if (k5Key === 'kk5_2') tree[parts[0]]?.programs?.[parts[1]]?.kegiatans?.[parts[2]]?.indikators?.splice(parts[3], 1);
      }
      saveState();
      renderTab4();
      updateGlobalChips();
    } else if (action === 'k5-tree-toggle') {
      const si = parseInt(target.getAttribute('data-path'), 10);
      const tree = d.komponen3[state.activeK5Sub || 'kk5_1a'];
      if (tree && tree[si]) {
        tree[si].collapsed = !tree[si].collapsed;
        saveState(true);
        renderTab4();
      }
    } else if (action === 'k5-tree-yt') {
      const parts = (target.getAttribute('data-path') || '').split('.').map(n => parseInt(n, 10));
      const field = target.getAttribute('data-field');
      const val = target.getAttribute('data-val');
      const k5Key = state.activeK5Sub || 'kk5_1a';
      const tree = d.komponen3[k5Key] || [];
      let ind = null;
      if (k5Key === 'kk5_1a') ind = tree[parts[0]]?.indikators?.[parts[1]];
      else if (k5Key === 'kk5_1b') ind = tree[parts[0]]?.programs?.[parts[1]]?.indikators?.[parts[2]];
      else if (k5Key === 'kk5_2') ind = tree[parts[0]]?.programs?.[parts[1]]?.kegiatans?.[parts[2]]?.indikators?.[parts[3]];
      if (ind) {
        ind[field] = val;
        saveState();
        renderTab4();
        updateGlobalChips();
      }
    } else if (action === 'select-subunsur') {
      state.activeSubunsurId = target.getAttribute('data-su-id');
      renderTab3();
    } else if (action === 'set-k2-grade') {
      const suId = target.getAttribute('data-su-id');
      const g = target.getAttribute('data-grade');
      d.komponen2[state.activeTujuan][suId].grade = g;
      saveState();
      renderTab3();
      updateGlobalChips();
    } else if (action === 'insert-template') {
      const suId = target.getAttribute('data-su-id');
      const su = SUBUNSUR_LIST.find(s => s.id === suId);
      const entry = d.komponen2[state.activeTujuan][suId];
      const kText = entry.grade ? su.kriteria[entry.grade] : su.parameter;
      entry.uraian = `Bahwa unit kerja telah melaksanakan ${su.title} melalui metode ${su.metode}. Hasil pengujian menunjukkan bahwa ${kText.charAt(0).toLowerCase() + kText.slice(1)}`;
      saveState();
      renderTab3();
    } else if (action === 'sim-upload') {
      const tType = target.getAttribute('data-target-type');
      const tId = target.getAttribute('data-target-id');
      const kkCode = target.getAttribute('data-kk-code');
      const subCode = target.getAttribute('data-sub-code');
      const sat = SATKER_LIST.find(s => s.id === state.activeSatkerId);

      const samples = ['SK_dan_SOP_Pelaksanaan_2026.pdf', 'Notulensi_dan_Laporan_Monev.pdf', 'Rekap_Data_Dukung_SPIP.xlsx'];
      const orig = samples[Math.floor(Math.random() * samples.length)];
      const ext = orig.split('.').pop().toUpperCase();
      const fileRecord = {
        id: 'gd-' + Math.random().toString(36).substring(2, 9),
        originalName: orig,
        renamedName: `${sat?.code || 'UNIT'}_${kkCode}_${tId}_${orig}`,
        ext,
        size: '1.3 MB',
        folderPath: getDriveFolder(kkCode, subCode),
        uploadedAt: new Date().toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' }),
        uploadedBy: state.session?.fullName || (state.role === 'pic_unit' ? `PIC ${sat?.code}` : 'Tim Ortala')
      };

      if (tType === 'k2') {
        d.komponen2[state.activeTujuan][tId].files.push(fileRecord);
        saveState();
        renderTab3();
      } else if (tType === 'k3') {
        d.komponen3[tId].push(fileRecord);
        saveState();
        renderTab4();
      }
      updateGlobalChips();
      showToast('Simulasi file bukti dukung ditambahkan.');
    } else if (action === 'remove-file') {
      const tType = target.getAttribute('data-target-type');
      const tId = target.getAttribute('data-target-id');
      const fIdx = parseInt(target.getAttribute('data-file-idx'), 10);
      if (tType === 'k2') {
        d.komponen2[state.activeTujuan][tId].files.splice(fIdx, 1);
        saveState();
        renderTab3();
      } else if (tType === 'k3') {
        d.komponen3[tId].splice(fIdx, 1);
        saveState();
        renderTab4();
      }
      updateGlobalChips();
      showToast('File dihapus dari daftar dokumen.');
    } else if (action === 'preview-file') {
      const tType = target.getAttribute('data-target-type');
      const tId = target.getAttribute('data-target-id');
      const fIdx = parseInt(target.getAttribute('data-file-idx'), 10);
      const fObj = tType === 'k2'
        ? d.komponen2[state.activeTujuan][tId]?.files?.[fIdx]
        : d.komponen3[tId]?.[fIdx];
      if (!fObj) return;

      const safeDriveUrl = sanitizeDriveUrl(fObj.driveUrl);
      document.getElementById('gdrive-modal-body').innerHTML = `
        <div style="background: var(--emerald-50); border: 1px solid var(--emerald-100); padding: 12px; border-radius: 10px; margin-bottom: 12px;">
          <span class="tag tag-emerald">Tersimpan di Google Drive Ortala</span>
          <div style="font-weight: 800; font-size: 13px; margin-top: 6px; word-break: break-all;">${escapeHtml(fObj.renamedName)}</div>
        </div>
        <div style="background: var(--bg-subtle); border: 1px solid var(--border); padding: 12px; border-radius: 10px; line-height: 1.8;">
          <div><strong>Lokasi Folder Drive:</strong> <code>${escapeHtml(fObj.folderPath)}</code></div>
          <div><strong>Nama File Asli:</strong> ${escapeHtml(fObj.originalName)}</div>
          <div><strong>Ukuran & Waktu:</strong> ${escapeHtml(fObj.size)} • ${escapeHtml(fObj.uploadedAt)}</div>
          <div><strong>Pengunggah:</strong> ${escapeHtml(fObj.uploadedBy)}</div>
          ${safeDriveUrl ? `<div style="margin-top: 10px;"><a href="${escapeHtml(safeDriveUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-emerald" style="text-decoration: none;">Buka Dokumen di Google Drive ↗</a></div>` : ''}
        </div>
      `;
      document.getElementById('gdrive-modal').classList.remove('hidden');
    }
  });

  // Sinkronisasi real-time saat mengetik pada input KK 1.1, KK 2.1-2.3, & KK 5.1-5.2
  document.body.addEventListener('input', (e) => {
    const target = e.target;
    const action = target.getAttribute('data-action');
    if (action !== 'edit-k1-text' && action !== 'k1-tree-edit' && action !== 'k5-tree-edit') return;
    const d = getCurrentData();
    if (action === 'edit-k1-text') {
      const idx = parseInt(target.getAttribute('data-idx'), 10);
      const field = target.getAttribute('data-field');
      if (d.komponen1[state.activeK1Sub]?.[idx]) {
        d.komponen1[state.activeK1Sub][idx][field] = target.value;
        syncK1Cascade(d);
        saveState();
      }
    } else if (action === 'k1-tree-edit') {
      const level = target.getAttribute('data-level');
      const field = target.getAttribute('data-field');
      const parts = (target.getAttribute('data-path') || '').split('.').map(n => parseInt(n, 10));
      const kkKey = state.activeK1Sub;
      const tree = d.komponen1[kkKey];
      let node = null;
      if (level === 'sastra') node = tree[parts[0]];
      else if (level === 'program') node = tree[parts[0]]?.programs?.[parts[1]];
      else if (level === 'kegiatan') node = tree[parts[0]]?.programs?.[parts[1]]?.kegiatans?.[parts[2]];
      else if (level === 'ro') node = tree[parts[0]]?.programs?.[parts[1]]?.kegiatans?.[parts[2]]?.ros?.[parts[3]];
      else if (level === 'indikator') {
        if (kkKey === 'kk1_1') node = tree[parts[0]]?.indikators?.[parts[1]];
        else if (kkKey === 'kk2_1') node = tree[parts[0]]?.programs?.[parts[1]]?.indikators?.[parts[2]];
        else if (kkKey === 'kk2_2') node = tree[parts[0]]?.programs?.[parts[1]]?.kegiatans?.[parts[2]]?.indikators?.[parts[3]];
        else if (kkKey === 'kk2_3') node = tree[parts[0]]?.programs?.[parts[1]]?.kegiatans?.[parts[2]]?.ros?.[parts[3]]?.indikators?.[parts[4]];
      }
      if (node) {
        node[field] = target.value;
        syncK1Cascade(d);
        saveState();
      }
    } else if (action === 'k5-tree-edit') {
      const level = target.getAttribute('data-level') || 'indikator';
      const field = target.getAttribute('data-field');
      const parts = (target.getAttribute('data-path') || '').split('.').map(n => parseInt(n, 10));
      const k5Key = state.activeK5Sub || 'kk5_1a';
      const tree = d.komponen3[k5Key] || [];
      let node = null;
      if (level === 'sastra') node = tree[parts[0]];
      else if (level === 'program') node = tree[parts[0]]?.programs?.[parts[1]];
      else if (level === 'kegiatan') node = tree[parts[0]]?.programs?.[parts[1]]?.kegiatans?.[parts[2]];
      else if (level === 'indikator') {
        if (k5Key === 'kk5_1a') node = tree[parts[0]]?.indikators?.[parts[1]];
        else if (k5Key === 'kk5_1b') node = tree[parts[0]]?.programs?.[parts[1]]?.indikators?.[parts[2]];
        else if (k5Key === 'kk5_2') node = tree[parts[0]]?.programs?.[parts[1]]?.kegiatans?.[parts[2]]?.indikators?.[parts[3]];
      }
      if (node) {
        node[field] = target.value;
        saveState();
      }
    }
  });

  // Delegated Change Events for Inputs / Selects / Live Drive Upload
  document.body.addEventListener('change', (e) => {
    const target = e.target;
    const action = target.getAttribute('data-action');
    if (!action) return;
    const d = getCurrentData();

    if (action === 'edit-k1-text') {
      const idx = parseInt(target.getAttribute('data-idx'), 10);
      const field = target.getAttribute('data-field');
      d.komponen1[state.activeK1Sub][idx][field] = target.value;
      syncK1Cascade(d);
      saveState();
    } else if (action === 'k1-tree-edit') {
      const level = target.getAttribute('data-level');
      const field = target.getAttribute('data-field');
      const parts = (target.getAttribute('data-path') || '').split('.').map(n => parseInt(n, 10));
      const kkKey = state.activeK1Sub;
      const tree = d.komponen1[kkKey];
      let node = null;
      if (level === 'sastra') node = tree[parts[0]];
      else if (level === 'program') node = tree[parts[0]]?.programs?.[parts[1]];
      else if (level === 'kegiatan') node = tree[parts[0]]?.programs?.[parts[1]]?.kegiatans?.[parts[2]];
      else if (level === 'ro') node = tree[parts[0]]?.programs?.[parts[1]]?.kegiatans?.[parts[2]]?.ros?.[parts[3]];
      else if (level === 'indikator') {
        if (kkKey === 'kk1_1') node = tree[parts[0]]?.indikators?.[parts[1]];
        else if (kkKey === 'kk2_1') node = tree[parts[0]]?.programs?.[parts[1]]?.indikators?.[parts[2]];
        else if (kkKey === 'kk2_2') node = tree[parts[0]]?.programs?.[parts[1]]?.kegiatans?.[parts[2]]?.indikators?.[parts[3]];
        else if (kkKey === 'kk2_3') node = tree[parts[0]]?.programs?.[parts[1]]?.kegiatans?.[parts[2]]?.ros?.[parts[3]]?.indikators?.[parts[4]];
      }
      if (node) {
        let val = target.value;
        if (field === 'target') {
          val = formatTargetId(val);
          target.value = val;
        }
        node[field] = val;
        syncK1Cascade(d);
        saveState();
      }
    } else if (action === 'k5-tree-edit') {
      const level = target.getAttribute('data-level') || 'indikator';
      const field = target.getAttribute('data-field');
      const parts = (target.getAttribute('data-path') || '').split('.').map(n => parseInt(n, 10));
      const k5Key = state.activeK5Sub || 'kk5_1a';
      const tree = d.komponen3[k5Key] || [];
      let node = null;
      if (level === 'sastra') node = tree[parts[0]];
      else if (level === 'program') node = tree[parts[0]]?.programs?.[parts[1]];
      else if (level === 'kegiatan') node = tree[parts[0]]?.programs?.[parts[1]]?.kegiatans?.[parts[2]];
      else if (level === 'indikator') {
        if (k5Key === 'kk5_1a') node = tree[parts[0]]?.indikators?.[parts[1]];
        else if (k5Key === 'kk5_1b') node = tree[parts[0]]?.programs?.[parts[1]]?.indikators?.[parts[2]];
        else if (k5Key === 'kk5_2') node = tree[parts[0]]?.programs?.[parts[1]]?.kegiatans?.[parts[2]]?.indikators?.[parts[3]];
      }
      if (node) {
        let val = target.value;
        if (field === 'target' || field === 'realisasi') {
          val = formatTargetId(val);
          target.value = val;
        }
        node[field] = val;
        saveState();
        if (field === 'target' || field === 'realisasi' || field === 'polaritas') {
          renderTab4();
          updateGlobalChips();
        }
      }
    } else if (action === 'edit-k2-field') {
      const suId = target.getAttribute('data-su-id');
      const field = target.getAttribute('data-field');
      d.komponen2[state.activeTujuan][suId][field] = target.value;
      saveState();
      if (field === 'gradePk') updateGlobalChips();
    } else if (action === 'edit-k3') {
      const field = target.getAttribute('data-field');
      d.komponen3[field] = target.value;
      saveState();
      renderTab4();
      updateGlobalChips();
    } else if (action === 'real-upload') {
      const input = target;
      const fileList = Array.from(input.files || []);
      if (!fileList.length) return;

      const targetType = input.getAttribute('data-target-type');
      const targetId = input.getAttribute('data-target-id');
      const kkCode = input.getAttribute('data-kk-code');
      const subCode = input.getAttribute('data-sub-code');
      const satObj = SATKER_LIST.find(s => s.id === state.activeSatkerId);
      const satkerCode = satObj ? satObj.code : state.activeSatkerId;
      const uploadEndpoint = backendCfg.uploadUrl || DEFAULT_GAS_UPLOAD_URL;

      const toBase64 = (file) => new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result.split(',')[1]);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      (async () => {
        for (const f of fileList) {
          const ext = (f.name.split('.').pop() || 'PDF').toUpperCase();
          const safeOrig = f.name.replace(/\s+/g, '_');
          const renamedName = `${satkerCode}_${kkCode}_${subCode}_${safeOrig}`;

          try {
            if (!state.session || !state.session.token) {
              throw new Error('Sesi berakhir. Silakan login kembali sebelum mengunggah.');
            }
            showToast(`Mengunggah ${renamedName} ke Google Drive Ortala...`);
            const base64Data = await toBase64(f);
            const res = await fetch(uploadEndpoint, {
              method: 'POST',
              headers: { 'Content-Type': 'text/plain;charset=utf-8' },
              body: JSON.stringify({
                action: 'uploadDrive',
                token: state.session.token,
                satkerId: state.activeSatkerId,
                satker: satkerCode,
                kk: kkCode,
                subunsur: subCode,
                fileName: renamedName,
                mimeType: f.type || 'application/octet-stream',
                base64Data
              })
            });

            const result = await res.json();
            if (result.status !== 'success') throw new Error(result.message || 'Upload ditolak server Drive.');

            const newFileObj = {
              id: result.fileId || ('gd-' + Math.random().toString(36).substring(2, 9)),
              originalName: f.name,
              renamedName: result.fileName || renamedName,
              ext,
              size: Math.max(1, Math.round(f.size / 1024)) + ' KB',
              folderPath: getDriveFolder(kkCode, subCode),
              uploadedAt: new Date().toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' }),
              uploadedBy: state.session?.fullName || state.role || 'PIC Unit',
              driveUrl: result.fileUrl || ''
            };

            if (targetType === 'k2') {
              d.komponen2[state.activeTujuan][targetId].files.push(newFileObj);
            } else if (targetType === 'k3') {
              d.komponen3[targetId].push(newFileObj);
            }

            saveState();
            showToast(`Tersimpan di Google Drive Ortala: ${newFileObj.renamedName}`);
          } catch (err) {
            showToast(`Gagal mengunggah ${f.name}: ${err.message}`, true);
          }
        }

        input.value = '';
        if (targetType === 'k2') renderTab3();
        else if (targetType === 'k3') renderTab4();
        updateGlobalChips();
      })();
    }
  });
}

// =====================================================================
// 16. INITIALIZE APP
// =====================================================================
loadState();
bindEvents();
const loginStatusEl = document.getElementById('login-backend-status');
if (loginStatusEl) {
  loginStatusEl.textContent = 'Terhubung ke Server SPIP Perpusnas RI';
}
if (state.session && state.session.username && state.session.token && state.session.mode === 'gas') {
  applySessionToApp(state.session);
  syncFromBackend(true);
} else {
  state.session = null;
  document.getElementById('login-screen').classList.remove('hidden');
}
