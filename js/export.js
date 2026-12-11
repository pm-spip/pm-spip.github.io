'use strict';

// =====================================================================
// 13. SAMPLE DATA & CSV EXPORT
// =====================================================================
function loadSampleSimulation() {
  const statuses = [
    'Terverifikasi PK', 'Terkirim ke Ortala', 'Terkirim ke Ortala', 'Terkirim ke Ortala',
    'Terverifikasi PK', 'Draft Pengisian', 'Terkirim ke Ortala', 'Draft Pengisian',
    'Perlu Revisi', 'Terkirim ke Ortala', 'Draft Pengisian', 'Terkirim ke Ortala',
    'Terkirim ke Ortala', 'Draft Pengisian', 'Terverifikasi PK', 'Terkirim ke Ortala', 'Draft Pengisian'
  ];

  SATKER_LIST.forEach((sat, sIdx) => {
    const d = createDefaultSatkerData();
    d.status = statuses[sIdx % statuses.length];
    d.locked = d.status === 'Terverifikasi PK';

    d.komponen1.kk1_1 = [
      {
        sasaran: `Meningkatnya kualitas tata kelola dan akuntabilitas kinerja pada ${sat.name.replace(/^\d+\.\s*/, '')}`,
        indikator: 'Nilai SAKIP dan Maturitas Penyelenggaraan SPIP Unit Kerja',
        target: 'Level 4 (4.10)',
        keterkaitan: 'Ya', sasaranTepat: 'Ya', indikatorTepat: 'Ya', targetBaik: 'Ya',
        klusterAoi: '', uraianAoi: '', klusterPenyebab: '', uraianPenyebab: ''
      }
    ];

    ['kk3_1', 'kk3_2', 'kk3_3', 'kk3_4'].forEach(tk => {
      SUBUNSUR_LIST.forEach((su, idx) => {
        let g = 'B';
        if ((idx + sIdx) % 3 === 0) g = 'A';
        if ((idx + sIdx) % 10 === 0) g = 'C';
        const needAoi = g !== 'A';
        const kkLabel = tk.toUpperCase().replace('_', '.');

        d.komponen2[tk][su.id] = {
          grade: g,
          gradePk: d.status === 'Terverifikasi PK' ? g : '',
          uraian: `Bahwa ${sat.name.replace(/^\d+\.\s*/, '')} telah melaksanakan ${su.title} pada lingkup ${kkLabel} melalui metode ${su.metode}. Dokumen bukti dukung telah diunggah ke folder Google Drive Ortala.`,
          files: idx < 4 ? [{
            id: 'gd-' + sat.code + '-' + su.id,
            originalName: 'Bukti_Dukung_SPIP_2026.pdf',
            renamedName: `${sat.code}_${kkLabel}_${su.id}_Bukti_Dukung_2026.pdf`,
            ext: 'PDF',
            size: '1.2 MB',
            folderPath: `GDrive Ortala / SPIP 2026 / ${sat.code} / ${kkLabel} / Sub-Unsur ${su.id}/`,
            uploadedAt: '09/12/2026 09:30',
            uploadedBy: `PIC ${sat.code}`
          }] : [],
          klusterAoi: needAoi ? 'Pemantauan dan evaluasi berkala belum optimal' : '',
          uraianAoi: needAoi ? `Perlu peningkatan konsistensi evaluasi berkala atas ${su.title} menuju Grade A.` : '',
          klusterPenyebab: needAoi ? 'Belum adanya jadwal pemantauan rutin dari pimpinan unit' : '',
          uraianPenyebab: needAoi ? 'Pemantauan masih berfokus pada pelaporan semesteran.' : '',
          catatanReviu: 'Dokumen bukti dukung pada Google Drive telah diverifikasi Tim Ortala.'
        };
      });
    });

    d.komponen3 = {
      outcomePct: String(92 + (sIdx % 7)),
      outputPct: String(91 + (sIdx % 8)),
      kk5Files: [{
        id: 'gd-lkjip-' + sat.code,
        originalName: 'LKjIP_Unit_2026.pdf',
        renamedName: `${sat.code}_KK5_LKjIP_Unit_2026.pdf`,
        ext: 'PDF',
        size: '2.4 MB',
        folderPath: `GDrive Ortala / SPIP 2026 / ${sat.code} / KK5 / LKjIP_Kinerja/`,
        uploadedAt: '09/12/2026 10:00',
        uploadedBy: `PIC ${sat.code}`
      }],
      kk5Notes: 'Capaian kinerja unit melampaui target tahunan yang ditetapkan.',
      opiniBpk: '5',
      kk6Files: [],
      kk6Notes: 'Perpusnas RI mempertahankan opini Wajar Tanpa Pengecualian (WTP).',
      asetKondisi: sIdx % 2 === 0 ? '5' : '4',
      kk7Files: [],
      kk7Notes: 'Inventarisasi BMN dan rekonsiliasi SAKTI berjalan tertib.',
      tlhpPct: String(90 + (sIdx % 10)),
      ketaatanLevel: '4',
      kk89Files: [],
      kk89Notes: 'Tindak lanjut rekomendasi BPK dan Inspektorat dipantau aktif.'
    };

    state.satkerData[sat.id] = d;
  });

  saveState();
  switchTab(state.activeTab);
  showToast('Data simulasi 17 Unit Kerja Perpusnas & Google Drive Ortala berhasil dimuat!');
}

