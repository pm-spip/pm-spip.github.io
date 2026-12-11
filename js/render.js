'use strict';

// =====================================================================
// 5. TOAST & MODAL GDRIVE HELPERS
// =====================================================================
function showToast(msg, isError) {
  const wrap = document.getElementById('toast-container');
  const el = document.createElement('div');
  el.className = 'toast' + (isError ? ' error' : '');
  el.textContent = msg;
  wrap.appendChild(el);
  setTimeout(() => {
    el.remove();
  }, 3000);
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeDriveUrl(url) {
  const s = String(url || '').trim();
  if (!s) return '';
  if (/^https:\/\/(drive|docs)\.google\.com\//i.test(s)) {
    return s;
  }
  return '';
}

function getDriveFolder(kkCode, subCode) {
  const sat = SATKER_LIST.find(s => s.id === state.activeSatkerId);
  const satName = sat ? `${sat.code} - ${sat.name.replace(/^\d+\.\s*/, '')}` : 'Unit Kerja';
  return `GDrive Ortala / SPIP 2026 / ${satName} / ${kkCode} / ${subCode}/`;
}

function buildUploaderHtml(targetType, targetId, kkCode, subCode, files, disabled) {
  const folderPath = getDriveFolder(kkCode, subCode);
  const list = files || [];

  const filesHtml = list.length > 0
    ? list.map((f, idx) => {
        const safeUrl = sanitizeDriveUrl(f.driveUrl);
        return `
        <div class="file-row">
          <div style="min-width: 0;">
            <div style="display: flex; align-items: center; gap: 6px;">
              <span class="tag tag-rose" style="font-size: 9px; padding: 1px 5px;">${escapeHtml(f.ext || 'PDF')}</span>
              <strong style="font-size: 11px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${escapeHtml(f.renamedName)}</strong>
              ${safeUrl ? `<span class="tag tag-emerald" style="font-size: 9px; padding: 1px 5px;">Live Drive</span>` : ''}
            </div>
            <div style="font-size: 10px; color: var(--text-light); margin-top: 2px;">${escapeHtml(f.size)} • Diunggah ${escapeHtml(f.uploadedAt)} (${escapeHtml(f.uploadedBy)})</div>
          </div>
          <div style="display: flex; gap: 6px; flex-shrink: 0;">
            ${safeUrl ? `<a href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-emerald" style="padding: 4px 8px; font-size: 11px; text-decoration: none;">Buka Drive ↗</a>` : ''}
            <button type="button" class="btn btn-outline" style="padding: 4px 8px; font-size: 11px;" data-action="preview-file" data-target-type="${targetType}" data-target-id="${targetId}" data-file-idx="${idx}">Detail</button>
            ${!disabled ? `<button type="button" class="btn btn-rose" style="padding: 4px 8px; font-size: 11px;" data-action="remove-file" data-target-type="${targetType}" data-target-id="${targetId}" data-file-idx="${idx}">✕</button>` : ''}
          </div>
        </div>
      `;
      }).join('')
    : `<div style="font-size: 11px; color: var(--text-light); font-style: italic; margin-top: 6px;">Belum ada dokumen bukti dukung yang diunggah ke folder Google Drive Ortala.</div>`;

  return `
    <div class="gdrive-box">
      <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 6px;">
        <div>
          <span class="tag tag-emerald">GDrive Ortala</span>
          <strong style="font-size: 12px; margin-left: 4px;">Direct Upload Bukti Dukung</strong>
        </div>
        <span style="font-size: 11px; color: var(--text-muted); font-weight: 600;">${list.length} File Terunggah</span>
      </div>
      <div class="gdrive-path">📁 ${escapeHtml(folderPath)}</div>
      ${!disabled ? `
        <div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center;">
          <label class="btn btn-sky" style="cursor: pointer; margin: 0;">
            <span>📤 Upload File ke Drive Ortala</span>
            <input type="file" multiple accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.zip" style="display: none;" data-action="real-upload" data-target-type="${targetType}" data-target-id="${targetId}" data-kk-code="${kkCode}" data-sub-code="${subCode}" />
          </label>
          <button type="button" class="btn btn-outline" data-action="sim-upload" data-target-type="${targetType}" data-target-id="${targetId}" data-kk-code="${kkCode}" data-sub-code="${subCode}">
            + Simulasi Upload
          </button>
        </div>
      ` : ''}
      ${filesHtml}
    </div>
  `;
}

// =====================================================================
// 6. RENDER HEADER, RBAC & GLOBAL INDICATORS
// =====================================================================
function renderHeaderAndRole() {
  const satkerSelect = document.getElementById('select-satker');
  const lockedDisplay = document.getElementById('locked-satker-display');
  satkerSelect.innerHTML = SATKER_LIST.map(s =>
    `<option value="${s.id}" ${s.id === state.activeSatkerId ? 'selected' : ''}>${s.name} [${s.code}]</option>`
  ).join('');

  const satObj = SATKER_LIST.find(s => s.id === state.activeSatkerId) || SATKER_LIST[0];
  if (state.role === 'pic_unit') {
    satkerSelect.classList.add('hidden');
    lockedDisplay.classList.remove('hidden');
    lockedDisplay.textContent = `🔒 ${satObj.name} [${satObj.code}]`;
  } else {
    satkerSelect.classList.remove('hidden');
    lockedDisplay.classList.add('hidden');
    satkerSelect.disabled = false;
  }

  const d = getCurrentData();
  document.getElementById('input-periode').value = d.periode || '';
  document.getElementById('input-periode').disabled = state.role !== 'admin_ortala';

  const statusBox = document.getElementById('satker-status-box');
  statusBox.textContent = d.status + (d.locked ? ' 🔒' : '');

  const sessionPill = document.getElementById('session-user-pill');
  if (sessionPill && state.session) {
    sessionPill.textContent = `${state.session.fullName || state.session.username}`;
  }

  const isGas = Boolean(backendCfg.dbUrl && state.session && state.session.mode === 'gas');
  updateSyncBadge(isGas ? '● Tersinkron Google Sheets' : '● Mode Lokal (localStorage)', isGas);

  const btnUsers = document.getElementById('btn-open-users');
  const btnSample = document.getElementById('btn-load-sample');
  const btnReset = document.getElementById('btn-reset-satker');
  if (btnUsers) btnUsers.classList.toggle('hidden', state.role !== 'admin_ortala');
  if (btnSample) btnSample.classList.toggle('hidden', state.role !== 'admin_ortala');
  if (btnReset) btnReset.classList.toggle('hidden', state.role !== 'admin_ortala');

  const hint = document.getElementById('rbac-hint');
  const badge = document.getElementById('header-role-badge');
  const banner = document.getElementById('context-banner');
  const bannerText = document.getElementById('context-banner-text');
  const bannerTag = document.getElementById('context-banner-tag');

  document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('hidden'));
  const btnExportMaster = document.getElementById('btn-export-master');
  if (btnExportMaster) {
    btnExportMaster.classList.toggle('hidden', state.role !== 'admin_ortala' && state.role !== 'reviewer_pk');
  }
  const btnExportTab5 = document.getElementById('btn-export-master-tab5');
  if (btnExportTab5) {
    btnExportTab5.classList.toggle('hidden', state.role !== 'admin_ortala' && state.role !== 'reviewer_pk');
  }

  banner.classList.add('hidden');

  if (state.role === 'admin_ortala') {
    hint.textContent = 'Akses Penuh: Konsolidasi 17 Unit Kerja, Kelola User, Reviu Eviden & Penguncian Nilai';
    badge.textContent = 'Peran: Admin Utama Tim PM (Ortala)';
  } else if (state.role === 'pic_unit') {
    const hideTab2 = state.activeSatkerId === 'u03' || state.activeSatkerId === 'u15';
    if (hideTab2) document.querySelector('[data-tab="tab2"]').classList.add('hidden');
    hint.textContent = `Terkunci pada ${satObj.name} (${satObj.kkScope})`;
    badge.textContent = `PIC Unit: ${satObj.code}`;
    banner.classList.remove('hidden');
    bannerText.innerHTML = `🏢 <strong>Mode PIC Unit Kerja (${escapeHtml(satObj.name)}):</strong> Kewenangan kertas kerja: <strong>${escapeHtml(satObj.kkScope)}</strong>. Klik <em>Kirim / Submit ke Tim Ortala</em> jika sudah selesai.`;
    bannerTag.textContent = 'Terkunci per Unit Kerja';
  } else if (state.role === 'asesor_aset') {
    hint.textContent = 'Akses Spesifik Asesor Aset (BMN): Hanya menampilkan KK 3.3 & KK 7';
    badge.textContent = 'Peran: Asesor Aset (BMN)';
    document.querySelector('[data-tab="tab2"]').classList.add('hidden');
    banner.classList.remove('hidden');
    bannerText.innerHTML = '🎯 <strong>Mode Asesor Aset (BMN):</strong> Kertas kerja dikunci khusus pada <strong>KK 3.3 (Pengamanan Aset Negara)</strong> dan <strong>KK 7 (Capaian Pengamanan BMN)</strong>.';
    bannerTag.textContent = 'Fokus KK 3.3 & KK 7';
  } else if (state.role === 'asesor_keuangan') {
    hint.textContent = 'Akses Spesifik Asesor Keuangan: Hanya menampilkan KK 3.2 & KK 6';
    badge.textContent = 'Peran: Asesor Keuangan';
    document.querySelector('[data-tab="tab2"]').classList.add('hidden');
    banner.classList.remove('hidden');
    bannerText.innerHTML = '🎯 <strong>Mode Asesor Keuangan:</strong> Kertas kerja dikunci khusus pada <strong>KK 3.2 (Keandalan Pelaporan Keuangan)</strong> dan <strong>KK 6 (Capaian Laporan Keuangan)</strong>.';
    bannerTag.textContent = 'Fokus KK 3.2 & KK 6';
  } else if (state.role === 'asesor_ketaatan') {
    hint.textContent = 'Akses Spesifik Asesor Ketaatan: Hanya menampilkan KK 3.4 & KK 9';
    badge.textContent = 'Peran: Asesor Ketaatan';
    document.querySelector('[data-tab="tab2"]').classList.add('hidden');
    banner.classList.remove('hidden');
    bannerText.innerHTML = '🎯 <strong>Mode Asesor Ketaatan:</strong> Kertas kerja dikunci khusus pada <strong>KK 3.4 (Ketaatan Peraturan)</strong> dan <strong>KK 9 (Tindak Lanjut Temuan)</strong>.';
    bannerTag.textContent = 'Fokus KK 3.4 & KK 9';
  } else if (state.role === 'reviewer_pk') {
    hint.textContent = 'Mode Penjaminan Kualitas (Inspektorat): Baca Eviden, Isi Grade PK & Catatan Reviu';
    badge.textContent = 'Peran: Reviewer PK (Inspektorat)';
    banner.classList.remove('hidden');
    bannerText.innerHTML = '🔍 <strong>Mode Reviewer PK (Inspektorat):</strong> Uraian asli unit kerja dikunci (read-only). Silakan periksa bukti dukung GDrive dan isi <strong>Grade PK</strong> serta <strong>Catatan Reviu Inspektorat</strong>.';
    bannerTag.textContent = 'Penjaminan Kualitas (APIP)';
  }

  // Render Tombol Alur Kerja (Workflow)
  const wfBox = document.getElementById('workflow-btn-group');
  if (state.role === 'pic_unit') {
    if (d.status === 'Terkirim ke Ortala' || d.status === 'Terverifikasi PK') {
      wfBox.innerHTML = `<div class="status-box" style="background: rgba(16,185,129,0.2); border-color: #10b981; color: #6ee7b7;">✓ Terkirim ke Tim Ortala</div>`;
    } else {
      wfBox.innerHTML = `<button type="button" class="btn btn-emerald" style="width: 100%;" data-action="wf-submit">Kirim / Submit ke Tim Ortala →</button>`;
    }
  } else if (state.role === 'admin_ortala') {
    wfBox.innerHTML = `
      <div style="display: flex; gap: 6px;">
        <button type="button" class="btn btn-rose" style="flex: 1;" data-action="wf-revisi">Kembalikan Revisi</button>
        <button type="button" class="btn btn-outline-light" style="flex: 1;" data-action="wf-lock">${d.locked ? '🔓 Buka Kunci' : '🔒 Kunci Nilai'}</button>
      </div>
    `;
  } else if (state.role === 'reviewer_pk') {
    wfBox.innerHTML = `
      <div style="display: flex; gap: 6px;">
        <button type="button" class="btn btn-rose" style="flex: 1;" data-action="wf-revisi">Revisi Unit</button>
        <button type="button" class="btn btn-emerald" style="flex: 1;" data-action="wf-approve-pk">✓ Setujui PK</button>
      </div>
    `;
  } else {
    wfBox.innerHTML = `<div class="status-box">Tersimpan Otomatis</div>`;
  }
}

function updateGlobalChips() {
  const sc = calcScores(state.activeSatkerId);
  document.getElementById('chip-final-score').textContent = sc.finalScore.toFixed(2);
  document.getElementById('chip-final-level').textContent = getLevelPredikat(sc.finalScore);
  document.getElementById('pill-k1').textContent = sc.k1Raw.toFixed(2);
  document.getElementById('pill-k2').textContent = sc.k2Raw.toFixed(2);
  document.getElementById('pill-k3').textContent = sc.k3Raw.toFixed(2);
  document.getElementById('pill-aoi').textContent = collectAoiList().length;
}

// =====================================================================
// 7. RENDER TAB 1: SIMPULAN & MONITORING 17 UNIT KERJA
// =====================================================================
function renderTab1() {
  const sc = calcScores(state.activeSatkerId);
  const pred = getLevelPredikat(sc.finalScore);

  document.getElementById('dash-final-score').textContent = sc.finalScore.toFixed(2);
  document.getElementById('dash-level-badge').textContent = pred;
  document.getElementById('dash-mri').textContent = sc.mri.toFixed(2);
  document.getElementById('dash-iepk').textContent = sc.iepk.toFixed(2);
  document.getElementById('dash-pk-score').textContent = sc.finalPkScore.toFixed(2);

  document.getElementById('dash-k1-raw').textContent = sc.k1Raw.toFixed(2);
  document.getElementById('dash-k1-weighted').textContent = sc.k1Weighted.toFixed(2);
  document.getElementById('dash-k2-raw').textContent = sc.k2Raw.toFixed(2);
  document.getElementById('dash-k2-weighted').textContent = sc.k2Weighted.toFixed(2);
  document.getElementById('dash-k3-raw').textContent = sc.k3Raw.toFixed(2);
  document.getElementById('dash-k3-weighted').textContent = sc.k3Weighted.toFixed(2);

  // Chart 5 Unsur
  const unsurMeta = [
    { id: '1', label: '1. Lingkungan Pengendalian (30%)', color: '#0284c7' },
    { id: '2', label: '2. Penilaian Risiko (20%)', color: '#4f46e5' },
    { id: '3', label: '3. Kegiatan Pengendalian (25%)', color: '#059669' },
    { id: '4', label: '4. Informasi & Komunikasi (10%)', color: '#0d9488' },
    { id: '5', label: '5. Pemantauan Pengendalian (15%)', color: '#d97706' }
  ];
  document.getElementById('chart-unsur').innerHTML = unsurMeta.map(u => {
    const val = sc.unsurAvg[u.id] || 0;
    const pct = Math.min(100, (val / 5) * 100);
    return `
      <div class="bar-row">
        <div class="bar-label">
          <span>${u.label}</span>
          <strong>${val.toFixed(2)} / 5.00</strong>
        </div>
        <div class="bar-track">
          <div class="bar-fill" style="width: ${pct}%; background-color: ${u.color};"></div>
        </div>
      </div>
    `;
  }).join('');

  // Chart 4 Tujuan
  const tujuanMeta = [
    { key: 'kk3_1', label: 'KK 3.1 — Efektivitas & Efisiensi Tujuan', color: '#0284c7' },
    { key: 'kk3_2', label: 'KK 3.2 — Keandalan Pelaporan Keuangan', color: '#4f46e5' },
    { key: 'kk3_3', label: 'KK 3.3 — Pengamanan Aset Negara (BMN)', color: '#d97706' },
    { key: 'kk3_4', label: 'KK 3.4 — Ketaatan Peraturan Perundangan', color: '#059669' }
  ];
  document.getElementById('chart-tujuan').innerHTML = tujuanMeta.map(t => {
    const val = sc.tujuanScores[t.key] || 0;
    const pct = Math.min(100, (val / 5) * 100);
    return `
      <div class="bar-row">
        <div class="bar-label">
          <span>${t.label}</span>
          <strong>${val.toFixed(2)} / 5.00</strong>
        </div>
        <div class="bar-track">
          <div class="bar-fill" style="width: ${pct}%; background-color: ${t.color};"></div>
        </div>
      </div>
    `;
  }).join('');

  // Tabel KKLEAD_SPIP
  document.getElementById('tbody-kklead').innerHTML = `
    <tr style="background-color: var(--sky-50); font-weight: 700;">
      <td>KOMPONEN I: PENETAPAN TUJUAN</td>
      <td class="text-center">KKLEAD I</td>
      <td class="text-right">${sc.k1Raw.toFixed(2)}</td>
      <td class="text-right">100%</td>
      <td class="text-right">${sc.k1Raw.toFixed(2)}</td>
      <td class="text-right">40%</td>
      <td class="text-right" style="color: var(--sky-700);">${sc.k1Weighted.toFixed(2)}</td>
    </tr>
    <tr>
      <td style="padding-left: 26px;">A. Kualitas Sasaran Strategis (Renstra)</td>
      <td class="text-center">KK 1.1</td>
      <td class="text-right">${sc.s11.toFixed(2)}</td>
      <td class="text-right">50%</td>
      <td class="text-right">${(sc.s11 * 0.5).toFixed(2)}</td>
      <td class="text-right">-</td>
      <td class="text-right">-</td>
    </tr>
    <tr>
      <td style="padding-left: 26px;">B. Kualitas Strategi Pencapaian Sasaran (Program, Kegiatan, RO)</td>
      <td class="text-center">KK 2.1–2.3</td>
      <td class="text-right">${sc.sPartB.toFixed(2)}</td>
      <td class="text-right">50%</td>
      <td class="text-right">${(sc.sPartB * 0.5).toFixed(2)}</td>
      <td class="text-right">-</td>
      <td class="text-right">-</td>
    </tr>
    <tr style="background-color: var(--indigo-50); font-weight: 700;">
      <td>KOMPONEN II: STRUKTUR DAN PROSES</td>
      <td class="text-center">KKLEAD II</td>
      <td class="text-right">${sc.k2Raw.toFixed(2)}</td>
      <td class="text-right">100%</td>
      <td class="text-right">${sc.k2Raw.toFixed(2)}</td>
      <td class="text-right">30%</td>
      <td class="text-right" style="color: var(--indigo-700);">${sc.k2Weighted.toFixed(2)}</td>
    </tr>
    ${unsurMeta.map(u => {
      const avg = sc.unsurAvg[u.id] || 0;
      const w = sc.uWeights[u.id];
      return `
        <tr>
          <td style="padding-left: 26px;">${u.label}</td>
          <td class="text-center">KK 3.1–3.4</td>
          <td class="text-right">${avg.toFixed(2)}</td>
          <td class="text-right">${Math.round(w * 100)}%</td>
          <td class="text-right">${(avg * w).toFixed(2)}</td>
          <td class="text-right">-</td>
          <td class="text-right">-</td>
        </tr>
      `;
    }).join('')}
    <tr style="background-color: var(--emerald-50); font-weight: 700;">
      <td>KOMPONEN III: PENCAPAIAN TUJUAN SPIP</td>
      <td class="text-center">KKLEAD III</td>
      <td class="text-right">${sc.k3Raw.toFixed(2)}</td>
      <td class="text-right">100%</td>
      <td class="text-right">${sc.k3Raw.toFixed(2)}</td>
      <td class="text-right">30%</td>
      <td class="text-right" style="color: var(--emerald-700);">${sc.k3Weighted.toFixed(2)}</td>
    </tr>
    <tr>
      <td style="padding-left: 26px;">1. Efektivitas & Efisiensi (Capaian Outcome & Output)</td>
      <td class="text-center">KK 5.1–5.2</td>
      <td class="text-right">${sc.kk5Score.toFixed(2)}</td>
      <td class="text-right">30%</td>
      <td class="text-right">${(sc.kk5Score * 0.30).toFixed(2)}</td>
      <td class="text-right">-</td>
      <td class="text-right">-</td>
    </tr>
    <tr>
      <td style="padding-left: 26px;">2. Keandalan Pelaporan Keuangan (Opini BPK)</td>
      <td class="text-center">KK 6</td>
      <td class="text-right">${sc.kk6Score.toFixed(2)}</td>
      <td class="text-right">25%</td>
      <td class="text-right">${(sc.kk6Score * 0.25).toFixed(2)}</td>
      <td class="text-right">-</td>
      <td class="text-right">-</td>
    </tr>
    <tr>
      <td style="padding-left: 26px;">3. Pengamanan atas Aset Negara (BMN)</td>
      <td class="text-center">KK 7</td>
      <td class="text-right">${sc.kk7Score.toFixed(2)}</td>
      <td class="text-right">25%</td>
      <td class="text-right">${(sc.kk7Score * 0.25).toFixed(2)}</td>
      <td class="text-right">-</td>
      <td class="text-right">-</td>
    </tr>
    <tr>
      <td style="padding-left: 26px;">4. Ketaatan Peraturan Perundang-undangan</td>
      <td class="text-center">KK 8 & 9</td>
      <td class="text-right">${sc.kk89Score.toFixed(2)}</td>
      <td class="text-right">20%</td>
      <td class="text-right">${(sc.kk89Score * 0.20).toFixed(2)}</td>
      <td class="text-right">-</td>
      <td class="text-right">-</td>
    </tr>
    <tr style="background-color: var(--navy-900); color: #ffffff; font-weight: 800;">
      <td colspan="5">NILAI AKHIR MATURITAS PENYELENGGARAAN SPIP (${pred})</td>
      <td class="text-right">100%</td>
      <td class="text-right" style="color: #6ee7b7; font-size: 14px;">${sc.finalScore.toFixed(2)}</td>
    </tr>
  `;

  // Render Tabel Monitoring 17 Satker (khusus tampil di mode Admin Ortala & Reviewer PK)
  const monCard = document.getElementById('card-monitoring-17');
  if (state.role === 'pic_unit' || state.role.startsWith('asesor_')) {
    monCard.classList.add('hidden');
  } else {
    monCard.classList.remove('hidden');
    let submittedCnt = 0;
    const rowsHtml = SATKER_LIST.map((sat, idx) => {
      const sd = getSatkerData(sat.id);
      const ssc = calcScores(sat.id);
      if (sd.status === 'Terkirim ke Ortala' || sd.status === 'Terverifikasi PK') submittedCnt++;

      let stTag = 'tag-slate';
      if (sd.status === 'Terkirim ke Ortala') stTag = 'tag-amber';
      if (sd.status === 'Perlu Revisi') stTag = 'tag-rose';
      if (sd.status === 'Terverifikasi PK') stTag = 'tag-emerald';

      return `
        <tr style="${sat.id === state.activeSatkerId ? 'background-color: var(--sky-50);' : ''}">
          <td><strong>${idx + 1}</strong></td>
          <td>
            <strong>${escapeHtml(sat.name.replace(/^\d+\.\s*/, ''))}</strong>
            <div style="font-size: 10px; color: var(--text-light);">Folder: GDrive Ortala / SPIP 2026 / ${sat.code}</div>
          </td>
          <td class="text-center"><span class="tag ${stTag}">${escapeHtml(sd.status)}</span></td>
          <td class="text-center">${ssc.filledCount} / 100</td>
          <td class="text-center"><span class="tag tag-emerald">📁 ${ssc.fileCount} File</span></td>
          <td class="text-right"><strong>${ssc.finalScore.toFixed(2)}</strong></td>
          <td class="text-right"><strong style="color: var(--indigo-700);">${ssc.finalPkScore.toFixed(2)}</strong></td>
          <td class="text-right">
            <button type="button" class="btn btn-dark" style="padding: 5px 10px; font-size: 11px;" data-action="open-satker" data-satker-id="${sat.id}">Buka & Reviu</button>
          </td>
        </tr>
      `;
    }).join('');

    document.getElementById('tbody-monitoring-17').innerHTML = rowsHtml;
    document.getElementById('monitoring-summary-badge').textContent = `${submittedCnt} / 17 Unit Terkirim`;
  }
}

// =====================================================================
// 8. RENDER TAB 2: PENETAPAN TUJUAN (KK 1.1 - 2.3)
// =====================================================================
const K1_SUB_INFO = {
  kk1_1: { title: 'KK 1.1 — Penilaian Kualitas Sasaran Strategis (Sastra / Renstra)', desc: 'Evaluasi ketepatan sasaran strategis, indikator kinerja utama, target, dan satuan (3 kriteria Ya/Tidak).' },
  kk2_1: { title: 'KK 2.1 — Penilaian Kualitas Sasaran Program (Saspro / Eselon I)', desc: 'Evaluasi keselarasan Sasaran Program terhadap Sasaran Strategis.' },
  kk2_2: { title: 'KK 2.2 — Penilaian Kualitas Sasaran Kegiatan (Saskeg / Eselon II)', desc: 'Evaluasi keselarasan Sasaran Kegiatan unit kerja terhadap Sasaran Program.' },
  kk2_3: { title: 'KK 2.3 — Penilaian Kualitas Rincian Output (SasRO / Sub-Kegiatan)', desc: 'Evaluasi ketepatan Rincian Output (RO) dan indikator keluaran kegiatan.' }
};

function renderK1IndikatorRowHtml(kkKey, ind, pathStr, editable) {
  const critDefs = getK1CritDefs(kkKey);
  const yesCnt = critDefs.filter(c => ind[c.field] === 'Ya').length;
  const rowScore = 1 + (yesCnt / critDefs.length) * 4;
  const hasNo = critDefs.some(c => ind[c.field] === 'Tidak');

  return `
    <div class="k1-ind-row">
      <div class="k1-ind-top">
        <input type="text" class="form-control" style="padding: 6px 8px;" ${!editable ? 'disabled' : ''} value="${escapeHtml(ind.indikator)}" data-action="k1-tree-edit" data-level="indikator" data-path="${pathStr}" data-field="indikator" placeholder="Uraian Indikator Kinerja..." />
        <input type="text" inputmode="decimal" class="form-control" style="padding: 6px 8px;" ${!editable ? 'disabled' : ''} value="${escapeHtml(ind.target)}" data-action="k1-tree-edit" data-level="indikator" data-path="${pathStr}" data-field="target" placeholder="Target (mis. 1.200,5)" />
        <input type="text" class="form-control" style="padding: 6px 8px;" ${!editable ? 'disabled' : ''} value="${escapeHtml(ind.satuan || '')}" data-action="k1-tree-edit" data-level="indikator" data-path="${pathStr}" data-field="satuan" placeholder="Satuan" />
        <div style="display: flex; align-items: center; gap: 6px; justify-content: flex-end;">
          <span class="tag tag-sky" style="font-size: 10px;">${rowScore.toFixed(1)}</span>
          ${editable ? `<button type="button" class="btn btn-rose" style="padding: 3px 7px; font-size: 10px;" data-action="k1-tree-del" data-level="indikator" data-path="${pathStr}" title="Hapus indikator">✕</button>` : ''}
        </div>
      </div>
      <div class="yt-strip">
        ${critDefs.map((c) => `
          <span class="yt-chip">
            <span style="color: var(--text-muted); font-weight: 600;">${escapeHtml(c.label)}</span>
            <span class="yt-info" tabindex="0" aria-label="Penjelasan kriteria">i</span>
            <span class="yt-tooltip"><strong>${escapeHtml(c.label)}</strong><br/>${escapeHtml(c.tip || '')}</span>
            <button type="button" class="yt-chip-btn ${ind[c.field] === 'Ya' ? 'is-y' : ''}" ${!editable ? 'disabled' : ''} data-action="k1-tree-yt" data-path="${pathStr}" data-field="${c.field}" data-val="Ya">Y</button>
            <button type="button" class="yt-chip-btn ${ind[c.field] === 'Tidak' ? 'is-t' : ''}" ${!editable ? 'disabled' : ''} data-action="k1-tree-yt" data-path="${pathStr}" data-field="${c.field}" data-val="Tidak">T</button>
          </span>
        `).join('')}
      </div>
      ${hasNo ? `
        <div class="aoi-box" style="margin-top: 8px; padding: 10px;">
          <div style="font-size: 11px; font-weight: 700; color: var(--amber-700); margin-bottom: 6px;">⚠️ AoI & Akar Penyebab (Kriteria bernilai "T")</div>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 8px;">
            <select class="form-control" style="padding: 5px 8px;" ${!editable ? 'disabled' : ''} data-action="k1-tree-edit" data-level="indikator" data-path="${pathStr}" data-field="klusterAoi">
              <option value="">-- Kluster AoI --</option>
              ${KLUSTER_AOI.map(k => `<option value="${escapeHtml(k)}" ${ind.klusterAoi === k ? 'selected' : ''}>${escapeHtml(k)}</option>`).join('')}
            </select>
            <input type="text" class="form-control" style="padding: 5px 8px;" ${!editable ? 'disabled' : ''} value="${escapeHtml(ind.uraianAoi)}" data-action="k1-tree-edit" data-level="indikator" data-path="${pathStr}" data-field="uraianAoi" placeholder="Uraian AoI..." />
            <select class="form-control" style="padding: 5px 8px;" ${!editable ? 'disabled' : ''} data-action="k1-tree-edit" data-level="indikator" data-path="${pathStr}" data-field="klusterPenyebab">
              <option value="">-- Kluster Penyebab --</option>
              ${KLUSTER_PENYEBAB.map(k => `<option value="${escapeHtml(k)}" ${ind.klusterPenyebab === k ? 'selected' : ''}>${escapeHtml(k)}</option>`).join('')}
            </select>
            <input type="text" class="form-control" style="padding: 5px 8px;" ${!editable ? 'disabled' : ''} value="${escapeHtml(ind.uraianPenyebab)}" data-action="k1-tree-edit" data-level="indikator" data-path="${pathStr}" data-field="uraianPenyebab" placeholder="Uraian Penyebab..." />
          </div>
        </div>
      ` : ''}
    </div>
  `;
}

function renderK1HierarchyTree(kkKey, tree, editable) {
  return tree.map((s, si) => {
    const flatInGroup = flattenK1Indicators([s], kkKey);
    const groupScore = calcK1Sheet([s], kkKey);
    const isCollapsed = Boolean(s.collapsed);

    if (kkKey === 'kk1_1') {
      const indsHtml = (s.indikators || []).map((ind, ii) => renderK1IndikatorRowHtml('kk1_1', ind, `${si}.${ii}`, editable)).join('');
      return `
        <div class="k1-tree-group">
          <div class="k1-tree-head">
            <button type="button" class="btn btn-outline" style="padding: 3px 8px; font-size: 11px;" data-action="k1-tree-toggle" data-path="${si}">${isCollapsed ? '▸' : '▾'}</button>
            <span class="tag tag-slate">Sastra #${si + 1}</span>
            <input type="text" class="form-control" style="flex: 1; padding: 6px 10px;" ${!editable ? 'disabled' : ''} value="${escapeHtml(s.sasaranStrategis)}" data-action="k1-tree-edit" data-level="sastra" data-path="${si}" data-field="sasaranStrategis" placeholder="Uraian Sasaran Strategis K/L..." />
            <span class="tag tag-sky">${flatInGroup.length} Indikator • ${groupScore.toFixed(2)}</span>
            ${editable ? `<button type="button" class="btn btn-rose" style="padding: 4px 8px; font-size: 11px;" data-action="k1-tree-del" data-level="sastra" data-path="${si}">Hapus</button>` : ''}
          </div>
          ${!isCollapsed ? `
            <div class="k1-tree-body">
              <div class="k1-ind-list">${indsHtml}</div>
              ${editable ? `<div><button type="button" class="k1-mini-btn" data-action="k1-tree-add" data-level="indikator" data-path="${si}">+ Tambah Indikator Kinerja Sasaran</button></div>` : ''}
            </div>
          ` : ''}
        </div>
      `;
    }

    const programsHtml = (s.programs || []).map((p, pi) => {
      const pPath = `${si}.${pi}`;
      let innerHtml = '';

      if (kkKey === 'kk2_1') {
        innerHtml = `
          <div class="k1-ind-list">
            ${(p.indikators || []).map((ind, ii) => renderK1IndikatorRowHtml(kkKey, ind, `${pPath}.${ii}`, editable)).join('')}
          </div>
          ${editable ? `<div style="margin-top: 6px;"><button type="button" class="k1-mini-btn" data-action="k1-tree-add" data-level="indikator" data-path="${pPath}">+ Tambah Indikator Saspro</button></div>` : ''}
        `;
      } else {
        const kegsHtml = (p.kegiatans || []).map((k, ki) => {
          const kPath = `${pPath}.${ki}`;
          let kInner = '';
          if (kkKey === 'kk2_2') {
            kInner = `
              <div class="k1-ind-list">
                ${(k.indikators || []).map((ind, ii) => renderK1IndikatorRowHtml(kkKey, ind, `${kPath}.${ii}`, editable)).join('')}
              </div>
              ${editable ? `<div style="margin-top: 6px;"><button type="button" class="k1-mini-btn" data-action="k1-tree-add" data-level="indikator" data-path="${kPath}">+ Tambah Indikator Kegiatan</button></div>` : ''}
            `;
          } else {
            const rosHtml = (k.ros || []).map((ro, ri) => {
              const rPath = `${kPath}.${ri}`;
              return `
                <div class="k1-branch lvl-ro">
                  <div class="k1-branch-bar">
                    <span class="tag tag-emerald">RO ${ri + 1}</span>
                    <input type="text" class="form-control" style="flex: 1; min-width: 200px; padding: 6px 8px;" ${!editable ? 'disabled' : ''} value="${escapeHtml(ro.rincianOutput)}" data-action="k1-tree-edit" data-level="ro" data-path="${rPath}" data-field="rincianOutput" placeholder="Uraian Rincian Output (RO)..." />
                    ${editable ? `<button type="button" class="btn btn-rose" style="padding: 4px 8px; font-size: 10px;" data-action="k1-tree-del" data-level="ro" data-path="${rPath}">Hapus RO</button>` : ''}
                  </div>
                  <div class="k1-ind-list">
                    ${(ro.indikators || []).map((ind, ii) => renderK1IndikatorRowHtml(kkKey, ind, `${rPath}.${ii}`, editable)).join('')}
                  </div>
                  ${editable ? `<div style="margin-top: 6px;"><button type="button" class="k1-mini-btn" data-action="k1-tree-add" data-level="indikator" data-path="${rPath}">+ Tambah Indikator RO</button></div>` : ''}
                </div>
              `;
            }).join('');
            kInner = rosHtml + (editable ? `<div style="margin-top: 6px;"><button type="button" class="k1-mini-btn" data-action="k1-tree-add" data-level="ro" data-path="${kPath}">+ Tambah Rincian Output (RO)</button></div>` : '');
          }

          return `
            <div class="k1-branch lvl-keg">
              <div class="k1-branch-bar">
                <span class="tag tag-indigo">Kegiatan ${ki + 1}</span>
                ${kkKey === 'kk2_2' ? `
                  <input type="text" class="form-control" style="width: 200px; padding: 6px 8px;" ${!editable ? 'disabled' : ''} value="${escapeHtml(k.unitKerja)}" data-action="k1-tree-edit" data-level="kegiatan" data-path="${kPath}" data-field="unitKerja" placeholder="Unit Kerja" />
                  <input type="text" class="form-control" style="flex: 1; min-width: 160px; padding: 6px 8px;" ${!editable ? 'disabled' : ''} value="${escapeHtml(k.namaKegiatan)}" data-action="k1-tree-edit" data-level="kegiatan" data-path="${kPath}" data-field="namaKegiatan" placeholder="Nama Kegiatan" />
                  <input type="text" class="form-control" style="flex: 1.2; min-width: 180px; padding: 6px 8px;" ${!editable ? 'disabled' : ''} value="${escapeHtml(k.sasaranKegiatan)}" data-action="k1-tree-edit" data-level="kegiatan" data-path="${kPath}" data-field="sasaranKegiatan" placeholder="Uraian Sasaran Kegiatan" />
                  ${editable ? `<button type="button" class="btn btn-rose" style="padding: 4px 8px; font-size: 10px;" data-action="k1-tree-del" data-level="kegiatan" data-path="${kPath}">✕</button>` : ''}
                ` : `
                  <div style="flex: 1; font-size: 12px;">
                    <strong>${escapeHtml(k.sasaranKegiatan || k.namaKegiatan || '(Belum diisi di KK 2.2)')}</strong>
                    <span style="color: var(--text-muted); margin-left: 6px;">${k.unitKerja ? `• ${escapeHtml(k.unitKerja)}` : ''}</span>
                  </div>
                  <span class="tag tag-slate" style="font-size: 10px;">🔗 Dari KK 2.2</span>
                `}
              </div>
              ${kInner}
            </div>
          `;
        }).join('');
        const emptyKegNote = (p.kegiatans || []).length === 0 && kkKey === 'kk2_3'
          ? `<div style="font-size: 11px; color: var(--text-light); font-style: italic; padding: 4px 0;">Belum ada Sasaran Kegiatan di KK 2.2 untuk Saspro ini.</div>`
          : '';
        innerHtml = kegsHtml + emptyKegNote + (editable && kkKey === 'kk2_2' ? `<div style="margin-top: 6px;"><button type="button" class="k1-mini-btn" data-action="k1-tree-add" data-level="kegiatan" data-path="${pPath}">+ Tambah Sasaran Kegiatan</button></div>` : '');
      }

      return `
        <div class="k1-branch">
          <div class="k1-branch-bar">
            <span class="tag tag-sky">Saspro ${pi + 1}</span>
            ${kkKey === 'kk2_1' ? `
              <input type="text" class="form-control" style="width: 220px; padding: 6px 8px;" ${!editable ? 'disabled' : ''} value="${escapeHtml(p.namaProgram)}" data-action="k1-tree-edit" data-level="program" data-path="${pPath}" data-field="namaProgram" placeholder="Nama Program" />
              <input type="text" class="form-control" style="flex: 1; min-width: 220px; padding: 6px 8px;" ${!editable ? 'disabled' : ''} value="${escapeHtml(p.sasaranProgram)}" data-action="k1-tree-edit" data-level="program" data-path="${pPath}" data-field="sasaranProgram" placeholder="Uraian Sasaran Program..." />
              ${editable ? `<button type="button" class="btn btn-rose" style="padding: 4px 8px; font-size: 10px;" data-action="k1-tree-del" data-level="program" data-path="${pPath}">✕</button>` : ''}
            ` : `
              <div style="flex: 1; font-size: 12px;">
                <strong>${escapeHtml(p.sasaranProgram || p.namaProgram || '(Belum diisi di KK 2.1)')}</strong>
                ${p.namaProgram && p.sasaranProgram ? `<span style="color: var(--text-muted); margin-left: 6px;">(${escapeHtml(p.namaProgram)})</span>` : ''}
              </div>
              <span class="tag tag-slate" style="font-size: 10px;">🔗 Dari KK 2.1</span>
            `}
          </div>
          ${innerHtml}
        </div>
      `;
    }).join('');

    const emptyProgNote = (s.programs || []).length === 0 && kkKey !== 'kk2_1'
      ? `<div style="font-size: 11px; color: var(--text-light); font-style: italic; padding: 4px 0;">Belum ada Sasaran Program di KK 2.1 untuk Sasaran Strategis ini.</div>`
      : '';

    return `
      <div class="k1-tree-group">
        <div class="k1-tree-head">
          <button type="button" class="btn btn-outline" style="padding: 3px 8px; font-size: 11px;" data-action="k1-tree-toggle" data-path="${si}">${isCollapsed ? '▸' : '▾'}</button>
          <span class="tag tag-slate">Sastra #${si + 1}</span>
          <div style="flex: 1; font-size: 13px; font-weight: 700; color: var(--text-main);">${escapeHtml(s.sasaranStrategis)}</div>
          <span class="tag tag-slate" style="font-size: 10px;">🔗 Dari KK 1.1</span>
          <span class="tag tag-sky">${flatInGroup.length} Indikator • ${groupScore.toFixed(2)}</span>
        </div>
        ${!isCollapsed ? `
          <div class="k1-tree-body">
            ${programsHtml}
            ${emptyProgNote}
            ${editable && kkKey === 'kk2_1' ? `<div><button type="button" class="k1-mini-btn" data-action="k1-tree-add" data-level="program" data-path="${si}">+ Tambah Sasaran Program</button></div>` : ''}
          </div>
        ` : ''}
      </div>
    `;
  }).join('');
}

function renderTab2() {
  const d = getCurrentData();
  syncK1Cascade(d);
  formatAllK1Targets(d);

  const sc = calcScores(state.activeSatkerId);
  document.getElementById('k1-val-a').textContent = sc.s11.toFixed(2);
  document.getElementById('k1-val-b').textContent = sc.sPartB.toFixed(2);
  document.getElementById('k1-val-total').textContent = sc.k1Raw.toFixed(2);

  const activeSub = state.activeK1Sub;
  document.querySelectorAll('[data-k1sub]').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-k1sub') === activeSub);
  });

  document.getElementById('k1-sub-title').textContent = K1_SUB_INFO[activeSub].title;
  document.getElementById('k1-sub-desc').textContent = K1_SUB_INFO[activeSub].desc;

  const editable = isEditable();
  const addBtn = document.getElementById('btn-add-k1-row');
  addBtn.classList.toggle('hidden', !editable || activeSub !== 'kk1_1');
  addBtn.textContent = '+ Tambah Sasaran Strategis';

  const rows = d.komponen1[activeSub] || [];
  const container = document.getElementById('k1-rows-list');

  if (rows.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 32px; border: 2px dashed var(--border-strong); border-radius: 12px; color: var(--text-muted);">
        <strong>Belum ada isian pada ${activeSub.toUpperCase().replace('_', '.')}.</strong>
        <div style="font-size: 12px; margin-top: 4px;">${activeSub === 'kk1_1' ? 'Klik tombol "+ Tambah Sasaran Strategis" untuk menambahkan Sasaran Strategis beserta indikatornya.' : 'Tambahkan Sasaran Strategis di KK 1.1 terlebih dahulu agar otomatis tersinkron ke sini.'}</div>
      </div>
    `;
    return;
  }

  container.innerHTML = renderK1HierarchyTree(activeSub, rows, editable);
  return;

  container.innerHTML = rows.map((r, idx) => {
    const isKk11 = activeSub === 'kk1_1';
    const critItems = isKk11
      ? [
          { field: 'sasaranTepat', label: '1. Sasaran Strategis Tepat' },
          { field: 'indikatorTepat', label: '2. Indikator Kinerja Tepat dan Baik' },
          { field: 'targetBaik', label: '3. Target Kinerja Baik' }
        ]
      : [
          { field: 'keterkaitan', label: '1. Keterkaitan Sasaran (Cascading)' },
          { field: 'sasaranTepat', label: '2. Sasaran Tepat (Berorientasi Hasil)' },
          { field: 'indikatorTepat', label: '3. Indikator Kinerja Tepat & SMART' },
          { field: 'targetBaik', label: '4. Target Kinerja Baik & Menantang' }
        ];

    const yesCnt = critItems.filter(c => r[c.field] === 'Ya').length;
    const rowScore = 1 + (yesCnt / critItems.length) * 4;
    const hasNo = critItems.some(c => r[c.field] === 'Tidak');

    return `
      <div style="border: 1px solid var(--border-strong); border-radius: 12px; padding: 16px; background: var(--bg-subtle); margin-bottom: 14px;">
        <div style="display: flex; justify-content: space-between; align-items: center; padding-bottom: 10px; margin-bottom: 12px; border-bottom: 1px solid var(--border);">
          <div>
            <span class="tag tag-slate">#${idx + 1}</span>
            <strong style="margin-left: 6px; font-size: 12px;">Skor Baris: <span style="color: var(--sky-700);">${rowScore.toFixed(2)} / 5.00</span></strong>
          </div>
          ${editable ? `<button type="button" class="btn btn-rose" style="padding: 4px 10px; font-size: 11px;" data-action="del-k1-row" data-idx="${idx}">Hapus</button>` : ''}
        </div>

        ${isKk11 ? `
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 10px; margin-bottom: 12px;">
            <div>
              <label class="form-label">Uraian Sasaran Strategis</label>
              <textarea rows="2" class="form-control" ${!editable ? 'disabled' : ''} data-action="edit-k1-text" data-idx="${idx}" data-field="sasaran">${escapeHtml(r.sasaran)}</textarea>
            </div>
            <div>
              <label class="form-label">Uraian Indikator Kinerja Sasaran</label>
              <textarea rows="2" class="form-control" ${!editable ? 'disabled' : ''} data-action="edit-k1-text" data-idx="${idx}" data-field="indikator">${escapeHtml(r.indikator)}</textarea>
            </div>
            <div>
              <label class="form-label">Target</label>
              <input type="text" class="form-control" ${!editable ? 'disabled' : ''} value="${escapeHtml(r.target)}" data-action="edit-k1-text" data-idx="${idx}" data-field="target" placeholder="Contoh: 72.5" />
            </div>
            <div>
              <label class="form-label">Satuan</label>
              <input type="text" class="form-control" ${!editable ? 'disabled' : ''} value="${escapeHtml(r.satuan || '')}" data-action="edit-k1-text" data-idx="${idx}" data-field="satuan" placeholder="Contoh: Nilai / Indeks / Persen" />
            </div>
          </div>
        ` : `
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 10px; margin-bottom: 12px;">
            <div>
              <label class="form-label">Rumusan Sasaran</label>
              <textarea rows="2" class="form-control" ${!editable ? 'disabled' : ''} data-action="edit-k1-text" data-idx="${idx}" data-field="sasaran">${escapeHtml(r.sasaran)}</textarea>
            </div>
            <div>
              <label class="form-label">Indikator Kinerja (IKU / IKK / RO)</label>
              <textarea rows="2" class="form-control" ${!editable ? 'disabled' : ''} data-action="edit-k1-text" data-idx="${idx}" data-field="indikator">${escapeHtml(r.indikator)}</textarea>
            </div>
            <div>
              <label class="form-label">Target & Satuan Kinerja</label>
              <textarea rows="2" class="form-control" ${!editable ? 'disabled' : ''} data-action="edit-k1-text" data-idx="${idx}" data-field="target">${escapeHtml(r.target)}</textarea>
            </div>
          </div>
        `}

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 10px;">
          ${critItems.map(c => `
            <div style="background: #ffffff; border: 1px solid var(--border); border-radius: 10px; padding: 10px;">
              <div style="font-size: 11px; font-weight: 700; margin-bottom: 8px;">${c.label}</div>
              <div style="display: flex; gap: 6px;">
                <button type="button" ${!editable ? 'disabled' : ''} data-action="set-k1-yt" data-idx="${idx}" data-field="${c.field}" data-val="Ya" class="btn ${r[c.field] === 'Ya' ? 'btn-emerald' : 'btn-outline'}" style="flex: 1; padding: 5px;">Ya (Y)</button>
                <button type="button" ${!editable ? 'disabled' : ''} data-action="set-k1-yt" data-idx="${idx}" data-field="${c.field}" data-val="Tidak" class="btn ${r[c.field] === 'Tidak' ? 'btn-rose' : 'btn-outline'}" style="flex: 1; padding: 5px;">Tidak (T)</button>
              </div>
            </div>
          `).join('')}
        </div>

        ${hasNo ? `
          <div class="aoi-box">
            <strong style="color: var(--amber-700); font-size: 12px;">⚠️ Area of Improvement (AoI) Wajib Diisi (Terdapat Penilaian "Tidak")</strong>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 10px; margin-top: 10px;">
              <div>
                <label class="form-label">Kluster AoI</label>
                <select class="form-control" ${!editable ? 'disabled' : ''} data-action="edit-k1-text" data-idx="${idx}" data-field="klusterAoi">
                  <option value="">-- Pilih Kluster AoI --</option>
                  ${KLUSTER_AOI.map(k => `<option value="${escapeHtml(k)}" ${r.klusterAoi === k ? 'selected' : ''}>${escapeHtml(k)}</option>`).join('')}
                </select>
              </div>
              <div>
                <label class="form-label">Kluster Penyebab</label>
                <select class="form-control" ${!editable ? 'disabled' : ''} data-action="edit-k1-text" data-idx="${idx}" data-field="klusterPenyebab">
                  <option value="">-- Pilih Kluster Penyebab --</option>
                  ${KLUSTER_PENYEBAB.map(k => `<option value="${escapeHtml(k)}" ${r.klusterPenyebab === k ? 'selected' : ''}>${escapeHtml(k)}</option>`).join('')}
                </select>
              </div>
              <div>
                <label class="form-label">Uraian AoI</label>
                <input type="text" class="form-control" ${!editable ? 'disabled' : ''} value="${escapeHtml(r.uraianAoi)}" data-action="edit-k1-text" data-idx="${idx}" data-field="uraianAoi" placeholder="Jelaskan area perbaikan..." />
              </div>
              <div>
                <label class="form-label">Uraian Penyebab</label>
                <input type="text" class="form-control" ${!editable ? 'disabled' : ''} value="${escapeHtml(r.uraianPenyebab)}" data-action="edit-k1-text" data-idx="${idx}" data-field="uraianPenyebab" placeholder="Jelaskan akar penyebab..." />
              </div>
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }).join('');
}

// =====================================================================
// 9. RENDER TAB 3: STRUKTUR & PROSES (KK 3.1 - 3.4 & 25 SUB-UNSUR)
// =====================================================================
function renderTab3() {
  const allowedTujuan = getAllowedTujuanForRole();
  if (allowedTujuan && state.activeTujuan !== allowedTujuan) {
    state.activeTujuan = allowedTujuan;
  }

  const sc = calcScores(state.activeSatkerId);
  document.getElementById('k2-val-total').textContent = sc.k2Raw.toFixed(2);

  ['kk3_1', 'kk3_2', 'kk3_3', 'kk3_4'].forEach(tk => {
    const scoreEl = document.getElementById(`tujuan-score-${tk}`);
    if (scoreEl) scoreEl.textContent = (sc.tujuanScores[tk] || 0).toFixed(2);
  });

  document.querySelectorAll('[data-tujuan]').forEach(card => {
    const tk = card.getAttribute('data-tujuan');
    const isLockedByRole = allowedTujuan && tk !== allowedTujuan;
    card.classList.toggle('active', tk === state.activeTujuan);
    card.disabled = Boolean(isLockedByRole);
    card.style.opacity = isLockedByRole ? '0.45' : '1';
  });

  const copyBtn = document.getElementById('btn-copy-31');
  if (state.activeTujuan !== 'kk3_1' && !allowedTujuan && isEditable()) {
    copyBtn.classList.remove('hidden');
  } else {
    copyBtn.classList.add('hidden');
  }

  // Render Daftar 25 Sub-Unsur
  const d = getCurrentData();
  const tEntries = d.komponen2[state.activeTujuan] || {};
  const filled = SUBUNSUR_LIST.filter(su => tEntries[su.id]?.grade).length;
  document.getElementById('k2-list-title').textContent = `Daftar Sub-Unsur (${state.activeTujuan.toUpperCase().replace('_', '.')})`;
  document.getElementById('k2-list-counter').textContent = `${filled} / 25 Terisi`;

  const search = (document.getElementById('k2-search-input').value || '').toLowerCase();
  const uFilter = document.getElementById('k2-unsur-filter').value;

  const filtered = SUBUNSUR_LIST.filter(su => {
    const okUnsur = uFilter === 'ALL' || su.unsur === uFilter;
    const okSearch = !search ||
      su.id.toLowerCase().includes(search) ||
      su.title.toLowerCase().includes(search) ||
      su.parameter.toLowerCase().includes(search);
    return okUnsur && okSearch;
  });

  const gradeTagMap = {
    A: 'tag-emerald',
    B: 'tag-sky',
    C: 'tag-amber',
    D: 'tag-amber',
    E: 'tag-rose'
  };

  document.getElementById('k2-subunsur-container').innerHTML = filtered.map(su => {
    const entry = tEntries[su.id] || {};
    const active = su.id === state.activeSubunsurId;
    const validGrade = GRADE_SCORE[entry.grade] ? entry.grade : '';
    const gBadge = validGrade
      ? `<span class="tag ${gradeTagMap[validGrade] || 'tag-slate'}">Grade ${escapeHtml(validGrade)}</span>`
      : `<span class="tag tag-slate">Belum</span>`;

    return `
      <button type="button" class="subunsur-item ${active ? 'active' : ''}" data-action="select-subunsur" data-su-id="${su.id}">
        <div>
          <div style="font-size: 11px; color: var(--text-muted); font-weight: 700;">${su.id} • ${su.unsurName}</div>
          <div style="font-size: 12px; font-weight: 700; color: var(--text-main); margin-top: 2px;">${escapeHtml(su.title)}</div>
          <div style="margin-top: 4px; display: flex; gap: 4px; flex-wrap: wrap;">
            ${su.tags.map(t => `<span class="tag tag-slate" style="font-size: 9px; padding: 1px 5px;">${t}</span>`).join('')}
            <span class="tag tag-sky" style="font-size: 9px; padding: 1px 5px;">Uji: ${su.metode}</span>
          </div>
        </div>
        <div style="flex-shrink: 0;">${gBadge}</div>
      </button>
    `;
  }).join('');

  // Render Detail Sub-Unsur Terpilih
  const su = SUBUNSUR_LIST.find(s => s.id === state.activeSubunsurId) || SUBUNSUR_LIST[0];
  const entry = tEntries[su.id];
  const editable = isEditable();
  const canReviewPk = state.role === 'reviewer_pk' || state.role === 'admin_ortala';
  const needsAoi = entry.grade === 'D' || entry.grade === 'E';
  const kkCode = state.activeTujuan.toUpperCase().replace('_', '.');

  document.getElementById('k2-detail-box').innerHTML = `
    <div style="padding-bottom: 12px; margin-bottom: 14px; border-bottom: 1px solid var(--border);">
      <div style="display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px; align-items: center;">
        <div>
          <span class="tag tag-indigo">${kkCode} • Sub-Unsur ${su.id}</span>
          <span style="font-size: 12px; color: var(--text-muted); margin-left: 6px; font-weight: 600;">${su.unsurName}</span>
        </div>
        <span class="tag tag-sky">Metode Uji: ${su.metode}</span>
      </div>
      <h3 style="font-size: 16px; font-weight: 800; margin-top: 8px;">${escapeHtml(su.title)}</h3>
      <div style="background: var(--bg-subtle); border: 1px solid var(--border); padding: 10px 12px; border-radius: 8px; font-size: 12px; margin-top: 8px;">
        <strong>Parameter Pengujian:</strong> ${escapeHtml(su.parameter)}
      </div>
    </div>

    <!-- 1. Pilih Grade A-E -->
    <div style="margin-bottom: 14px;">
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <label class="form-label">1. Tingkat Pemenuhan / Grade PM Unit Kerja (A = 5 s.d. E = 1)</label>
        ${!editable ? '<span class="tag tag-slate">🔒 Mode Baca</span>' : ''}
      </div>
      <div class="grade-grid">
        ${['A', 'B', 'C', 'D', 'E'].map(g => `
          <button type="button" ${!editable ? 'disabled' : ''} data-action="set-k2-grade" data-su-id="${su.id}" data-grade="${g}" class="grade-btn ${entry.grade === g ? 'selected-' + g : ''}">
            <div style="font-weight: 800; font-size: 13px;">Grade ${g}</div>
            <div style="font-size: 10px; opacity: 0.85;">Skor ${GRADE_SCORE[g]}</div>
          </button>
        `).join('')}
      </div>
      <div style="padding: 10px 12px; border-radius: 8px; background: ${GRADE_SCORE[entry.grade] ? 'var(--indigo-50)' : 'var(--bg-subtle)'}; border: 1px solid ${GRADE_SCORE[entry.grade] ? 'var(--indigo-100)' : 'var(--border)'}; font-size: 12px;">
        ${GRADE_SCORE[entry.grade]
          ? `<strong>Kriteria Grade ${escapeHtml(entry.grade)} (Skor ${GRADE_SCORE[entry.grade]}):</strong> ${escapeHtml(su.kriteria[entry.grade])}`
          : `<span style="color: var(--text-muted); font-style: italic;">Pilih salah satu Grade (A–E) di atas untuk melihat kriteria pemenuhan dan menghitung skor otomatis.</span>`
        }
      </div>
    </div>

    <!-- 2. Uraian Hasil Pengujian -->
    <div style="margin-bottom: 14px;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
        <label class="form-label" style="margin-bottom: 0;">2. Uraian Hasil Pengujian (Format Standar BPKP)</label>
        ${editable ? `<button type="button" class="btn btn-outline" style="padding: 4px 10px; font-size: 11px;" data-action="insert-template" data-su-id="${su.id}">+ Sisip Template "Bahwa... Telah..."</button>` : ''}
      </div>
      <textarea rows="3" class="form-control" ${!editable ? 'disabled' : ''} data-action="edit-k2-field" data-su-id="${su.id}" data-field="uraian" placeholder="Contoh: Bahwa unit kerja telah menetapkan kebijakan dan melaksanakan pengendalian sesuai kriteria...">${escapeHtml(entry.uraian)}</textarea>
    </div>

    <!-- 3. Direct Upload Eviden ke Google Drive Ortala -->
    <div style="margin-bottom: 14px;">
      <label class="form-label">3. Bukti Dukung (Otomatis Tersimpan ke Folder Google Drive Ortala)</label>
      ${buildUploaderHtml('k2', su.id, kkCode, `Sub-Unsur ${su.id}`, entry.files, !editable)}
    </div>

    <!-- 4. Area of Improvement (AoI) -->
    <div class="${needsAoi ? 'aoi-box' : ''}" style="${!needsAoi ? 'background: var(--bg-subtle); border: 1px solid var(--border); border-radius: 10px; padding: 12px; margin-bottom: 14px;' : 'margin-bottom: 14px;'}">
      <strong style="font-size: 12px; color: ${needsAoi ? 'var(--amber-700)' : 'var(--text-main)'};">
        4. Area of Improvement (AoI) & Akar Penyebab ${needsAoi ? '(Wajib diisi karena Grade D/E)' : '(Opsional untuk Grade A/B/C)'}
      </strong>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 10px; margin-top: 10px;">
        <div>
          <label class="form-label">Kluster AoI</label>
          <select class="form-control" ${!editable ? 'disabled' : ''} data-action="edit-k2-field" data-su-id="${su.id}" data-field="klusterAoi">
            <option value="">-- Pilih Kluster AoI --</option>
            ${KLUSTER_AOI.map(k => `<option value="${escapeHtml(k)}" ${entry.klusterAoi === k ? 'selected' : ''}>${escapeHtml(k)}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="form-label">Kluster Penyebab</label>
          <select class="form-control" ${!editable ? 'disabled' : ''} data-action="edit-k2-field" data-su-id="${su.id}" data-field="klusterPenyebab">
            <option value="">-- Pilih Kluster Penyebab --</option>
            ${KLUSTER_PENYEBAB.map(k => `<option value="${escapeHtml(k)}" ${entry.klusterPenyebab === k ? 'selected' : ''}>${escapeHtml(k)}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="form-label">Uraian AoI</label>
          <input type="text" class="form-control" ${!editable ? 'disabled' : ''} value="${escapeHtml(entry.uraianAoi)}" data-action="edit-k2-field" data-su-id="${su.id}" data-field="uraianAoi" placeholder="Area perbaikan..." />
        </div>
        <div>
          <label class="form-label">Uraian Penyebab</label>
          <input type="text" class="form-control" ${!editable ? 'disabled' : ''} value="${escapeHtml(entry.uraianPenyebab)}" data-action="edit-k2-field" data-su-id="${su.id}" data-field="uraianPenyebab" placeholder="Akar penyebab..." />
        </div>
      </div>
    </div>

    <!-- 5. Penjaminan Kualitas (PK) Inspektorat & Catatan Reviu -->
    <div style="background: var(--indigo-50); border: 1px solid var(--indigo-100); border-radius: 10px; padding: 12px;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
        <strong style="font-size: 12px; color: var(--indigo-700);">5. Penjaminan Kualitas (PK) Inspektorat & Catatan Reviu Ortala</strong>
        <span class="tag tag-indigo">Panel APIP / Ortala</span>
      </div>
      <div style="display: grid; grid-template-columns: 180px 1fr; gap: 10px;">
        <div>
          <label class="form-label">Grade Hasil PK</label>
          <select class="form-control" ${!canReviewPk ? 'disabled' : ''} data-action="edit-k2-field" data-su-id="${su.id}" data-field="gradePk">
            <option value="">Sesuai PM (${escapeHtml(GRADE_SCORE[entry.grade] ? entry.grade : '-')})</option>
            <option value="A" ${entry.gradePk === 'A' ? 'selected' : ''}>Grade A (5)</option>
            <option value="B" ${entry.gradePk === 'B' ? 'selected' : ''}>Grade B (4)</option>
            <option value="C" ${entry.gradePk === 'C' ? 'selected' : ''}>Grade C (3)</option>
            <option value="D" ${entry.gradePk === 'D' ? 'selected' : ''}>Grade D (2)</option>
            <option value="E" ${entry.gradePk === 'E' ? 'selected' : ''}>Grade E (1)</option>
          </select>
        </div>
        <div>
          <label class="form-label">Catatan Reviu Ortala / Inspektorat</label>
          <input type="text" class="form-control" ${!canReviewPk ? 'disabled' : ''} value="${escapeHtml(entry.catatanReviu)}" data-action="edit-k2-field" data-su-id="${su.id}" data-field="catatanReviu" placeholder="Catatan hasil pemeriksaan bukti dukung..." />
        </div>
      </div>
    </div>
  `;
}

// =====================================================================
// 10. RENDER TAB 4: PENCAPAIAN TUJUAN (KK 5 - 9)
// =====================================================================
const K5_SUB_INFO = {
  kk5_1a: {
    title: 'KK 5.1 A — Capaian Outcome Sasaran Strategis K/L',
    desc: 'Tambahkan Sasaran Strategis & Indikator secara mandiri, atau klik tombol Sinkron dari KK 1.1 jika indikatornya sama.',
    syncLabel: '🔄 Sinkron dari KK 1.1',
    emptyHint: 'Klik "+ Tambah Sasaran Strategis" untuk mengisi mandiri, atau klik "🔄 Sinkron dari KK 1.1" untuk menarik data dari Penetapan Tujuan.'
  },
  kk5_1b: {
    title: 'KK 5.1 B — Capaian Outcome Sasaran Program (Satker)',
    desc: 'Tambahkan Sasaran Program & Indikator secara mandiri, atau klik tombol Sinkron dari KK 2.1 jika indikatornya sama.',
    syncLabel: '🔄 Sinkron dari KK 2.1',
    emptyHint: 'Klik "+ Tambah Sasaran Strategis" untuk mengisi mandiri, atau klik "🔄 Sinkron dari KK 2.1" untuk menarik data dari Penetapan Tujuan.'
  },
  kk5_2: {
    title: 'KK 5.2 — Capaian Output Sasaran Kegiatan',
    desc: 'Tambahkan Sasaran Kegiatan & Indikator secara mandiri, atau klik tombol Sinkron dari KK 2.2 jika indikatornya sama.',
    syncLabel: '🔄 Sinkron dari KK 2.2',
    emptyHint: 'Klik "+ Tambah Sasaran Strategis" untuk mengisi mandiri, atau klik "🔄 Sinkron dari KK 2.2" untuk menarik data dari Penetapan Tujuan.'
  }
};

function renderK5IndikatorRowHtml(k5Key, ind, pathStr, editable) {
  const critDefs = getK5CritDefs(k5Key);
  const res = calcK5Indikator(ind, k5Key);
  const hasPct = res.finalPct !== null;
  const pctStr = hasPct ? `${res.finalPct.toFixed(1).replace('.', ',')}%` : '—';
  let pctTagCls = 'tag-slate';
  if (hasPct) {
    if (res.simpulan === 'Tidak' || res.finalPct < 50) pctTagCls = 'tag-rose';
    else if (res.finalPct >= 90) pctTagCls = 'tag-emerald';
    else if (res.finalPct >= 70) pctTagCls = 'tag-sky';
    else pctTagCls = 'tag-amber';
  }

  return `
    <div class="k1-ind-row">
      <div class="k5-ind-top">
        <div class="k5-field-wrap">
          <label>Indikator Kinerja</label>
          <input type="text" class="form-control" style="padding: 5px 8px;" ${!editable ? 'disabled' : ''} value="${escapeHtml(ind.indikator || '')}" data-action="k5-tree-edit" data-level="indikator" data-path="${pathStr}" data-field="indikator" placeholder="Uraian Indikator Kinerja..." />
        </div>
        <div class="k5-field-wrap">
          <label>Satuan</label>
          <input type="text" class="form-control" style="padding: 5px 8px;" ${!editable ? 'disabled' : ''} value="${escapeHtml(ind.satuan || '')}" data-action="k5-tree-edit" data-level="indikator" data-path="${pathStr}" data-field="satuan" placeholder="Satuan" />
        </div>
        <div class="k5-field-wrap">
          <label>Target</label>
          <input type="text" inputmode="decimal" class="form-control" style="padding: 5px 8px;" ${!editable ? 'disabled' : ''} value="${escapeHtml(ind.target || '')}" data-action="k5-tree-edit" data-level="indikator" data-path="${pathStr}" data-field="target" placeholder="mis. 1.200,5" />
        </div>
        <div class="k5-field-wrap">
          <label>Realisasi</label>
          <input type="text" inputmode="decimal" class="form-control" style="padding: 5px 8px;" ${!editable ? 'disabled' : ''} value="${escapeHtml(ind.realisasi || '')}" data-action="k5-tree-edit" data-level="indikator" data-path="${pathStr}" data-field="realisasi" placeholder="mis. 1.150" />
        </div>
        <div class="k5-field-wrap">
          <label>Polaritas</label>
          <select class="form-control" style="padding: 5px 6px;" ${!editable ? 'disabled' : ''} data-action="k5-tree-edit" data-level="indikator" data-path="${pathStr}" data-field="polaritas">
            <option value="0" ${String(ind.polaritas) !== '1' ? 'selected' : ''}>Positif (↑)</option>
            <option value="1" ${String(ind.polaritas) === '1' ? 'selected' : ''}>Negatif (↓)</option>
          </select>
        </div>
        <div style="display: flex; align-items: center; gap: 6px; justify-content: flex-end; padding-bottom: 3px; white-space: nowrap;">
          <span class="tag ${pctTagCls}" style="font-size: 11px;">Capaian: ${pctStr}</span>
          <span class="tag ${res.simpulan === 'Ya' ? 'tag-emerald' : 'tag-rose'}" style="font-size: 11px;">Simpulan: ${res.simpulan}</span>
          ${editable ? `<button type="button" class="btn btn-rose" style="padding: 3px 7px; font-size: 10px;" data-action="k5-tree-del" data-level="indikator" data-path="${pathStr}" title="Hapus indikator">✕</button>` : ''}
        </div>
      </div>
      <div class="yt-strip">
        ${critDefs.map(c => `
          <span class="yt-chip">
            <span style="color: var(--text-muted); font-weight: 600;">${escapeHtml(c.label)}</span>
            <span class="yt-info" tabindex="0" aria-label="Penjelasan kriteria">i</span>
            <span class="yt-tooltip"><strong>${escapeHtml(c.label)}</strong><br/>${escapeHtml(c.tip || '')}</span>
            <button type="button" class="yt-chip-btn ${ind[c.field] === 'Ya' ? 'is-y' : ''}" ${!editable ? 'disabled' : ''} data-action="k5-tree-yt" data-path="${pathStr}" data-field="${c.field}" data-val="Ya">Y</button>
            <button type="button" class="yt-chip-btn ${ind[c.field] === 'Tidak' ? 'is-t' : ''}" ${!editable ? 'disabled' : ''} data-action="k5-tree-yt" data-path="${pathStr}" data-field="${c.field}" data-val="Tidak">T</button>
          </span>
        `).join('')}
      </div>
    </div>
  `;
}

function renderK5HierarchyTree(k5Key, tree, editable) {
  const info = K5_SUB_INFO[k5Key];
  if (!Array.isArray(tree) || tree.length === 0) {
    return `
      <div style="text-align: center; padding: 24px; border: 2px dashed var(--border-strong); border-radius: 10px; color: var(--text-muted); margin-bottom: 12px;">
        <strong>Belum ada data indikator pada ${escapeHtml(info.title)}.</strong>
        <div style="font-size: 12px; margin-top: 4px;">${escapeHtml(info.emptyHint)}</div>
      </div>
    `;
  }

  return tree.map((s, si) => {
    const isCollapsed = Boolean(s.collapsed);
    let bodyHtml = '';
    let indCount = 0;

    if (k5Key === 'kk5_1a') {
      const inds = s.indikators || [];
      indCount = inds.length;
      bodyHtml = `
        <div class="k1-ind-list">${inds.map((ind, ii) => renderK5IndikatorRowHtml('kk5_1a', ind, `${si}.${ii}`, editable)).join('')}</div>
        ${editable ? `<div><button type="button" class="k1-mini-btn" data-action="k5-tree-add" data-level="indikator" data-path="${si}">+ Tambah Indikator Outcome K/L</button></div>` : ''}
      `;
    } else if (k5Key === 'kk5_1b') {
      const progs = s.programs || [];
      bodyHtml = progs.map((p, pi) => {
        const pPath = `${si}.${pi}`;
        const inds = p.indikators || [];
        indCount += inds.length;
        return `
          <div class="k1-branch">
            <div class="k1-branch-bar">
              <span class="tag tag-sky">Saspro ${pi + 1}</span>
              <input type="text" class="form-control" style="width: 210px; padding: 5px 8px;" ${!editable ? 'disabled' : ''} value="${escapeHtml(p.namaProgram || '')}" data-action="k5-tree-edit" data-level="program" data-path="${pPath}" data-field="namaProgram" placeholder="Nama Program" />
              <input type="text" class="form-control" style="flex: 1; min-width: 200px; padding: 5px 8px;" ${!editable ? 'disabled' : ''} value="${escapeHtml(p.sasaranProgram || '')}" data-action="k5-tree-edit" data-level="program" data-path="${pPath}" data-field="sasaranProgram" placeholder="Uraian Sasaran Program..." />
              ${editable ? `<button type="button" class="btn btn-rose" style="padding: 4px 8px; font-size: 10px;" data-action="k5-tree-del" data-level="program" data-path="${pPath}">✕</button>` : ''}
            </div>
            <div class="k1-ind-list">
              ${inds.map((ind, ii) => renderK5IndikatorRowHtml('kk5_1b', ind, `${pPath}.${ii}`, editable)).join('')}
            </div>
            ${editable ? `<div style="margin-top: 6px;"><button type="button" class="k1-mini-btn" data-action="k5-tree-add" data-level="indikator" data-path="${pPath}">+ Tambah Indikator Saspro</button></div>` : ''}
          </div>
        `;
      }).join('') + (editable ? `<div><button type="button" class="k1-mini-btn" data-action="k5-tree-add" data-level="program" data-path="${si}">+ Tambah Sasaran Program</button></div>` : '');
    } else {
      const progs = s.programs || [];
      bodyHtml = progs.map((p, pi) => {
        const pPath = `${si}.${pi}`;
        const kegs = p.kegiatans || [];
        const kegsHtml = kegs.map((k, ki) => {
          const kPath = `${pPath}.${ki}`;
          const inds = k.indikators || [];
          indCount += inds.length;
          return `
            <div class="k1-branch lvl-keg">
              <div class="k1-branch-bar">
                <span class="tag tag-indigo">Kegiatan ${ki + 1}</span>
                <input type="text" class="form-control" style="width: 185px; padding: 5px 8px;" ${!editable ? 'disabled' : ''} value="${escapeHtml(k.unitKerja || '')}" data-action="k5-tree-edit" data-level="kegiatan" data-path="${kPath}" data-field="unitKerja" placeholder="Unit Kerja" />
                <input type="text" class="form-control" style="flex: 1; min-width: 150px; padding: 5px 8px;" ${!editable ? 'disabled' : ''} value="${escapeHtml(k.namaKegiatan || '')}" data-action="k5-tree-edit" data-level="kegiatan" data-path="${kPath}" data-field="namaKegiatan" placeholder="Nama Kegiatan" />
                <input type="text" class="form-control" style="flex: 1.2; min-width: 170px; padding: 5px 8px;" ${!editable ? 'disabled' : ''} value="${escapeHtml(k.sasaranKegiatan || '')}" data-action="k5-tree-edit" data-level="kegiatan" data-path="${kPath}" data-field="sasaranKegiatan" placeholder="Uraian Sasaran Kegiatan" />
                ${editable ? `<button type="button" class="btn btn-rose" style="padding: 4px 8px; font-size: 10px;" data-action="k5-tree-del" data-level="kegiatan" data-path="${kPath}">✕</button>` : ''}
              </div>
              <div class="k1-ind-list">
                ${inds.map((ind, ii) => renderK5IndikatorRowHtml('kk5_2', ind, `${kPath}.${ii}`, editable)).join('')}
              </div>
              ${editable ? `<div style="margin-top: 6px;"><button type="button" class="k1-mini-btn" data-action="k5-tree-add" data-level="indikator" data-path="${kPath}">+ Tambah Indikator Kegiatan</button></div>` : ''}
            </div>
          `;
        }).join('');

        return `
          <div class="k1-branch">
            <div class="k1-branch-bar">
              <span class="tag tag-sky">Saspro ${pi + 1}</span>
              <input type="text" class="form-control" style="flex: 1; min-width: 220px; padding: 5px 8px;" ${!editable ? 'disabled' : ''} value="${escapeHtml(p.sasaranProgram || '')}" data-action="k5-tree-edit" data-level="program" data-path="${pPath}" data-field="sasaranProgram" placeholder="Uraian Sasaran Program..." />
              ${editable ? `<button type="button" class="btn btn-rose" style="padding: 4px 8px; font-size: 10px;" data-action="k5-tree-del" data-level="program" data-path="${pPath}">✕</button>` : ''}
            </div>
            ${kegsHtml}
            ${editable ? `<div style="margin-top: 6px;"><button type="button" class="k1-mini-btn" data-action="k5-tree-add" data-level="kegiatan" data-path="${pPath}">+ Tambah Sasaran Kegiatan</button></div>` : ''}
          </div>
        `;
      }).join('') + (editable ? `<div><button type="button" class="k1-mini-btn" data-action="k5-tree-add" data-level="program" data-path="${si}">+ Tambah Sasaran Program</button></div>` : '');
    }

    return `
      <div class="k1-tree-group">
        <div class="k1-tree-head">
          <button type="button" class="btn btn-outline" style="padding: 3px 8px; font-size: 11px;" data-action="k5-tree-toggle" data-path="${si}">${isCollapsed ? '▸' : '▾'}</button>
          <span class="tag tag-slate">Sastra #${si + 1}</span>
          <input type="text" class="form-control" style="flex: 1; padding: 6px 10px;" ${!editable ? 'disabled' : ''} value="${escapeHtml(s.sasaranStrategis || '')}" data-action="k5-tree-edit" data-level="sastra" data-path="${si}" data-field="sasaranStrategis" placeholder="Uraian Sasaran Strategis..." />
          <span class="tag tag-sky">${indCount} Indikator</span>
          ${editable ? `<button type="button" class="btn btn-rose" style="padding: 4px 8px; font-size: 11px;" data-action="k5-tree-del" data-level="sastra" data-path="${si}">Hapus</button>` : ''}
        </div>
        ${!isCollapsed ? `<div class="k1-tree-body">${bodyHtml}</div>` : ''}
      </div>
    `;
  }).join('');
}

function renderTab4() {
  const d = getCurrentData();
  formatAllK1Targets(d);

  const sc = calcScores(state.activeSatkerId);
  const c3 = d.komponen3;
  const can5 = isK3CardEditable('kk5');
  const can6 = isK3CardEditable('kk6');
  const can7 = isK3CardEditable('kk7');
  const can89 = isK3CardEditable('kk89');
  document.getElementById('k3-val-total').textContent = sc.k3Raw.toFixed(2);

  const activeK5 = state.activeK5Sub || 'kk5_1a';
  const k5Info = K5_SUB_INFO[activeK5] || K5_SUB_INFO.kk5_1a;
  const fmtSubPill = (sheetRes) => sheetRes && sheetRes.avgPct !== null
    ? `${sheetRes.avgPct.toFixed(1).replace('.', ',')}% • ${sheetRes.grade}`
    : 'Belum diisi';

  const highlightRole = state.role;
  const dimStyle = (canEditCard, targetRole) => {
    if (highlightRole.startsWith('asesor_') || highlightRole === 'pic_unit') {
      return canEditCard ? 'border: 2px solid var(--indigo-600);' : 'opacity: 0.52;';
    }
    return '';
  };

  document.getElementById('k3-cards-grid').innerHTML = `
    <!-- KK 5.1 & 5.2 (Full-width Independent Hierarchy + Optional Sync) -->
    <div class="k5-full-card" style="border: 1px solid var(--border-strong); border-radius: 12px; padding: 16px; ${dimStyle(can5, 'asesor_kinerja')}">
      <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px; margin-bottom: 12px;">
        <div>
          <span class="tag tag-sky">KK 5.1 & KK 5.2 • Bobot 30%</span>
          <h3 style="font-size: 14px; font-weight: 800; margin-top: 4px;">1. Efektivitas & Efisiensi (Capaian Outcome & Output)</h3>
        </div>
        <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
          <span class="tag tag-slate" style="font-size: 11px;">Outcome (20%): <strong>${sc.outcomeScore.toFixed(2)}</strong></span>
          <span class="tag tag-slate" style="font-size: 11px;">Output (10%): <strong>${sc.outputScore.toFixed(2)}</strong></span>
          <span class="tag tag-sky" style="font-size: 13px;">Skor KK 5: ${sc.kk5Score.toFixed(2)}</span>
        </div>
      </div>

      <div class="subtab-bar" style="margin-bottom: 12px;">
        <button type="button" class="subtab-btn ${activeK5 === 'kk5_1a' ? 'active' : ''}" data-k5sub="kk5_1a">
          KK 5.1 A — Outcome K/L <span class="tag tag-slate" style="margin-left: 6px; font-size: 10px;">${fmtSubPill(sc.k5_1a)}</span>
        </button>
        <button type="button" class="subtab-btn ${activeK5 === 'kk5_1b' ? 'active' : ''}" data-k5sub="kk5_1b">
          KK 5.1 B — Outcome Program <span class="tag tag-slate" style="margin-left: 6px; font-size: 10px;">${fmtSubPill(sc.k5_1b)}</span>
        </button>
        <button type="button" class="subtab-btn ${activeK5 === 'kk5_2' ? 'active' : ''}" data-k5sub="kk5_2">
          KK 5.2 — Output Kegiatan <span class="tag tag-slate" style="margin-left: 6px; font-size: 10px;">${fmtSubPill(sc.k5_2)}</span>
        </button>
      </div>

      <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px; margin-bottom: 12px;">
        <div style="font-size: 12px; color: var(--text-muted); flex: 1; min-width: 240px;">
          <strong style="color: var(--text-main);">${escapeHtml(k5Info.title)}</strong> — ${escapeHtml(k5Info.desc)}
        </div>
        ${can5 ? `
          <div style="display: flex; gap: 8px; flex-wrap: wrap;">
            <button type="button" class="btn btn-outline" style="padding: 6px 12px; font-size: 11px;" data-action="k5-sync-from-k1">${escapeHtml(k5Info.syncLabel)}</button>
            <button type="button" class="btn btn-primary" style="padding: 6px 12px; font-size: 11px;" data-action="k5-tree-add" data-level="sastra" data-path="">+ Tambah Sasaran Strategis</button>
          </div>
        ` : ''}
      </div>

      ${renderK5HierarchyTree(activeK5, c3[activeK5] || [], can5)}

      ${buildUploaderHtml('k3', 'kk5Files', 'KK5', 'LKjIP_Kinerja', c3.kk5Files, !can5)}
      <div style="margin-top: 10px;">
        <label class="form-label">Uraian Hasil & AoI Capaian Kinerja</label>
        <textarea rows="2" class="form-control" ${!can5 ? 'disabled' : ''} data-action="edit-k3" data-field="kk5Notes">${escapeHtml(c3.kk5Notes)}</textarea>
      </div>
    </div>

    <!-- KK 6 Keuangan -->
    <div style="border: 1px solid var(--border-strong); border-radius: 12px; padding: 16px; ${dimStyle(can6, 'asesor_keuangan')}">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
        <div>
          <span class="tag tag-indigo">KK 6 • Bobot 25%</span>
          <h3 style="font-size: 14px; font-weight: 800; margin-top: 4px;">2. Keandalan Pelaporan Keuangan</h3>
        </div>
        <span class="tag tag-slate" style="font-size: 13px;">${sc.kk6Score.toFixed(2)}</span>
      </div>
      <div style="margin-bottom: 10px;">
        <label class="form-label">Opini BPK atas Laporan Keuangan Perpusnas RI</label>
        <select class="form-control" ${!can6 ? 'disabled' : ''} data-action="edit-k3" data-field="opiniBpk">
          <option value="5" ${c3.opiniBpk === '5' ? 'selected' : ''}>Wajar Tanpa Pengecualian (WTP) — Tanpa Temuan Material (Skor 5)</option>
          <option value="4" ${c3.opiniBpk === '4' ? 'selected' : ''}>Wajar Tanpa Pengecualian (WTP) — Dengan Catatan Minor (Skor 4)</option>
          <option value="3" ${c3.opiniBpk === '3' ? 'selected' : ''}>Wajar Dengan Pengecualian (WDP) (Skor 3)</option>
          <option value="2" ${c3.opiniBpk === '2' ? 'selected' : ''}>Tidak Menyatakan Pendapat / Disclaimer (Skor 2)</option>
          <option value="1" ${c3.opiniBpk === '1' ? 'selected' : ''}>Tidak Wajar (Skor 1)</option>
        </select>
      </div>
      ${buildUploaderHtml('k3', 'kk6Files', 'KK6', 'Laporan_Keuangan', c3.kk6Files, !can6)}
      <div style="margin-top: 10px;">
        <label class="form-label">Uraian Pengujian & AoI Keuangan</label>
        <textarea rows="2" class="form-control" ${!can6 ? 'disabled' : ''} data-action="edit-k3" data-field="kk6Notes">${escapeHtml(c3.kk6Notes)}</textarea>
      </div>
    </div>

    <!-- KK 7 Aset BMN -->
    <div style="border: 1px solid var(--border-strong); border-radius: 12px; padding: 16px; ${dimStyle(can7, 'asesor_aset')}">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
        <div>
          <span class="tag tag-amber">KK 7 • Bobot 25%</span>
          <h3 style="font-size: 14px; font-weight: 800; margin-top: 4px;">3. Pengamanan atas Aset Negara (BMN)</h3>
        </div>
        <span class="tag tag-slate" style="font-size: 13px;">${sc.kk7Score.toFixed(2)}</span>
      </div>
      <div style="margin-bottom: 10px;">
        <label class="form-label">Kondisi Pengamanan Administrasi, Fisik, dan Hukum BMN</label>
        <select class="form-control" ${!can7 ? 'disabled' : ''} data-action="edit-k3" data-field="asetKondisi">
          <option value="5" ${c3.asetKondisi === '5' ? 'selected' : ''}>Sangat Baik: 100% BMN terinventarisasi, ber-PSP, nihil kehilangan (Skor 5)</option>
          <option value="4" ${c3.asetKondisi === '4' ? 'selected' : ''}>Baik: Pengamanan tertib, sebagian kecil dalam proses penetapan status (Skor 4)</option>
          <option value="3" ${c3.asetKondisi === '3' ? 'selected' : ''}>Cukup: Pencatatan DBR/DBL belum sepenuhnya mutakhir (Skor 3)</option>
          <option value="2" ${c3.asetKondisi === '2' ? 'selected' : ''}>Kurang: Ditemukan selisih pencatatan fisik vs SIMAK/SAKTI (Skor 2)</option>
          <option value="1" ${c3.asetKondisi === '1' ? 'selected' : ''}>Buruk: Terjadi kehilangan aset tanpa tindak lanjut TGR (Skor 1)</option>
        </select>
      </div>
      ${buildUploaderHtml('k3', 'kk7Files', 'KK7', 'Pengamanan_BMN', c3.kk7Files, !can7)}
      <div style="margin-top: 10px;">
        <label class="form-label">Uraian Pengujian & AoI Pengamanan BMN</label>
        <textarea rows="2" class="form-control" ${!can7 ? 'disabled' : ''} data-action="edit-k3" data-field="kk7Notes">${escapeHtml(c3.kk7Notes)}</textarea>
      </div>
    </div>

    <!-- KK 8 & 9 Ketaatan -->
    <div style="border: 1px solid var(--border-strong); border-radius: 12px; padding: 16px; ${dimStyle(can89, 'asesor_ketaatan')}">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
        <div>
          <span class="tag tag-emerald">KK 8 & KK 9 • Bobot 20%</span>
          <h3 style="font-size: 14px; font-weight: 800; margin-top: 4px;">4. Ketaatan Peraturan & Tindak Lanjut Temuan</h3>
        </div>
        <span class="tag tag-slate" style="font-size: 13px;">${sc.kk89Score.toFixed(2)}</span>
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 10px;">
        <div>
          <label class="form-label">Penyelesaian TLHP BPK & APIP (%)</label>
          <input type="number" step="0.1" class="form-control" ${!can89 ? 'disabled' : ''} value="${escapeHtml(c3.tlhpPct)}" data-action="edit-k3" data-field="tlhpPct" placeholder="Contoh: 92.5" />
        </div>
        <div>
          <label class="form-label">Kepatuhan Regulasi / PBJ</label>
          <select class="form-control" ${!can89 ? 'disabled' : ''} data-action="edit-k3" data-field="ketaatanLevel">
            <option value="5" ${c3.ketaatanLevel === '5' ? 'selected' : ''}>Nihil temuan ketidakpatuhan (Skor 5)</option>
            <option value="4" ${c3.ketaatanLevel === '4' ? 'selected' : ''}>Temuan administratif minor & tuntas (Skor 4)</option>
            <option value="3" ${c3.ketaatanLevel === '3' ? 'selected' : ''}>Temuan dalam proses tindak lanjut (Skor 3)</option>
            <option value="2" ${c3.ketaatanLevel === '2' ? 'selected' : ''}>Temuan berulang / terlambat TL (Skor 2)</option>
            <option value="1" ${c3.ketaatanLevel === '1' ? 'selected' : ''}>Penyimpangan material (Skor 1)</option>
          </select>
        </div>
      </div>
      ${buildUploaderHtml('k3', 'kk89Files', 'KK8-9', 'Ketaatan_TLHP', c3.kk89Files, !can89)}
      <div style="margin-top: 10px;">
        <label class="form-label">Uraian Pengujian & AoI Ketaatan</label>
        <textarea rows="2" class="form-control" ${!can89 ? 'disabled' : ''} data-action="edit-k3" data-field="kk89Notes">${escapeHtml(c3.kk89Notes)}</textarea>
      </div>
    </div>
  `;
}

// =====================================================================
// 11. RENDER TAB 5: REKAP AoI
// =====================================================================
function renderTab5() {
  const items = collectAoiList();
  const container = document.getElementById('aoi-container');

  if (items.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 36px; border: 2px dashed var(--border-strong); border-radius: 12px; color: var(--text-muted);">
        <strong>Belum ada Area of Improvement (AoI) yang terdeteksi.</strong>
        <div style="font-size: 12px; margin-top: 4px;">AoI akan muncul otomatis jika ada sub-unsur bernilai Grade D/E (atau catatan AoI) maupun kriteria sasaran bernilai "Tidak".</div>
      </div>
    `;
    return;
  }

  container.innerHTML = items.map((it, i) => `
    <div style="border: 1px solid var(--border-strong); border-radius: 12px; padding: 14px; background: var(--bg-subtle); margin-bottom: 10px;">
      <div style="display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px; align-items: center;">
        <div>
          <span class="tag tag-slate">#${i + 1}</span>
          <strong style="color: var(--indigo-700); margin-left: 6px; font-size: 12px;">${escapeHtml(it.sumber)}</strong>
          <strong style="margin-left: 4px; font-size: 12px;">— ${escapeHtml(it.judul)}</strong>
        </div>
        <span class="tag tag-amber">${escapeHtml(it.status)}</span>
      </div>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 10px; margin-top: 10px;">
        <div style="background: #ffffff; border: 1px solid var(--border); border-radius: 8px; padding: 10px;">
          <div style="font-size: 10px; font-weight: 700; color: var(--amber-700); text-transform: uppercase;">Area of Improvement (AoI)</div>
          <div style="font-weight: 700; font-size: 12px; margin-top: 2px;">${escapeHtml(it.klusterAoi)}</div>
          <div style="font-size: 12px; color: var(--text-muted); margin-top: 4px;">${escapeHtml(it.uraianAoi)}</div>
        </div>
        <div style="background: #ffffff; border: 1px solid var(--border); border-radius: 8px; padding: 10px;">
          <div style="font-size: 10px; font-weight: 700; color: var(--rose-700); text-transform: uppercase;">Akar Penyebab</div>
          <div style="font-weight: 700; font-size: 12px; margin-top: 2px;">${escapeHtml(it.klusterPenyebab)}</div>
          <div style="font-size: 12px; color: var(--text-muted); margin-top: 4px;">${escapeHtml(it.uraianPenyebab)}</div>
        </div>
      </div>
    </div>
  `).join('');
}

// =====================================================================
// 12. MASTER REFRESH & NAVIGATION
// =====================================================================
function switchTab(tabId) {
  formatAllK1Targets(getCurrentData());
  state.activeTab = tabId;
  ['tab1', 'tab2', 'tab3', 'tab4', 'tab5'].forEach(t => {
    document.getElementById(`view-${t}`).classList.toggle('hidden', t !== tabId);
  });
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-tab') === tabId);
  });

  renderHeaderAndRole();
  updateGlobalChips();

  if (tabId === 'tab1') renderTab1();
  if (tabId === 'tab2') renderTab2();
  if (tabId === 'tab3') renderTab3();
  if (tabId === 'tab4') renderTab4();
  if (tabId === 'tab5') renderTab5();
}