function exportCsvReport() {
  const sat = SATKER_LIST.find(s => s.id === state.activeSatkerId);
  const d = getCurrentData();
  const sc = calcScores(state.activeSatkerId);

  const clean = (v) => {
    let s = String(v || '').replace(/\r?\n/g, ' ');
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return `"${s.replace(/"/g, '""')}"`;
  };

  let csv = '\uFEFF';
  csv += `KERTAS KERJA PENILAIAN MANDIRI MATURITAS SPIP TERINTEGRASI - PERPUSTAKAAN NASIONAL RI\n`;
  csv += `Satuan Kerja,${clean(sat?.name || '')}\n`;
  csv += `Periode,${clean(d.periode)}\n`;
  csv += `Nilai Akhir SPIP,${sc.finalScore.toFixed(2)},${clean(getLevelPredikat(sc.finalScore))}\n\n`;

  csv += `REKAPITULASI KKLEAD_SPIP\n`;
  csv += `Komponen,Skor,Bobot,Nilai Terbobot\n`;
  csv += `Komponen I: Penetapan Tujuan,${sc.k1Raw.toFixed(2)},40%,${sc.k1Weighted.toFixed(2)}\n`;
  csv += `Komponen II: Struktur dan Proses,${sc.k2Raw.toFixed(2)},30%,${sc.k2Weighted.toFixed(2)}\n`;
  csv += `Komponen III: Pencapaian Tujuan,${sc.k3Raw.toFixed(2)},30%,${sc.k3Weighted.toFixed(2)}\n\n`;

  csv += `DETAIL PENILAIAN STRUKTUR & PROSES (KK 3.1 - KK 3.4)\n`;
  csv += `Tujuan,Kode,Unsur,Sub-Unsur,Grade PM,Skor PM,Grade PK,Uraian Pengujian,File GDrive Ortala,Kluster AoI,Uraian AoI,Penyebab\n`;

  ['kk3_1', 'kk3_2', 'kk3_3', 'kk3_4'].forEach(tk => {
    SUBUNSUR_LIST.forEach(su => {
      const e = d.komponen2[tk][su.id] || {};
      const val = e.grade ? GRADE_SCORE[e.grade] : 0;
      const files = (e.files || []).map(f => f.renamedName).join('; ');
      csv += `${tk.toUpperCase()},${su.id},${clean(su.unsurName)},${clean(su.title)},${clean(e.grade || '-')},${val},${clean(e.gradePk || '-')},${clean(e.uraian)},${clean(files)},${clean(e.klusterAoi)},${clean(e.uraianAoi)},${clean(e.klusterPenyebab)}\n`;
    });
  });

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `KK_PM_SPIP_${sat?.code || 'PERPUSNAS'}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('File rekap AoI (.CSV) berhasil diunduh.');
}

// =====================================================================
// 13B. EKSPOR MULTI-SHEET EXCEL LENGKAP SESUAI MASTER TEMPLATE BPKP
//      (100% SELF-CONTAINED SPREADSHEETML .XLS UNTUK MICROSOFT EXCEL)
// =====================================================================
function xmlEsc(val) {
  return String(val === null || val === undefined ? '' : val)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
    .replace(/\r?\n/g, '&#10;');
}

function buildExcelCell(val, styleId = 'sDefault', formula = null) {
  if (formula) {
    return `<Cell ss:StyleID="${styleId}" ss:Formula="${xmlEsc(formula)}"><Data ss:Type="Number">${Number(val) || 0}</Data></Cell>`;
  }
  if (typeof val === 'number' && !isNaN(val)) {
    return `<Cell ss:StyleID="${styleId}"><Data ss:Type="Number">${val}</Data></Cell>`;
  }
  return `<Cell ss:StyleID="${styleId}"><Data ss:Type="String">${xmlEsc(val)}</Data></Cell>`;
}

function buildExcelWorksheet(sheetName, colWidths, rowsXml) {
  const colsXml = colWidths.map(w => `<Column ss:AutoFitWidth="0" ss:Width="${w}"/>`).join('');
  return `
    <Worksheet ss:Name="${xmlEsc(sheetName.slice(0, 31))}">
      <Table>
        ${colsXml}
        ${rowsXml}
      </Table>
    </Worksheet>
  `;
}

function exportMasterTemplateWorkbook() {
  const sat = SATKER_LIST.find(s => s.id === state.activeSatkerId) || SATKER_LIST[2];
  const d = getCurrentData();
  const sc = calcScores(state.activeSatkerId);
  const pred = getLevelPredikat(sc.finalScore);

  // --- SHEET 1: NAMA SATKER & STATUS 17 UNIT ---
  let rowsSatker = `
    <Row ss:Height="24"><Cell ss:MergeAcross="5" ss:StyleID="sTitle"><Data ss:Type="String">KERTAS KERJA PENILAIAN MANDIRI (PM) MATURITAS SPIP TERINTEGRASI — PERPUSTAKAAN NASIONAL RI</Data></Cell></Row>
    <Row><Cell ss:StyleID="sBold"><Data ss:Type="String">Satuan Kerja Aktif</Data></Cell><Cell ss:MergeAcross="4" ss:StyleID="sDefault"><Data ss:Type="String">${xmlEsc(sat.name)} [${xmlEsc(sat.code)}]</Data></Cell></Row>
    <Row><Cell ss:StyleID="sBold"><Data ss:Type="String">Periode Penilaian</Data></Cell><Cell ss:MergeAcross="4" ss:StyleID="sDefault"><Data ss:Type="String">${xmlEsc(d.periode)}</Data></Cell></Row>
    <Row><Cell ss:StyleID="sBold"><Data ss:Type="String">Nilai Akhir SPIP (PM)</Data></Cell>${buildExcelCell(Number(sc.finalScore.toFixed(2)), 'sNumBold')}<Cell ss:MergeAcross="3" ss:StyleID="sBold"><Data ss:Type="String">${xmlEsc(pred)}</Data></Cell></Row>
    <Row></Row>
    <Row ss:Height="22">
      ${buildExcelCell('No', 'sHeader')}
      ${buildExcelCell('Kode', 'sHeader')}
      ${buildExcelCell('Nama Unit Kerja (17 Satker Perpusnas)', 'sHeader')}
      ${buildExcelCell('Status Pengisian', 'sHeader')}
      ${buildExcelCell('Jumlah File GDrive Ortala', 'sHeader')}
      ${buildExcelCell('Skor PM Akhir', 'sHeader')}
    </Row>
  `;
  const satkerExportList = state.role === 'pic_unit' ? [sat] : SATKER_LIST;
  satkerExportList.forEach((u, i) => {
    const ud = getSatkerData(u.id);
    const usc = calcScores(u.id);
    rowsSatker += `<Row>
      ${buildExcelCell(i + 1, 'sCenter')}
      ${buildExcelCell(u.code, 'sCenter')}
      ${buildExcelCell(u.name, 'sDefault')}
      ${buildExcelCell(ud.status, 'sCenter')}
      ${buildExcelCell(usc.fileCount, 'sCenter')}
      ${buildExcelCell(Number(usc.finalScore.toFixed(2)), 'sNum')}
    </Row>`;
  });

  // --- SHEET 2: KKLEAD_SPIP (SIMPULAN TERBOBOT) ---
  const unsurMeta = [
    { id: '1', name: '1. Lingkungan Pengendalian', w: 0.30 },
    { id: '2', name: '2. Penilaian Risiko', w: 0.20 },
    { id: '3', name: '3. Kegiatan Pengendalian', w: 0.25 },
    { id: '4', name: '4. Informasi dan Komunikasi', w: 0.10 },
    { id: '5', name: '5. Pemantauan Pengendalian Intern', w: 0.15 }
  ];

  let rowsLead = `
    <Row ss:Height="24"><Cell ss:MergeAcross="6" ss:StyleID="sTitle"><Data ss:Type="String">KKLEAD_SPIP — SIMPULAN NILAI MATURITAS PENYELENGGARAAN SPIP TERINTEGRASI</Data></Cell></Row>
    <Row><Cell ss:StyleID="sBold"><Data ss:Type="String">Unit Kerja: ${xmlEsc(sat.name)}</Data></Cell></Row>
    <Row></Row>
    <Row ss:Height="22">
      ${buildExcelCell('Komponen / Unsur / Sub-Komponen', 'sHeader')}
      ${buildExcelCell('Ref. KK', 'sHeader')}
      ${buildExcelCell('Skor (1-5)', 'sHeader')}
      ${buildExcelCell('Bobot Unsur', 'sHeader')}
      ${buildExcelCell('Nilai Unsur', 'sHeader')}
      ${buildExcelCell('Bobot Komponen', 'sHeader')}
      ${buildExcelCell('Nilai Terbobot', 'sHeader')}
    </Row>
    <Row>
      ${buildExcelCell('KOMPONEN I: PENETAPAN TUJUAN', 'sSubHeader')}
      ${buildExcelCell('KKLEAD I', 'sSubHeaderCenter')}
      ${buildExcelCell(Number(sc.k1Raw.toFixed(2)), 'sSubHeaderNum', '=E6+E7')}
      ${buildExcelCell(1, 'sSubHeaderPct')}
      ${buildExcelCell(Number(sc.k1Raw.toFixed(2)), 'sSubHeaderNum', '=C5')}
      ${buildExcelCell(0.40, 'sSubHeaderPct')}
      ${buildExcelCell(Number(sc.k1Weighted.toFixed(2)), 'sSubHeaderNum', '=E5*F5')}
    </Row>
    <Row>
      ${buildExcelCell('  A. Kualitas Sasaran Strategis (Sastra)', 'sDefault')}
      ${buildExcelCell('KK 1.1', 'sCenter')}
      ${buildExcelCell(Number(sc.s11.toFixed(2)), 'sNum')}
      ${buildExcelCell(0.50, 'sPct')}
      ${buildExcelCell(Number((sc.s11 * 0.5).toFixed(2)), 'sNum', '=C6*D6')}
      ${buildExcelCell('-', 'sCenter')}
      ${buildExcelCell('-', 'sCenter')}
    </Row>
    <Row>
      ${buildExcelCell('  B. Kualitas Strategi Pencapaian Sasaran (Saspro/Saskeg/RO)', 'sDefault')}
      ${buildExcelCell('KK 2.1-2.3', 'sCenter')}
      ${buildExcelCell(Number(sc.sPartB.toFixed(2)), 'sNum')}
      ${buildExcelCell(0.50, 'sPct')}
      ${buildExcelCell(Number((sc.sPartB * 0.5).toFixed(2)), 'sNum', '=C7*D7')}
      ${buildExcelCell('-', 'sCenter')}
      ${buildExcelCell('-', 'sCenter')}
    </Row>
    <Row>
      ${buildExcelCell('KOMPONEN II: STRUKTUR DAN PROSES', 'sSubHeader')}
      ${buildExcelCell('KKLEAD II', 'sSubHeaderCenter')}
      ${buildExcelCell(Number(sc.k2Raw.toFixed(2)), 'sSubHeaderNum', '=SUM(E9:E13)')}
      ${buildExcelCell(1, 'sSubHeaderPct')}
      ${buildExcelCell(Number(sc.k2Raw.toFixed(2)), 'sSubHeaderNum', '=C8')}
      ${buildExcelCell(0.30, 'sSubHeaderPct')}
      ${buildExcelCell(Number(sc.k2Weighted.toFixed(2)), 'sSubHeaderNum', '=E8*F8')}
    </Row>
  `;

  unsurMeta.forEach((u, idx) => {
    const rNum = 9 + idx;
    const avg = sc.unsurAvg[u.id] || 0;
    rowsLead += `<Row>
      ${buildExcelCell('  ' + u.name, 'sDefault')}
      ${buildExcelCell('KK 3.1-3.4', 'sCenter')}
      ${buildExcelCell(Number(avg.toFixed(2)), 'sNum')}
      ${buildExcelCell(u.w, 'sPct')}
      ${buildExcelCell(Number((avg * u.w).toFixed(2)), 'sNum', `=C${rNum}*D${rNum}`)}
      ${buildExcelCell('-', 'sCenter')}
      ${buildExcelCell('-', 'sCenter')}
    </Row>`;
  });

  rowsLead += `
    <Row>
      ${buildExcelCell('KOMPONEN III: PENCAPAIAN TUJUAN SPIP', 'sSubHeader')}
      ${buildExcelCell('KKLEAD III', 'sSubHeaderCenter')}
      ${buildExcelCell(Number(sc.k3Raw.toFixed(2)), 'sSubHeaderNum', '=SUM(E15:E18)')}
      ${buildExcelCell(1, 'sSubHeaderPct')}
      ${buildExcelCell(Number(sc.k3Raw.toFixed(2)), 'sSubHeaderNum', '=C14')}
      ${buildExcelCell(0.30, 'sSubHeaderPct')}
      ${buildExcelCell(Number(sc.k3Weighted.toFixed(2)), 'sSubHeaderNum', '=E14*F14')}
    </Row>
    <Row>
      ${buildExcelCell('  1. Efektivitas dan Efisiensi (Outcome & Output)', 'sDefault')}
      ${buildExcelCell('KK 5.1-5.2', 'sCenter')}
      ${buildExcelCell(Number(sc.kk5Score.toFixed(2)), 'sNum')}
      ${buildExcelCell(0.30, 'sPct')}
      ${buildExcelCell(Number((sc.kk5Score * 0.30).toFixed(2)), 'sNum', '=C15*D15')}
      ${buildExcelCell('-', 'sCenter')}
      ${buildExcelCell('-', 'sCenter')}
    </Row>
    <Row>
      ${buildExcelCell('  2. Keandalan Pelaporan Keuangan (Opini BPK)', 'sDefault')}
      ${buildExcelCell('KK 6', 'sCenter')}
      ${buildExcelCell(Number(sc.kk6Score.toFixed(2)), 'sNum')}
      ${buildExcelCell(0.25, 'sPct')}
      ${buildExcelCell(Number((sc.kk6Score * 0.25).toFixed(2)), 'sNum', '=C16*D16')}
      ${buildExcelCell('-', 'sCenter')}
      ${buildExcelCell('-', 'sCenter')}
    </Row>
    <Row>
      ${buildExcelCell('  3. Pengamanan atas Aset Negara (BMN)', 'sDefault')}
      ${buildExcelCell('KK 7', 'sCenter')}
      ${buildExcelCell(Number(sc.kk7Score.toFixed(2)), 'sNum')}
      ${buildExcelCell(0.25, 'sPct')}
      ${buildExcelCell(Number((sc.kk7Score * 0.25).toFixed(2)), 'sNum', '=C17*D17')}
      ${buildExcelCell('-', 'sCenter')}
      ${buildExcelCell('-', 'sCenter')}
    </Row>
    <Row>
      ${buildExcelCell('  4. Ketaatan Peraturan Perundang-undangan', 'sDefault')}
      ${buildExcelCell('KK 8 & 9', 'sCenter')}
      ${buildExcelCell(Number(sc.kk89Score.toFixed(2)), 'sNum')}
      ${buildExcelCell(0.20, 'sPct')}
      ${buildExcelCell(Number((sc.kk89Score * 0.20).toFixed(2)), 'sNum', '=C18*D18')}
      ${buildExcelCell('-', 'sCenter')}
      ${buildExcelCell('-', 'sCenter')}
    </Row>
    <Row ss:Height="22">
      <Cell ss:MergeAcross="4" ss:StyleID="sTotalLabel"><Data ss:Type="String">NILAI AKHIR MATURITAS PENYELENGGARAAN SPIP (${xmlEsc(pred)})</Data></Cell>
      ${buildExcelCell(1, 'sTotalPct')}
      ${buildExcelCell(Number(sc.finalScore.toFixed(2)), 'sTotalNum', '=G5+G8+G14')}
    </Row>
  `;

  // --- SHEET 3: KKE 1 & 2 (PENETAPAN TUJUAN) ---
  syncK1Cascade(d);
  let rowsK1 = `
    <Row ss:Height="24"><Cell ss:MergeAcross="11" ss:StyleID="sTitle"><Data ss:Type="String">KKLEAD I & KKE 1.1 – 2.3 — PENILAIAN PENETAPAN TUJUAN (${xmlEsc(sat.name)})</Data></Cell></Row>
    <Row></Row>
    <Row ss:Height="22">
      ${buildExcelCell('Kertas Kerja', 'sHeader')}
      ${buildExcelCell('No', 'sHeader')}
      ${buildExcelCell('Rumusan Sasaran / Hierarki', 'sHeader')}
      ${buildExcelCell('Indikator Kinerja', 'sHeader')}
      ${buildExcelCell('Target', 'sHeader')}
      ${buildExcelCell('Satuan', 'sHeader')}
      ${buildExcelCell('Keterkaitan', 'sHeader')}
      ${buildExcelCell('Sasaran Tepat', 'sHeader')}
      ${buildExcelCell('Indikator Tepat', 'sHeader')}
      ${buildExcelCell('Target Baik', 'sHeader')}
      ${buildExcelCell('Kluster AoI', 'sHeader')}
      ${buildExcelCell('Uraian AoI & Penyebab', 'sHeader')}
    </Row>
  `;
  ['kk1_1', 'kk2_1', 'kk2_2', 'kk2_3'].forEach(kk => {
    const flatRows = flattenK1Indicators(d.komponen1[kk] || [], kk);
    flatRows.forEach((r, idx) => {
      const sasLabel = kk === 'kk1_1'
        ? (r.sasaranStrategis || r.sasaran || '')
        : kk === 'kk2_1'
          ? [r.sasaranStrategis, r.sasaranProgram || r.namaProgram].filter(Boolean).join(' > ')
          : kk === 'kk2_2'
            ? [r.sasaranProgram || r.namaProgram, r.sasaranKegiatan || r.namaKegiatan].filter(Boolean).join(' > ')
            : [r.sasaranKegiatan || r.namaKegiatan, r.rincianOutput].filter(Boolean).join(' > ');
      rowsK1 += `<Row>
        ${buildExcelCell(kk.toUpperCase().replace('_', '.'), 'sCenter')}
        ${buildExcelCell(idx + 1, 'sCenter')}
        ${buildExcelCell(sasLabel, 'sWrap')}
        ${buildExcelCell(r.indikator || '', 'sWrap')}
        ${buildExcelCell(r.target || '', 'sCenter')}
        ${buildExcelCell(r.satuan || '', 'sCenter')}
        ${buildExcelCell(kk === 'kk1_1' ? '-' : (r.keterkaitan || 'Ya'), 'sCenter')}
        ${buildExcelCell(kk === 'kk2_3' ? '-' : (r.sasaranTepat || 'Ya'), 'sCenter')}
        ${buildExcelCell(r.indikatorTepat || 'Ya', 'sCenter')}
        ${buildExcelCell(r.targetBaik || 'Ya', 'sCenter')}
        ${buildExcelCell(r.klusterAoi || '-', 'sWrap')}
        ${buildExcelCell([r.uraianAoi, r.uraianPenyebab].filter(Boolean).join(' | ') || '-', 'sWrap')}
      </Row>`;
    });
  });

  // --- SHEET 4-7: KK 3.1, KK 3.2, KK 3.3, KK 3.4 ---
  const tujuanTitleMap = {
    kk3_1: 'KK 3.1 — EFEKTIVITAS DAN EFISIENSI PENCAPAIAN TUJUAN',
    kk3_2: 'KK 3.2 — KEANDALAN PELAPORAN KEUANGAN',
    kk3_3: 'KK 3.3 — PENGAMANAN ATAS ASET NEGARA (BMN)',
    kk3_4: 'KK 3.4 — KETAATAN TERHADAP PERATURAN PERUNDANG-UNDANGAN'
  };

  const buildK2SheetXml = (tk) => {
    let rXml = `
      <Row ss:Height="24"><Cell ss:MergeAcross="11" ss:StyleID="sTitle"><Data ss:Type="String">${xmlEsc(tujuanTitleMap[tk])} — ${xmlEsc(sat.name)}</Data></Cell></Row>
      <Row></Row>
      <Row ss:Height="24">
        ${buildExcelCell('Kode', 'sHeader')}
        ${buildExcelCell('Unsur SPIP', 'sHeader')}
        ${buildExcelCell('Sub-Unsur Pengendalian Intern', 'sHeader')}
        ${buildExcelCell('Grade PM', 'sHeader')}
        ${buildExcelCell('Skor PM', 'sHeader')}
        ${buildExcelCell('Grade PK', 'sHeader')}
        ${buildExcelCell('Uraian Hasil Pengujian (Format BPKP)', 'sHeader')}
        ${buildExcelCell('Daftar Bukti Dukung (GDrive Ortala)', 'sHeader')}
        ${buildExcelCell('Kluster AoI', 'sHeader')}
        ${buildExcelCell('Uraian AoI', 'sHeader')}
        ${buildExcelCell('Kluster Penyebab', 'sHeader')}
        ${buildExcelCell('Catatan Reviu Ortala / APIP', 'sHeader')}
      </Row>
    `;
    SUBUNSUR_LIST.forEach((su, i) => {
      const rNum = 4 + i;
      const e = d.komponen2[tk]?.[su.id] || {};
      const scVal = e.grade ? GRADE_SCORE[e.grade] : 0;
      const filesStr = (e.files || []).map(f => `${f.renamedName} (${f.folderPath})`).join('; ');
      const formulaScore = `=IF(D${rNum}="A",5,IF(D${rNum}="B",4,IF(D${rNum}="C",3,IF(D${rNum}="D",2,IF(D${rNum}="E",1,0)))))`;
      rXml += `<Row>
        ${buildExcelCell(su.id, 'sCenter')}
        ${buildExcelCell(su.unsurName, 'sDefault')}
        ${buildExcelCell(su.title, 'sWrap')}
        ${buildExcelCell(e.grade || '', 'sCenterBold')}
        ${buildExcelCell(scVal, 'sNum', formulaScore)}
        ${buildExcelCell(e.gradePk || '', 'sCenter')}
        ${buildExcelCell(e.uraian || '', 'sWrap')}
        ${buildExcelCell(filesStr || '-', 'sWrap')}
        ${buildExcelCell(e.klusterAoi || '-', 'sWrap')}
        ${buildExcelCell(e.uraianAoi || '-', 'sWrap')}
        ${buildExcelCell(e.klusterPenyebab || '-', 'sWrap')}
        ${buildExcelCell(e.catatanReviu || '-', 'sWrap')}
      </Row>`;
    });
    rXml += `<Row ss:Height="22">
      <Cell ss:MergeAcross="3" ss:StyleID="sTotalLabel"><Data ss:Type="String">RATA-RATA SKOR ${xmlEsc(tk.toUpperCase().replace('_', '.'))}</Data></Cell>
      ${buildExcelCell(Number((sc.tujuanScores[tk] || 0).toFixed(2)), 'sTotalNum', '=AVERAGE(E4:E28)')}
      <Cell ss:MergeAcross="6" ss:StyleID="sSubHeader"><Data ss:Type="String"></Data></Cell>
    </Row>`;
    return rXml;
  };

  // --- SHEET 8-10: KK 5.1 A, KK 5.1 B, KK 5.2 (DETAIL CAPAIAN OUTCOME & OUTPUT) ---
  const buildK5SheetXml = (k5Key, title) => {
    const critDefs = getK5CritDefs(k5Key);
    const flat = flattenK5Indicators(d, k5Key);
    const sheetRes = calcK5Sheet(d, k5Key);
    const totalCols = 9 + critDefs.length;
    let rXml = `
      <Row ss:Height="24"><Cell ss:MergeAcross="${totalCols - 1}" ss:StyleID="sTitle"><Data ss:Type="String">${xmlEsc(title)} — ${xmlEsc(sat.name)}</Data></Cell></Row>
      <Row></Row>
      <Row ss:Height="24">
        ${buildExcelCell('No', 'sHeader')}
        ${buildExcelCell('Sasaran / Hierarki', 'sHeader')}
        ${buildExcelCell('Indikator Kinerja', 'sHeader')}
        ${buildExcelCell('Satuan', 'sHeader')}
        ${buildExcelCell('Target', 'sHeader')}
        ${buildExcelCell('Realisasi', 'sHeader')}
        ${buildExcelCell('Polaritas', 'sHeader')}
        ${critDefs.map(c => buildExcelCell(c.label, 'sHeader')).join('')}
        ${buildExcelCell('Simpulan', 'sHeader')}
        ${buildExcelCell('Capaian Akhir (%)', 'sHeader')}
      </Row>
    `;
    flat.forEach((ind, idx) => {
      const res = calcK5Indikator(ind, k5Key);
      const hier = k5Key === 'kk5_1a'
        ? (ind.sasaranStrategis || '')
        : k5Key === 'kk5_1b'
          ? [ind.sasaranStrategis, ind.sasaranProgram || ind.namaProgram].filter(Boolean).join(' > ')
          : [ind.sasaranProgram || ind.namaProgram, ind.sasaranKegiatan || ind.namaKegiatan, ind.unitKerja].filter(Boolean).join(' > ');
      rXml += `<Row>
        ${buildExcelCell(idx + 1, 'sCenter')}
        ${buildExcelCell(hier, 'sWrap')}
        ${buildExcelCell(ind.indikator || '', 'sWrap')}
        ${buildExcelCell(ind.satuan || '', 'sCenter')}
        ${buildExcelCell(ind.target || '', 'sCenter')}
        ${buildExcelCell(ind.realisasi || '', 'sCenter')}
        ${buildExcelCell(String(ind.polaritas) === '1' ? 'Negatif' : 'Positif', 'sCenter')}
        ${critDefs.map(c => buildExcelCell(ind[c.field] === 'Tidak' ? 'T' : 'Y', 'sCenter')).join('')}
        ${buildExcelCell(res.simpulan, 'sCenterBold')}
        ${buildExcelCell(res.finalPct !== null ? Number(res.finalPct.toFixed(2)) : '-', res.finalPct !== null ? 'sNum' : 'sCenter')}
      </Row>`;
    });
    rXml += `<Row ss:Height="22">
      <Cell ss:MergeAcross="${totalCols - 3}" ss:StyleID="sTotalLabel"><Data ss:Type="String">RATA-RATA CAPAIAN & GRADE (Skor: ${sheetRes.score})</Data></Cell>
      ${buildExcelCell(sheetRes.grade, 'sSubHeaderCenter')}
      ${buildExcelCell(sheetRes.avgPct !== null ? Number(sheetRes.avgPct.toFixed(2)) : 0, 'sTotalNum')}
    </Row>`;
    return rXml;
  };

  // --- SHEET 11: KK 5-9 (RINGKASAN PENCAPAIAN TUJUAN) ---
  const c3 = d.komponen3;
  const k5SummaryStr = (sc.k5_1a.avgPct !== null || sc.k5_1b.avgPct !== null || sc.k5_2.avgPct !== null)
    ? `5.1A: ${sc.k5_1a.avgPct !== null ? sc.k5_1a.avgPct.toFixed(1) + '% (' + sc.k5_1a.grade + ')' : '-'} | 5.1B: ${sc.k5_1b.avgPct !== null ? sc.k5_1b.avgPct.toFixed(1) + '% (' + sc.k5_1b.grade + ')' : '-'} | 5.2: ${sc.k5_2.avgPct !== null ? sc.k5_2.avgPct.toFixed(1) + '% (' + sc.k5_2.grade + ')' : '-'}`
    : `Outcome: ${c3.outcomePct || 0}% | Output: ${c3.outputPct || 0}%`;
  let rowsK3 = `
    <Row ss:Height="24"><Cell ss:MergeAcross="5" ss:StyleID="sTitle"><Data ss:Type="String">KKLEAD III & KK 5–9 — PENCAPAIAN TUJUAN PENYELENGGARAAN SPIP (${xmlEsc(sat.name)})</Data></Cell></Row>
    <Row></Row>
    <Row ss:Height="22">
      ${buildExcelCell('Ref. KK', 'sHeader')}
      ${buildExcelCell('Tujuan Penyelenggaraan SPIP', 'sHeader')}
      ${buildExcelCell('Capaian / Parameter Utama', 'sHeader')}
      ${buildExcelCell('Skor (1-5)', 'sHeader')}
      ${buildExcelCell('Uraian Hasil & AoI', 'sHeader')}
      ${buildExcelCell('Bukti Dukung GDrive Ortala', 'sHeader')}
    </Row>
    <Row>
      ${buildExcelCell('KK 5.1 & 5.2', 'sCenter')}
      ${buildExcelCell('Efektivitas dan Efisiensi Pencapaian Tujuan', 'sDefault')}
      ${buildExcelCell(k5SummaryStr, 'sCenter')}
      ${buildExcelCell(Number(sc.kk5Score.toFixed(2)), 'sNum')}
      ${buildExcelCell(c3.kk5Notes || '-', 'sWrap')}
      ${buildExcelCell((c3.kk5Files || []).map(f => f.renamedName).join('; ') || '-', 'sWrap')}
    </Row>
    <Row>
      ${buildExcelCell('KK 6', 'sCenter')}
      ${buildExcelCell('Keandalan Pelaporan Keuangan', 'sDefault')}
      ${buildExcelCell(`Skor Opini BPK: ${c3.opiniBpk || '-'}`, 'sCenter')}
      ${buildExcelCell(Number(sc.kk6Score.toFixed(2)), 'sNum')}
      ${buildExcelCell(c3.kk6Notes || '-', 'sWrap')}
      ${buildExcelCell((c3.kk6Files || []).map(f => f.renamedName).join('; ') || '-', 'sWrap')}
    </Row>
    <Row>
      ${buildExcelCell('KK 7', 'sCenter')}
      ${buildExcelCell('Pengamanan atas Aset Negara (BMN)', 'sDefault')}
      ${buildExcelCell(`Skor Kondisi BMN: ${c3.asetKondisi || '-'}`, 'sCenter')}
      ${buildExcelCell(Number(sc.kk7Score.toFixed(2)), 'sNum')}
      ${buildExcelCell(c3.kk7Notes || '-', 'sWrap')}
      ${buildExcelCell((c3.kk7Files || []).map(f => f.renamedName).join('; ') || '-', 'sWrap')}
    </Row>
    <Row>
      ${buildExcelCell('KK 8 & 9', 'sCenter')}
      ${buildExcelCell('Ketaatan Peraturan & Tindak Lanjut Temuan', 'sDefault')}
      ${buildExcelCell(`TLHP: ${c3.tlhpPct || 0}% | Kepatuhan: ${c3.ketaatanLevel || '-'}`, 'sCenter')}
      ${buildExcelCell(Number(sc.kk89Score.toFixed(2)), 'sNum')}
      ${buildExcelCell(c3.kk89Notes || '-', 'sWrap')}
      ${buildExcelCell((c3.kk89Files || []).map(f => f.renamedName).join('; ') || '-', 'sWrap')}
    </Row>
  `;

  // --- SHEET 9: REKAP AoI ---
  const aoiItems = collectAoiList();
  let rowsAoi = `
    <Row ss:Height="24"><Cell ss:MergeAcross="6" ss:StyleID="sTitle"><Data ss:Type="String">REKAPITULASI AREA OF IMPROVEMENT (AoI) & AKAR PENYEBAB — ${xmlEsc(sat.name)}</Data></Cell></Row>
    <Row></Row>
    <Row ss:Height="22">
      ${buildExcelCell('No', 'sHeader')}
      ${buildExcelCell('Sumber KK / Sub-Unsur', 'sHeader')}
      ${buildExcelCell('Parameter / Sasaran', 'sHeader')}
      ${buildExcelCell('Capaian Saat Ini', 'sHeader')}
      ${buildExcelCell('Kluster AoI', 'sHeader')}
      ${buildExcelCell('Uraian AoI', 'sHeader')}
      ${buildExcelCell('Akar Penyebab', 'sHeader')}
    </Row>
  `;
  aoiItems.forEach((it, i) => {
    rowsAoi += `<Row>
      ${buildExcelCell(i + 1, 'sCenter')}
      ${buildExcelCell(it.sumber, 'sCenter')}
      ${buildExcelCell(it.judul, 'sWrap')}
      ${buildExcelCell(it.status, 'sCenter')}
      ${buildExcelCell(it.klusterAoi, 'sWrap')}
      ${buildExcelCell(it.uraianAoi, 'sWrap')}
      ${buildExcelCell(`${it.klusterPenyebab}: ${it.uraianPenyebab}`, 'sWrap')}
    </Row>`;
  });

  const workbookXml = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
  xmlns:o="urn:schemas-microsoft-com:office:office"
  xmlns:x="urn:schemas-microsoft-com:office:excel"
  xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
  <Styles>
    <Style ss:ID="Default" ss:Name="Normal">
<Alignment ss:Vertical="Center"/>
<Font ss:FontName="Calibri" ss:Size="10" ss:Color="#0F172A"/>
    </Style>
    <Style ss:ID="sTitle">
<Font ss:FontName="Calibri" ss:Size="12" ss:Bold="1" ss:Color="#0F172A"/>
<Alignment ss:Vertical="Center"/>
    </Style>
    <Style ss:ID="sBold">
<Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1"/>
<Alignment ss:Vertical="Center"/>
    </Style>
    <Style ss:ID="sHeader">
<Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1" ss:Color="#FFFFFF"/>
<Interior ss:Color="#0F172A" ss:Pattern="Solid"/>
<Alignment ss:Horizontal="Center" ss:Vertical="Center" ss:WrapText="1"/>
<Borders>
  <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#334155"/>
  <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#334155"/>
  <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#334155"/>
  <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#334155"/>
</Borders>
    </Style>
    <Style ss:ID="sSubHeader">
<Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1" ss:Color="#0F172A"/>
<Interior ss:Color="#E0F2FE" ss:Pattern="Solid"/>
<Alignment ss:Vertical="Center"/>
<Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/></Borders>
    </Style>
    <Style ss:ID="sSubHeaderCenter">
<Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1"/>
<Interior ss:Color="#E0F2FE" ss:Pattern="Solid"/>
<Alignment ss:Horizontal="Center" ss:Vertical="Center"/>
    </Style>
    <Style ss:ID="sSubHeaderNum">
<Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1"/>
<Interior ss:Color="#E0F2FE" ss:Pattern="Solid"/>
<NumberFormat ss:Format="0.00"/>
    </Style>
    <Style ss:ID="sSubHeaderPct">
<Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1"/>
<Interior ss:Color="#E0F2FE" ss:Pattern="Solid"/>
<NumberFormat ss:Format="0%"/>
    </Style>
    <Style ss:ID="sTotalLabel">
<Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1" ss:Color="#FFFFFF"/>
<Interior ss:Color="#0F172A" ss:Pattern="Solid"/>
<Alignment ss:Vertical="Center"/>
    </Style>
    <Style ss:ID="sTotalPct">
<Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1" ss:Color="#FFFFFF"/>
<Interior ss:Color="#0F172A" ss:Pattern="Solid"/>
<NumberFormat ss:Format="0%"/>
    </Style>
    <Style ss:ID="sTotalNum">
<Font ss:FontName="Calibri" ss:Size="11" ss:Bold="1" ss:Color="#6EE7B7"/>
<Interior ss:Color="#0F172A" ss:Pattern="Solid"/>
<NumberFormat ss:Format="0.00"/>
    </Style>
    <Style ss:ID="sDefault">
<Alignment ss:Vertical="Center"/>
<Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/></Borders>
    </Style>
    <Style ss:ID="sWrap">
<Alignment ss:Vertical="Top" ss:WrapText="1"/>
<Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/></Borders>
    </Style>
    <Style ss:ID="sCenter">
<Alignment ss:Horizontal="Center" ss:Vertical="Center"/>
<Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/></Borders>
    </Style>
    <Style ss:ID="sCenterBold">
<Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1"/>
<Alignment ss:Horizontal="Center" ss:Vertical="Center"/>
<Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/></Borders>
    </Style>
    <Style ss:ID="sNum">
<NumberFormat ss:Format="0.00"/>
<Alignment ss:Vertical="Center"/>
<Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/></Borders>
    </Style>
    <Style ss:ID="sNumBold">
<Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1"/>
<NumberFormat ss:Format="0.00"/>
    </Style>
    <Style ss:ID="sPct">
<NumberFormat ss:Format="0%"/>
<Alignment ss:Vertical="Center"/>
<Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/></Borders>
    </Style>
  </Styles>
  ${buildExcelWorksheet('KKLEAD_SPIP', [280, 80, 75, 80, 85, 90, 95], rowsLead)}
  ${buildExcelWorksheet('NAMA SATKER', [45, 90, 290, 120, 120, 90], rowsSatker)}
  ${buildExcelWorksheet('KKLEAD I (KK 1-2)', [80, 40, 220, 200, 95, 85, 75, 80, 85, 75, 160, 220], rowsK1)}
  ${buildExcelWorksheet('KK3.1', [55, 150, 200, 65, 65, 65, 280, 230, 160, 200, 160, 180], buildK2SheetXml('kk3_1'))}
  ${buildExcelWorksheet('KK3.2', [55, 150, 200, 65, 65, 65, 280, 230, 160, 200, 160, 180], buildK2SheetXml('kk3_2'))}
  ${buildExcelWorksheet('KK3.3', [55, 150, 200, 65, 65, 65, 280, 230, 160, 200, 160, 180], buildK2SheetXml('kk3_3'))}
  ${buildExcelWorksheet('KK3.4', [55, 150, 200, 65, 65, 65, 280, 230, 160, 200, 160, 180], buildK2SheetXml('kk3_4'))}
  ${buildExcelWorksheet('KK 5.1 A', [40, 210, 200, 80, 85, 85, 75, 85, 85, 80, 70, 95], buildK5SheetXml('kk5_1a', 'KK 5.1 A — CAPAIAN OUTCOME SASARAN STRATEGIS K/L'))}
  ${buildExcelWorksheet('KK 5.1 B', [40, 220, 200, 80, 85, 85, 75, 85, 85, 85, 80, 70, 95], buildK5SheetXml('kk5_1b', 'KK 5.1 B — CAPAIAN OUTCOME SASARAN PROGRAM'))}
  ${buildExcelWorksheet('KK 5.2', [40, 220, 200, 80, 85, 85, 75, 85, 85, 80, 70, 95], buildK5SheetXml('kk5_2', 'KK 5.2 — CAPAIAN OUTPUT SASARAN KEGIATAN'))}
  ${buildExcelWorksheet('KK 5-9', [80, 210, 220, 75, 250, 220], rowsK3)}
  ${buildExcelWorksheet('REKAP AoI', [45, 130, 200, 110, 180, 240, 240], rowsAoi)}
</Workbook>`;

  const blob = new Blob([workbookXml], { type: 'application/vnd.ms-excel;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Hasil_Penilaian_PM_SPIP_${sat.code}_Perpusnas_Lengkap.xls`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('File Excel Hasil PM SPIP (12 Sheet .xls) berhasil diunduh!');
}

// =====================================================================
// 13C. EKSPOR PRODUKSI LANGSUNG KE MASTER TEMPLATE (KK PM manual.xlsx)
// =====================================================================
const TEMPLATE_IDB_NAME = 'spip_perpusnas_tpl_db';
const TEMPLATE_IDB_STORE = 'files';
const TEMPLATE_IDB_KEY = 'kk_pm_manual_xlsx';

function openTemplateDb() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) return reject(new Error('IndexedDB tidak tersedia.'));
    const req = indexedDB.open(TEMPLATE_IDB_NAME, 1);
    req.onupgradeneeded = () => {
      req.result.createObjectStore(TEMPLATE_IDB_STORE);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function saveCachedTemplateBuffer(buf) {
  const db = await openTemplateDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(TEMPLATE_IDB_STORE, 'readwrite');
    tx.objectStore(TEMPLATE_IDB_STORE).put(buf, TEMPLATE_IDB_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function getCachedTemplateBuffer() {
  try {
    const db = await openTemplateDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(TEMPLATE_IDB_STORE, 'readonly');
      const req = tx.objectStore(TEMPLATE_IDB_STORE).get(TEMPLATE_IDB_KEY);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  } catch (_) {
    return null;
  }
}

async function refreshTemplateCacheStatus() {
  const el = document.getElementById('cfg-template-status');
  if (!el) return;
  const cached = await getCachedTemplateBuffer();
  if (cached) {
    el.textContent = `✓ Template tersimpan di cache browser (${(cached.byteLength / 1024 / 1024).toFixed(1)} MB) — siap ekspor 1-klik.`;
    el.style.color = 'var(--emerald-700)';
  } else {
    el.textContent = 'Belum ada di cache (otomatis mencoba ./KK PM manual.xlsx atau pilih manual saat ekspor).';
    el.style.color = 'var(--text-muted)';
  }
}

function colToNum(col) {
  let n = 0;
  for (let i = 0; i < col.length; i++) {
    n = n * 26 + (col.charCodeAt(i) - 64);
  }
  return n;
}

function numToCol(n) {
  let s = '';
  while (n > 0) {
    const m = (n - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}

function splitCellRef(ref) {
  const m = /^([A-Z]+)(\d+)$/.exec(ref);
  return m ? { col: m[1], colNum: colToNum(m[1]), row: parseInt(m[2], 10) } : null;
}

function setXlsxCell(doc, sheetDataEl, rowCache, ref, value, isNumber) {
  const ns = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
  const parsed = splitCellRef(ref);
  if (!parsed) return;

  let rowEl = rowCache.get(parsed.row);
  if (!rowEl) {
    rowEl = doc.createElementNS(ns, 'row');
    rowEl.setAttribute('r', String(parsed.row));
    let inserted = false;
    const rows = sheetDataEl.getElementsByTagNameNS(ns, 'row');
    for (let i = 0; i < rows.length; i++) {
      const rVal = parseInt(rows[i].getAttribute('r') || '0', 10);
      if (rVal > parsed.row) {
        sheetDataEl.insertBefore(rowEl, rows[i]);
        inserted = true;
        break;
      }
    }
    if (!inserted) sheetDataEl.appendChild(rowEl);
    rowCache.set(parsed.row, rowEl);
  }

  let cellEl = null;
  const cells = rowEl.getElementsByTagNameNS(ns, 'c');
  let insertBeforeCell = null;
  for (let i = 0; i < cells.length; i++) {
    const cRef = cells[i].getAttribute('r');
    if (cRef === ref) {
      cellEl = cells[i];
      break;
    }
    const cp = splitCellRef(cRef);
    if (cp && cp.colNum > parsed.colNum) {
      insertBeforeCell = cells[i];
      break;
    }
  }

  if (!cellEl) {
    cellEl = doc.createElementNS(ns, 'c');
    cellEl.setAttribute('r', ref);
    if (insertBeforeCell) rowEl.insertBefore(cellEl, insertBeforeCell);
    else rowEl.appendChild(cellEl);
  }

  while (cellEl.firstChild) cellEl.removeChild(cellEl.firstChild);

  if (value === null || value === undefined || value === '') {
    cellEl.removeAttribute('t');
    return;
  }

  if (isNumber && typeof value === 'number' && !isNaN(value)) {
    cellEl.removeAttribute('t');
    const vEl = doc.createElementNS(ns, 'v');
    vEl.textContent = String(value);
    cellEl.appendChild(vEl);
  } else {
    cellEl.setAttribute('t', 'inlineStr');
    const isEl = doc.createElementNS(ns, 'is');
    const tEl = doc.createElementNS(ns, 't');
    tEl.setAttribute('xml:space', 'preserve');
    tEl.textContent = String(value);
    isEl.appendChild(tEl);
    cellEl.appendChild(isEl);
  }
}

function buildRowCache(sheetDataEl) {
  const ns = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
  const map = new Map();
  const rows = sheetDataEl.getElementsByTagNameNS(ns, 'row');
  for (let i = 0; i < rows.length; i++) {
    const rNum = parseInt(rows[i].getAttribute('r') || '0', 10);
    if (rNum > 0) map.set(rNum, rows[i]);
  }
  return map;
}

async function resolveSheetPaths(zip) {
  const map = {};
  const wbStr = await zip.file('xl/workbook.xml')?.async('string');
  const relsStr = await zip.file('xl/_rels/workbook.xml.rels')?.async('string');
  if (!wbStr || !relsStr) return map;
  const parser = new DOMParser();
  const wbDoc = parser.parseFromString(wbStr, 'application/xml');
  const relsDoc = parser.parseFromString(relsStr, 'application/xml');
  const relMap = {};
  const relEls = relsDoc.getElementsByTagName('Relationship');
  for (let i = 0; i < relEls.length; i++) {
    relMap[relEls[i].getAttribute('Id')] = relEls[i].getAttribute('Target');
  }
  const sheets = wbDoc.getElementsByTagName('sheet');
  for (let i = 0; i < sheets.length; i++) {
    const name = sheets[i].getAttribute('name');
    const rId = sheets[i].getAttribute('r:id') || sheets[i].getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id');
    let target = relMap[rId] || '';
    if (target && !target.startsWith('xl/')) target = 'xl/' + target.replace(/^\/+/, '');
    if (name && target) map[name] = target;
  }
  return map;
}

async function injectAndDownloadOfficialXlsx(templateBuffer) {
  if (typeof JSZip === 'undefined') {
    showToast('Library JSZip tidak termuat (offline). Mengunduh format .xls cadangan...', true);
    exportMasterTemplateWorkbook();
    return;
  }

  showToast('Menyusun Master Excel Official (KK PM manual.xlsx)...');
  const zip = await JSZip.loadAsync(templateBuffer);
  const sheetPathMap = await resolveSheetPaths(zip);
  const parser = new DOMParser();
  const serializer = new XMLSerializer();
  const ns = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';

  async function editSheetByName(sheetName, fn) {
    const sheetPath = sheetPathMap[sheetName];
    if (!sheetPath) return;
    const f = zip.file(sheetPath);
    if (!f) return;
    const xmlText = await f.async('string');
    const doc = parser.parseFromString(xmlText, 'application/xml');
    const sheetDataEl = doc.getElementsByTagNameNS(ns, 'sheetData')[0];
    if (!sheetDataEl) return;
    const rowCache = buildRowCache(sheetDataEl);
    fn(doc, sheetDataEl, rowCache);
    zip.file(sheetPath, serializer.serializeToString(doc));
  }

  const activeUnit = SATKER_LIST.find(s => s.id === state.activeSatkerId) || SATKER_LIST[0];
  const activeData = getSatkerData(activeUnit.id);

  // 1. Update NAMA SATKER jika sheet tersedia di template
  await editSheetByName('NAMA SATKER', (doc, sd, rc) => {
    setXlsxCell(doc, sd, rc, 'C3', `PENILAIAN MANDIRI MATURITAS PENYELENGGARAAN SPIP\nPERPUSTAKAAN NASIONAL RI\nPeriode Penilaian ${activeData.periode || '01 Juli 2025 s.d. 30 Juni 2026'}`);
    SATKER_LIST.forEach((u, idx) => {
      const r = 6 + idx;
      const ud = getSatkerData(u.id);
      const usc = calcScores(u.id);
      setXlsxCell(doc, sd, rc, `C${r}`, idx + 1, true);
      setXlsxCell(doc, sd, rc, `D${r}`, u.name.replace(/^\d+\.\s*/, ''));
      setXlsxCell(doc, sd, rc, `E${r}`, `${ud.status} (Skor PM: ${usc.finalScore.toFixed(2)})`);
      setXlsxCell(doc, sd, rc, `F${r}`, u.kkScope);
    });
  });

  // 2. Update KKE 1 SASTRA dari Biro Renkeu (u02) / unit aktif
  const renkeuData = getSatkerData('u02');
  syncK1Cascade(renkeuData);
  syncK1Cascade(activeData);
  const k1Rows = flattenK1Indicators((renkeuData.komponen1?.kk1_1?.length ? renkeuData.komponen1.kk1_1 : activeData.komponen1?.kk1_1) || [], 'kk1_1');
  await editSheetByName('KKE 1 SASTRA', (doc, sd, rc) => {
    let lastS = -1;
    k1Rows.slice(0, 52).forEach((row, idx) => {
      const r = 10 + idx;
      if (row._si !== lastS) {
        setXlsxCell(doc, sd, rc, `A${r}`, row._si + 1, true);
        setXlsxCell(doc, sd, rc, `B${r}`, row.sasaranStrategis || row.sasaran || '');
        lastS = row._si;
      }
      setXlsxCell(doc, sd, rc, `C${r}`, row.indikator || '');
      setXlsxCell(doc, sd, rc, `D${r}`, row.target || '');
      setXlsxCell(doc, sd, rc, `E${r}`, row.satuan || '');
      setXlsxCell(doc, sd, rc, `F${r}`, row.sasaranTepat === 'Tidak' ? 'T' : 'Y');
      setXlsxCell(doc, sd, rc, `K${r}`, row.indikatorTepat === 'Tidak' ? 'T' : 'Y');
      setXlsxCell(doc, sd, rc, `P${r}`, row.targetBaik === 'Tidak' ? 'T' : 'Y');
      if (row.sasaranTepat === 'Tidak') {
        setXlsxCell(doc, sd, rc, `G${r}`, row.klusterAoi || '');
        setXlsxCell(doc, sd, rc, `H${r}`, row.uraianAoi || '');
        setXlsxCell(doc, sd, rc, `I${r}`, row.klusterPenyebab || '');
        setXlsxCell(doc, sd, rc, `J${r}`, row.uraianPenyebab || '');
      }
    });
  });

  // 2B. Update KKE 2.1 SASPRO, KKE 2.2 SASKEG, KKE 2.3 SAS RO
  const k21Flat = flattenK1Indicators((renkeuData.komponen1?.kk2_1?.length ? renkeuData.komponen1.kk2_1 : activeData.komponen1?.kk2_1) || [], 'kk2_1');
  if (k21Flat.length > 0) {
    await editSheetByName('KKE 2.1 SASPRO', (doc, sd, rc) => {
      let lastS = -1, lastP = -1;
      k21Flat.forEach((row, idx) => {
        const r = 11 + idx;
        if (row._si !== lastS) {
          setXlsxCell(doc, sd, rc, `A${r}`, row._si + 1, true);
          setXlsxCell(doc, sd, rc, `B${r}`, row.sasaranStrategis || '');
          lastS = row._si;
          lastP = -1;
        }
        if (row._pi !== lastP) {
          setXlsxCell(doc, sd, rc, `C${r}`, row._pi + 1, true);
          setXlsxCell(doc, sd, rc, `D${r}`, row.namaProgram || '');
          setXlsxCell(doc, sd, rc, `E${r}`, row.sasaranProgram || '');
          lastP = row._pi;
        }
        setXlsxCell(doc, sd, rc, `F${r}`, row.indikator || '');
        setXlsxCell(doc, sd, rc, `G${r}`, row.target || '');
        setXlsxCell(doc, sd, rc, `H${r}`, row.satuan || '');
        setXlsxCell(doc, sd, rc, `I${r}`, row.keterkaitan === 'Tidak' ? 'T' : 'Y');
        setXlsxCell(doc, sd, rc, `N${r}`, row.sasaranTepat === 'Tidak' ? 'T' : 'Y');
        setXlsxCell(doc, sd, rc, `S${r}`, row.indikatorTepat === 'Tidak' ? 'T' : 'Y');
        setXlsxCell(doc, sd, rc, `X${r}`, row.targetBaik === 'Tidak' ? 'T' : 'Y');
      });
    });
  }

  const k22Flat = flattenK1Indicators((renkeuData.komponen1?.kk2_2?.length ? renkeuData.komponen1.kk2_2 : activeData.komponen1?.kk2_2) || [], 'kk2_2');
  if (k22Flat.length > 0) {
    await editSheetByName('KKE 2.2 SASKEG', (doc, sd, rc) => {
      let lastS = -1, lastP = -1, lastK = -1;
      k22Flat.forEach((row, idx) => {
        const r = 11 + idx;
        if (row._si !== lastS) {
          setXlsxCell(doc, sd, rc, `A${r}`, row._si + 1, true);
          setXlsxCell(doc, sd, rc, `B${r}`, row.sasaranStrategis || '');
          lastS = row._si; lastP = -1; lastK = -1;
        }
        if (row._pi !== lastP) {
          setXlsxCell(doc, sd, rc, `C${r}`, row._pi + 1, true);
          setXlsxCell(doc, sd, rc, `D${r}`, row.namaProgram || '');
          setXlsxCell(doc, sd, rc, `E${r}`, row.sasaranProgram || '');
          lastP = row._pi; lastK = -1;
        }
        if (row._ki !== lastK) {
          setXlsxCell(doc, sd, rc, `F${r}`, row._ki + 1, true);
          setXlsxCell(doc, sd, rc, `G${r}`, row.unitKerja || '');
          setXlsxCell(doc, sd, rc, `H${r}`, row.namaKegiatan || '');
          setXlsxCell(doc, sd, rc, `I${r}`, row.sasaranKegiatan || '');
          lastK = row._ki;
        }
        setXlsxCell(doc, sd, rc, `J${r}`, row.indikator || '');
        setXlsxCell(doc, sd, rc, `K${r}`, row.target || '');
        setXlsxCell(doc, sd, rc, `L${r}`, row.satuan || '');
        setXlsxCell(doc, sd, rc, `M${r}`, row.keterkaitan === 'Tidak' ? 'T' : 'Y');
        setXlsxCell(doc, sd, rc, `R${r}`, row.sasaranTepat === 'Tidak' ? 'T' : 'Y');
        setXlsxCell(doc, sd, rc, `W${r}`, row.indikatorTepat === 'Tidak' ? 'T' : 'Y');
        setXlsxCell(doc, sd, rc, `AB${r}`, row.targetBaik === 'Tidak' ? 'T' : 'Y');
      });
    });
  }

  const k23Flat = flattenK1Indicators((renkeuData.komponen1?.kk2_3?.length ? renkeuData.komponen1.kk2_3 : activeData.komponen1?.kk2_3) || [], 'kk2_3');
  if (k23Flat.length > 0) {
    await editSheetByName('KKE 2.3 SAS RO', (doc, sd, rc) => {
      let lastS = -1, lastP = -1, lastK = -1, lastR = -1;
      k23Flat.forEach((row, idx) => {
        const r = 11 + idx;
        if (row._si !== lastS) {
          setXlsxCell(doc, sd, rc, `A${r}`, row._si + 1, true);
          setXlsxCell(doc, sd, rc, `B${r}`, row.sasaranStrategis || '');
          lastS = row._si; lastP = -1; lastK = -1; lastR = -1;
        }
        if (row._pi !== lastP) {
          setXlsxCell(doc, sd, rc, `C${r}`, row._pi + 1, true);
          setXlsxCell(doc, sd, rc, `D${r}`, row.namaProgram || '');
          setXlsxCell(doc, sd, rc, `E${r}`, row.sasaranProgram || '');
          lastP = row._pi; lastK = -1; lastR = -1;
        }
        if (row._ki !== lastK) {
          setXlsxCell(doc, sd, rc, `F${r}`, row._ki + 1, true);
          setXlsxCell(doc, sd, rc, `G${r}`, row.unitKerja || '');
          setXlsxCell(doc, sd, rc, `H${r}`, row.namaKegiatan || '');
          setXlsxCell(doc, sd, rc, `I${r}`, row.sasaranKegiatan || '');
          lastK = row._ki; lastR = -1;
        }
        if (row._ri !== lastR) {
          setXlsxCell(doc, sd, rc, `J${r}`, row._ri + 1, true);
          setXlsxCell(doc, sd, rc, `K${r}`, row.rincianOutput || '');
          lastR = row._ri;
        }
        setXlsxCell(doc, sd, rc, `L${r}`, row.indikator || '');
        setXlsxCell(doc, sd, rc, `M${r}`, row.target || '');
        setXlsxCell(doc, sd, rc, `N${r}`, row.satuan || '');
        setXlsxCell(doc, sd, rc, `O${r}`, row.keterkaitan === 'Tidak' ? 'T' : 'Y');
        setXlsxCell(doc, sd, rc, `T${r}`, row.indikatorTepat === 'Tidak' ? 'T' : 'Y');
        setXlsxCell(doc, sd, rc, `Y${r}`, row.targetBaik === 'Tidak' ? 'T' : 'Y');
      });
    });
  }

  const buildUraianWithEvidence = (entry) => {
    let txt = entry.uraian || '';
    const files = entry.files || [];
    if (files.length > 0) {
      const links = files.map(f => f.driveUrl ? `${f.renamedName} (${f.driveUrl})` : f.renamedName).join('\n');
      txt = (txt ? txt + '\n\n' : '') + 'Bukti Dukung GDrive Ortala:\n' + links;
    }
    return txt;
  };

  // 3. Update KK3.1 untuk 14 unit kerja pelaksana KK 3.1 (termasuk header unit di baris 4)
  await editSheetByName('KK3.1', (doc, sd, rc) => {
    SATKER_LIST.filter(u => Boolean(u.kk3_1Col)).forEach(u => {
      const ud = getSatkerData(u.id);
      const baseIdx = colToNum(u.kk3_1Col);
      const cUraian = numToCol(baseIdx);
      const cGrade = numToCol(baseIdx + 1);
      const cKlAoi = numToCol(baseIdx + 2);
      const cUrAoi = numToCol(baseIdx + 3);
      const cKlPen = numToCol(baseIdx + 4);
      const cUrPen = numToCol(baseIdx + 5);

      setXlsxCell(doc, sd, rc, `${cUraian}4`, u.name.replace(/^\d+\.\s*/, ''));

      SUBUNSUR_LIST.forEach(su => {
        const entry = ud.komponen2?.kk3_1?.[su.id];
        const rows = EXCEL_PARAM_ROWS.kk3_1[su.id] || [];
        if (!entry) return;
        const effGrade = entry.gradePk || entry.grade || '';
        const uraianText = buildUraianWithEvidence(entry);
        rows.forEach((rNum, pIdx) => {
          if (uraianText && pIdx === 0) setXlsxCell(doc, sd, rc, `${cUraian}${rNum}`, uraianText);
          if (effGrade) setXlsxCell(doc, sd, rc, `${cGrade}${rNum}`, effGrade);
          if (effGrade && effGrade !== 'A') {
            if (entry.klusterAoi) setXlsxCell(doc, sd, rc, `${cKlAoi}${rNum}`, entry.klusterAoi);
            if (entry.uraianAoi) setXlsxCell(doc, sd, rc, `${cUrAoi}${rNum}`, entry.uraianAoi);
            if (entry.klusterPenyebab) setXlsxCell(doc, sd, rc, `${cKlPen}${rNum}`, entry.klusterPenyebab);
            if (entry.uraianPenyebab) setXlsxCell(doc, sd, rc, `${cUrPen}${rNum}`, entry.uraianPenyebab);
          }
        });
      });
    });
  });

  // 4. Update KK3.2 (Biro Renkeu u02), KK3.3 (BSDMU u03), KK3.4 (Inspektorat u15)
  const injectSingleSheetKk3 = async (sheetName, unitId, kkKey) => {
    const ud = getSatkerData(unitId);
    await editSheetByName(sheetName, (doc, sd, rc) => {
      SUBUNSUR_LIST.forEach(su => {
        const entry = ud.komponen2?.[kkKey]?.[su.id];
        const rows = EXCEL_PARAM_ROWS[kkKey][su.id] || [];
        if (!entry) return;
        const effGrade = entry.gradePk || entry.grade || '';
        const uraianText = buildUraianWithEvidence(entry);
        rows.forEach((rNum, pIdx) => {
          if (uraianText && pIdx === 0) setXlsxCell(doc, sd, rc, `L${rNum}`, uraianText);
          if (effGrade) setXlsxCell(doc, sd, rc, `M${rNum}`, effGrade);
          if (effGrade && effGrade !== 'A') {
            if (entry.klusterAoi) setXlsxCell(doc, sd, rc, `N${rNum}`, entry.klusterAoi);
            if (entry.uraianAoi) setXlsxCell(doc, sd, rc, `O${rNum}`, entry.uraianAoi);
            if (entry.klusterPenyebab) setXlsxCell(doc, sd, rc, `P${rNum}`, entry.klusterPenyebab);
            if (entry.uraianPenyebab) setXlsxCell(doc, sd, rc, `Q${rNum}`, entry.uraianPenyebab);
          }
        });
      });
    });
  };

  await injectSingleSheetKk3('KK3.2', 'u02', 'kk3_2');
  await injectSingleSheetKk3('KK3.3', 'u03', 'kk3_3');
  await injectSingleSheetKk3('KK3.4', 'u15', 'kk3_4');

  // 5. Update KK 6 (Renkeu u02), KK 7 (BSDMU u03), KK 8 (Inspektorat u15) sesuai koordinat KK PM manual.xlsx
  const numToGrade = (val) => ({ '5': 'A', '4': 'B', '3': 'C', '2': 'D', '1': 'E' }[String(val)] || '');
  const c3Renkeu = getSatkerData('u02').komponen3 || {};
  const c3Bsdmu = getSatkerData('u03').komponen3 || {};
  const c3Itjen = getSatkerData('u15').komponen3 || {};

  await editSheetByName('KK 6', (doc, sd, rc) => {
    const g = numToGrade(c3Renkeu.opiniBpk);
    if (g) setXlsxCell(doc, sd, rc, 'E31', g);
    if (c3Renkeu.kk6Notes) setXlsxCell(doc, sd, rc, 'A29', 'Simpulan: ' + c3Renkeu.kk6Notes);
  });
  await editSheetByName('KK 7', (doc, sd, rc) => {
    const g = numToGrade(c3Bsdmu.asetKondisi);
    if (g) setXlsxCell(doc, sd, rc, 'E41', g);
    if (c3Bsdmu.kk7Notes) setXlsxCell(doc, sd, rc, 'A39', 'Simpulan: ' + c3Bsdmu.kk7Notes);
  });
  await editSheetByName('KK 8', (doc, sd, rc) => {
    const g = numToGrade(c3Itjen.ketaatanLevel);
    if (g) setXlsxCell(doc, sd, rc, 'H35', g);
    setXlsxCell(doc, sd, rc, 'H36', 'Tidak');
    if (c3Itjen.kk89Notes) setXlsxCell(doc, sd, rc, 'A32', 'Simpulan: ' + c3Itjen.kk89Notes);
  });

  // 6. Aktifkan fullCalcOnLoad di xl/workbook.xml agar semua rumus KKLEAD menghitung ulang saat dibuka
  const wbFile = zip.file('xl/workbook.xml');
  if (wbFile) {
    let wbXml = await wbFile.async('string');
    if (wbXml.includes('<calcPr')) {
      wbXml = wbXml.replace(/<calcPr\b[^>]*\/>/, '<calcPr calcId="191029" fullCalcOnLoad="1"/>');
    } else {
      wbXml = wbXml.replace('</workbook>', '<calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>');
    }
    zip.file('xl/workbook.xml', wbXml);
  }

  const outBlob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
  const url = URL.createObjectURL(outBlob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Hasil_PM_SPIP_Perpusnas_2026_Official.xlsx`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('Master Template Official (.xlsx) dengan data & rumus BPKP berhasil diunduh!');
}

async function handleOfficialExcelExport() {
  exportMasterTemplateWorkbook();
}

