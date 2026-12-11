'use strict';

// =====================================================================
// 4. SCORE CALCULATION ENGINE & K1 HIERARCHY HELPERS
// =====================================================================
function formatTargetId(raw) {
  const s = String(raw ?? '').trim();
  if (!s) return '';
  if (!/^-?[\d.,\s]+$/.test(s)) return s;
  const clean = s.replace(/\s+/g, '');
  const sign = clean.startsWith('-') ? '-' : '';
  const body = sign ? clean.slice(1) : clean;
  if (!body) return s;

  let intPart = '';
  let fracPart = null;

  if (body.includes(',')) {
    const idx = body.indexOf(',');
    intPart = body.slice(0, idx).replace(/\./g, '');
    fracPart = body.slice(idx + 1).replace(/[.,]/g, '');
  } else {
    const parts = body.split('.');
    if (parts.length === 1) {
      intPart = parts[0];
    } else if (parts.length === 2 && parts[1].length > 0 && parts[1].length <= 2) {
      intPart = parts[0];
      fracPart = parts[1];
    } else if (parts.slice(1).every(p => p.length === 3)) {
      intPart = parts.join('');
    } else {
      intPart = parts.slice(0, -1).join('');
      fracPart = parts[parts.length - 1];
    }
  }

  if (!/^\d+$/.test(intPart)) return s;
  const formattedInt = intPart.replace(/^0+(?=\d)/, '').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return fracPart !== null && fracPart !== ''
    ? `${sign}${formattedInt},${fracPart}`
    : `${sign}${formattedInt}`;
}

function parseIndonesianNumber(raw) {
  const s = String(raw ?? '').trim();
  if (!s || !/^-?[\d.,\s]+$/.test(s)) return NaN;
  const clean = s.replace(/\s+/g, '');
  if (clean.includes(',')) {
    return parseFloat(clean.replace(/\./g, '').replace(',', '.'));
  }
  const parts = clean.split('.');
  if (parts.length === 2 && parts[1].length <= 2) {
    return parseFloat(clean);
  }
  return parseFloat(clean.replace(/\./g, ''));
}

function formatAllK1Targets(d) {
  if (!d) return;
  const fmtInd = (ind) => {
    if (!ind) return;
    if (ind.target !== undefined && ind.target !== '') ind.target = formatTargetId(ind.target);
    if (ind.realisasi !== undefined && ind.realisasi !== '') ind.realisasi = formatTargetId(ind.realisasi);
  };
  if (d.komponen1) {
    (d.komponen1.kk1_1 || []).forEach(s => (s.indikators || []).forEach(fmtInd));
    (d.komponen1.kk2_1 || []).forEach(s => (s.programs || []).forEach(p => (p.indikators || []).forEach(fmtInd)));
    (d.komponen1.kk2_2 || []).forEach(s => (s.programs || []).forEach(p => (p.kegiatans || []).forEach(k => (k.indikators || []).forEach(fmtInd))));
    (d.komponen1.kk2_3 || []).forEach(s => (s.programs || []).forEach(p => (p.kegiatans || []).forEach(k => (k.ros || []).forEach(ro => (ro.indikators || []).forEach(fmtInd)))));
  }
  if (d.komponen3) {
    (d.komponen3.kk5_1a || []).forEach(s => (s.indikators || []).forEach(fmtInd));
    (d.komponen3.kk5_1b || []).forEach(s => (s.programs || []).forEach(p => (p.indikators || []).forEach(fmtInd)));
    (d.komponen3.kk5_2 || []).forEach(s => (s.programs || []).forEach(p => (p.kegiatans || []).forEach(k => (k.indikators || []).forEach(fmtInd))));
  }
}

function getK5CritDefs(k5Key) {
  if (k5Key === 'kk5_1a') {
    return [
      { field: 'sasaranTepat', label: 'Sasaran Strategis Tepat', tip: 'Sasaran Strategis K/L telah dirumuskan secara tepat dan berorientasi hasil (sesuai KK 1.1).' },
      { field: 'ikTepat', label: 'IK Tepat & Baik', tip: 'Indikator Kinerja Utama tepat, relevan, dan dapat diukur secara periodik.' },
      { field: 'dataAndal', label: 'Data Andal', tip: 'Data capaian realisasi kinerja didukung dokumen sah (LKjIP/laporan resmi) dan dapat diverifikasi.' }
    ];
  }
  if (k5Key === 'kk5_1b') {
    return [
      { field: 'relevan', label: 'Relevan Mencapai Sastra K/L', tip: 'Sasaran Program selaras dan mendukung langsung pencapaian Sasaran Strategis K/L.' },
      { field: 'sasproTepat', label: 'Sasaran Program Tepat', tip: 'Rumusan Sasaran Program berorientasi hasil dan sesuai mandat Eselon I.' },
      { field: 'ikTepat', label: 'IK Tepat & Baik', tip: 'Indikator Kinerja Sasaran Program spesifik, terukur, dan relevan.' },
      { field: 'dataAndal', label: 'Data Andal', tip: 'Data capaian realisasi kinerja program didukung bukti sumber yang andal dan terverifikasi.' }
    ];
  }
  return [
    { field: 'relevan', label: 'Relevan Mencapai Saspro', tip: 'Sasaran Kegiatan relevan dan berkontribusi langsung terhadap pencapaian Sasaran Program.' },
    { field: 'ikTepat', label: 'IK Tepat', tip: 'Indikator Kinerja Kegiatan tepat dan mencerminkan keluaran (output) kegiatan unit kerja.' },
    { field: 'dataAndal', label: 'Data Andal', tip: 'Data realisasi capaian output didukung laporan kinerja / bukti dukung yang valid dan dapat diuji.' }
  ];
}

function createK5Indikator(k5Key) {
  const base = {
    _uid: genK1Uid('i5'),
    indikator: '',
    satuan: '',
    target: '',
    realisasi: '',
    polaritas: '0',
    sumber: '',
    ikTepat: 'Ya',
    dataAndal: 'Ya'
  };
  if (k5Key === 'kk5_1a') {
    base.sasaranTepat = 'Ya';
  } else if (k5Key === 'kk5_1b') {
    base.relevan = 'Ya';
    base.sasproTepat = 'Ya';
  } else {
    base.relevan = 'Ya';
  }
  return base;
}

function createK5TreeNode(k5Key, level) {
  if (k5Key === 'kk5_1a') {
    if (level === 'sastra') return { _uid: genK1Uid('s51a'), sasaranStrategis: '', collapsed: false, indikators: [createK5Indikator('kk5_1a')] };
  } else if (k5Key === 'kk5_1b') {
    if (level === 'sastra') return { _uid: genK1Uid('s51b'), sasaranStrategis: '', collapsed: false, programs: [createK5TreeNode('kk5_1b', 'program')] };
    if (level === 'program') return { _uid: genK1Uid('p51b'), namaProgram: '', sasaranProgram: '', indikators: [createK5Indikator('kk5_1b')] };
  } else if (k5Key === 'kk5_2') {
    if (level === 'sastra') return { _uid: genK1Uid('s52'), sasaranStrategis: '', collapsed: false, programs: [createK5TreeNode('kk5_2', 'program')] };
    if (level === 'program') return { _uid: genK1Uid('p52'), namaProgram: '', sasaranProgram: '', kegiatans: [createK5TreeNode('kk5_2', 'kegiatan')] };
    if (level === 'kegiatan') return { _uid: genK1Uid('k52'), unitKerja: getActiveUnitNameShort(), namaKegiatan: '', sasaranKegiatan: '', indikators: [createK5Indikator('kk5_2')] };
  }
  return createK5Indikator(k5Key);
}

function syncK5Cascade(d, targetSub) {
  if (!d || !d.komponen1 || !d.komponen3) return 0;
  syncK1Cascade(d);

  const matchInd = (oldList, srcInd) => {
    if (!Array.isArray(oldList)) return null;
    return oldList.find(x => (srcInd._uid && x._sourceId === srcInd._uid) || (srcInd.indikator && x.indikator === srcInd.indikator)) || null;
  };
  const keepManual = (oldList, syncedIds) => (Array.isArray(oldList) ? oldList.filter(x => !x._sourceId && !syncedIds.has(x._uid)) : []);

  let syncedCount = 0;

  // 1. KK 1.1 -> KK 5.1 A (Outcome Sasaran Strategis K/L)
  if (!targetSub || targetSub === 'kk5_1a') {
    const old51a = Array.isArray(d.komponen3.kk5_1a) ? d.komponen3.kk5_1a : [];
    const usedS = new Set();
    const syncedS = (d.komponen1.kk1_1 || []).map((s11, si) => {
      const oldS = old51a.find(x => (s11._uid && x._sourceId === s11._uid) || (s11.sasaranStrategis && x.sasaranStrategis === s11.sasaranStrategis));
      if (oldS) usedS.add(oldS._uid);
      const usedI = new Set();
      const syncedI = (s11.indikators || []).map((ind) => {
        if (!ind._uid) ind._uid = genK1Uid('i11');
        const oldI = matchInd(oldS?.indikators, ind);
        if (oldI) usedI.add(oldI._uid);
        syncedCount++;
        return {
          _uid: oldI?._uid || genK1Uid('i51a'),
          _sourceId: ind._uid,
          indikator: ind.indikator || '',
          satuan: ind.satuan || '',
          sasaranTepat: oldI?.sasaranTepat || ind.sasaranTepat || 'Ya',
          ikTepat: oldI?.ikTepat || ind.indikatorTepat || 'Ya',
          dataAndal: oldI?.dataAndal || 'Ya',
          target: oldI && oldI.target !== '' ? oldI.target : (ind.target || ''),
          realisasi: oldI?.realisasi || '',
          polaritas: oldI?.polaritas || '0',
          sumber: oldI?.sumber || ''
        };
      });
      return {
        _uid: oldS?._uid || genK1Uid('s51a'),
        _sourceId: s11._uid,
        sasaranStrategis: s11.sasaranStrategis || `(Sasaran Strategis #${si + 1})`,
        collapsed: oldS ? Boolean(oldS.collapsed) : false,
        indikators: syncedI.concat(keepManual(oldS?.indikators, usedI))
      };
    });
    d.komponen3.kk5_1a = syncedS.concat(keepManual(old51a, usedS));
  }

  // 2. KK 2.1 -> KK 5.1 B (Outcome Sasaran Program / Satker)
  if (!targetSub || targetSub === 'kk5_1b') {
    const old51b = Array.isArray(d.komponen3.kk5_1b) ? d.komponen3.kk5_1b : [];
    const usedS = new Set();
    const syncedS = (d.komponen1.kk2_1 || []).map((s21, si) => {
      const oldS = old51b.find(x => (s21._uid && x._sourceId === s21._uid) || (s21.sasaranStrategis && x.sasaranStrategis === s21.sasaranStrategis));
      if (oldS) usedS.add(oldS._uid);
      const usedP = new Set();
      const syncedP = (s21.programs || []).map((p21) => {
        const oldP = (oldS?.programs || []).find(x => (p21._uid && x._sourceId === p21._uid) || (p21.sasaranProgram && x.sasaranProgram === p21.sasaranProgram));
        if (oldP) usedP.add(oldP._uid);
        const usedI = new Set();
        const syncedI = (p21.indikators || []).map((ind) => {
          if (!ind._uid) ind._uid = genK1Uid('i21');
          const oldI = matchInd(oldP?.indikators, ind);
          if (oldI) usedI.add(oldI._uid);
          syncedCount++;
          return {
            _uid: oldI?._uid || genK1Uid('i51b'),
            _sourceId: ind._uid,
            indikator: ind.indikator || '',
            satuan: ind.satuan || '',
            relevan: oldI?.relevan || ind.keterkaitan || 'Ya',
            sasproTepat: oldI?.sasproTepat || ind.sasaranTepat || 'Ya',
            ikTepat: oldI?.ikTepat || ind.indikatorTepat || 'Ya',
            dataAndal: oldI?.dataAndal || 'Ya',
            target: oldI && oldI.target !== '' ? oldI.target : (ind.target || ''),
            realisasi: oldI?.realisasi || '',
            polaritas: oldI?.polaritas || '0',
            sumber: oldI?.sumber || ''
          };
        });
        return {
          _uid: oldP?._uid || genK1Uid('p51b'),
          _sourceId: p21._uid,
          namaProgram: p21.namaProgram || '',
          sasaranProgram: p21.sasaranProgram || '',
          indikators: syncedI.concat(keepManual(oldP?.indikators, usedI))
        };
      });
      return {
        _uid: oldS?._uid || genK1Uid('s51b'),
        _sourceId: s21._uid,
        sasaranStrategis: s21.sasaranStrategis || `(Sasaran Strategis #${si + 1})`,
        collapsed: oldS ? Boolean(oldS.collapsed) : false,
        programs: syncedP.concat(keepManual(oldS?.programs, usedP))
      };
    });
    d.komponen3.kk5_1b = syncedS.concat(keepManual(old51b, usedS));
  }

  // 3. KK 2.2 -> KK 5.2 (Output Sasaran Kegiatan)
  if (!targetSub || targetSub === 'kk5_2') {
    const old52 = Array.isArray(d.komponen3.kk5_2) ? d.komponen3.kk5_2 : [];
    const usedS = new Set();
    const syncedS = (d.komponen1.kk2_2 || []).map((s22, si) => {
      const oldS = old52.find(x => (s22._uid && x._sourceId === s22._uid) || (s22.sasaranStrategis && x.sasaranStrategis === s22.sasaranStrategis));
      if (oldS) usedS.add(oldS._uid);
      const usedP = new Set();
      const syncedP = (s22.programs || []).map((p22) => {
        const oldP = (oldS?.programs || []).find(x => (p22._uid && x._sourceId === p22._uid) || (p22.sasaranProgram && x.sasaranProgram === p22.sasaranProgram));
        if (oldP) usedP.add(oldP._uid);
        const usedK = new Set();
        const syncedK = (p22.kegiatans || []).map((k22) => {
          const oldK = (oldP?.kegiatans || []).find(x => (k22._uid && x._sourceId === k22._uid) || (k22.sasaranKegiatan && x.sasaranKegiatan === k22.sasaranKegiatan));
          if (oldK) usedK.add(oldK._uid);
          const usedI = new Set();
          const syncedI = (k22.indikators || []).map((ind) => {
            if (!ind._uid) ind._uid = genK1Uid('i22');
            const oldI = matchInd(oldK?.indikators, ind);
            if (oldI) usedI.add(oldI._uid);
            syncedCount++;
            return {
              _uid: oldI?._uid || genK1Uid('i52'),
              _sourceId: ind._uid,
              indikator: ind.indikator || '',
              satuan: ind.satuan || '',
              relevan: oldI?.relevan || ind.keterkaitan || 'Ya',
              ikTepat: oldI?.ikTepat || ind.indikatorTepat || 'Ya',
              dataAndal: oldI?.dataAndal || 'Ya',
              target: oldI && oldI.target !== '' ? oldI.target : (ind.target || ''),
              realisasi: oldI?.realisasi || '',
              polaritas: oldI?.polaritas || '0',
              sumber: oldI?.sumber || ''
            };
          });
          return {
            _uid: oldK?._uid || genK1Uid('k52'),
            _sourceId: k22._uid,
            unitKerja: k22.unitKerja || '',
            namaKegiatan: k22.namaKegiatan || '',
            sasaranKegiatan: k22.sasaranKegiatan || '',
            indikators: syncedI.concat(keepManual(oldK?.indikators, usedI))
          };
        });
        return {
          _uid: oldP?._uid || genK1Uid('p52'),
          _sourceId: p22._uid,
          namaProgram: p22.namaProgram || '',
          sasaranProgram: p22.sasaranProgram || '',
          kegiatans: syncedK.concat(keepManual(oldP?.kegiatans, usedK))
        };
      });
      return {
        _uid: oldS?._uid || genK1Uid('s52'),
        _sourceId: s22._uid,
        sasaranStrategis: s22.sasaranStrategis || `(Sasaran Strategis #${si + 1})`,
        collapsed: oldS ? Boolean(oldS.collapsed) : false,
        programs: syncedP.concat(keepManual(oldS?.programs, usedP))
      };
    });
    d.komponen3.kk5_2 = syncedS.concat(keepManual(old52, usedS));
  }

  return syncedCount;
}

function calcK5Indikator(ind, k5Key) {
  const critDefs = getK5CritDefs(k5Key);
  const allYes = critDefs.every(c => ind[c.field] === 'Ya');
  const simpulan = allYes ? 'Ya' : 'Tidak';

  const tRaw = String(ind.target || '').trim();
  const rRaw = String(ind.realisasi || '').trim();
  if (!tRaw || !rRaw) {
    return { simpulan, pct: null, finalPct: null };
  }

  const tNum = parseIndonesianNumber(tRaw);
  const rNum = parseIndonesianNumber(rRaw);
  let pct = 0;
  if (!isNaN(tNum) && !isNaN(rNum) && tNum !== 0) {
    const rawPct = String(ind.polaritas) === '1'
      ? ((tNum - (rNum - tNum)) / tNum) * 100
      : (rNum / tNum) * 100;
    pct = Math.max(0, Math.min(120, rawPct));
  } else {
    // Non-numerik (mis. WTP vs WTP)
    pct = rRaw.toUpperCase().startsWith(tRaw.toUpperCase()) ? 100 : 0;
  }

  const finalPct = simpulan === 'Ya' ? pct : 0;
  return { simpulan, pct, finalPct };
}

function flattenK5Indicators(d, k5Key) {
  const flat = [];
  if (!d || !d.komponen3) return flat;
  if (k5Key === 'kk5_1a') {
    (d.komponen3.kk5_1a || []).forEach((s, si) => {
      (s.indikators || []).forEach((ind, ii) => {
        flat.push(Object.assign({}, ind, { _si: si, _ii: ii, sasaranStrategis: s.sasaranStrategis }));
      });
    });
  } else if (k5Key === 'kk5_1b') {
    (d.komponen3.kk5_1b || []).forEach((s, si) => {
      (s.programs || []).forEach((p, pi) => {
        (p.indikators || []).forEach((ind, ii) => {
          flat.push(Object.assign({}, ind, { _si: si, _pi: pi, _ii: ii, sasaranStrategis: s.sasaranStrategis, namaProgram: p.namaProgram, sasaranProgram: p.sasaranProgram }));
        });
      });
    });
  } else {
    (d.komponen3.kk5_2 || []).forEach((s, si) => {
      (s.programs || []).forEach((p, pi) => {
        (p.kegiatans || []).forEach((k, ki) => {
          (k.indikators || []).forEach((ind, ii) => {
            flat.push(Object.assign({}, ind, { _si: si, _pi: pi, _ki: ki, _ii: ii, sasaranStrategis: s.sasaranStrategis, namaProgram: p.namaProgram, sasaranProgram: p.sasaranProgram, unitKerja: k.unitKerja, namaKegiatan: k.namaKegiatan, sasaranKegiatan: k.sasaranKegiatan }));
          });
        });
      });
    });
  }
  return flat;
}

function calcK5Sheet(d, k5Key) {
  const flat = flattenK5Indicators(d, k5Key);
  let sum = 0;
  let filled = 0;
  flat.forEach(ind => {
    const res = calcK5Indikator(ind, k5Key);
    if (res.finalPct !== null) {
      sum += res.finalPct;
      filled++;
    }
  });
  if (filled === 0) return { avgPct: null, grade: '-', score: 0, filledCount: 0, totalCount: flat.length };
  const avgPct = sum / filled;
  let grade = 'E', score = 1;
  if (avgPct >= 90) { grade = 'A'; score = 5; }
  else if (avgPct >= 70) { grade = 'B'; score = 4; }
  else if (avgPct >= 50) { grade = 'C'; score = 3; }
  else if (avgPct >= 30) { grade = 'D'; score = 2; }
  return { avgPct, grade, score, filledCount: filled, totalCount: flat.length };
}

function createK1Indikator(kkKey) {
  return {
    indikator: '',
    target: '',
    satuan: '',
    keterkaitan: 'Ya',
    sasaranTepat: 'Ya',
    indikatorTepat: 'Ya',
    targetBaik: 'Ya',
    klusterAoi: '',
    uraianAoi: '',
    klusterPenyebab: '',
    uraianPenyebab: ''
  };
}

function getActiveUnitNameShort() {
  const sat = SATKER_LIST.find(s => s.id === state.activeSatkerId);
  return sat ? sat.name.replace(/^\d+\.\s*/, '') : '';
}

function genK1Uid(prefix) {
  return (prefix || 'k1') + '-' + Math.random().toString(36).slice(2, 9);
}

function createK1TreeNode(kkKey, level) {
  if (kkKey === 'kk1_1') {
    if (level === 'sastra') return { _uid: genK1Uid('s11'), sasaranStrategis: '', collapsed: false, indikators: [createK1Indikator('kk1_1')] };
  } else if (kkKey === 'kk2_1') {
    if (level === 'sastra') return { _uid: genK1Uid('ss'), sasaranStrategis: '', collapsed: false, programs: [] };
    if (level === 'program') return { _uid: genK1Uid('sp'), namaProgram: '', sasaranProgram: '', indikators: [createK1Indikator('kk2_1')] };
  } else if (kkKey === 'kk2_2') {
    if (level === 'sastra') return { _uid: genK1Uid('ss'), sasaranStrategis: '', collapsed: false, programs: [] };
    if (level === 'program') return { _uid: genK1Uid('sp'), namaProgram: '', sasaranProgram: '', kegiatans: [] };
    if (level === 'kegiatan') return { _uid: genK1Uid('kg'), unitKerja: getActiveUnitNameShort(), namaKegiatan: '', sasaranKegiatan: '', indikators: [createK1Indikator('kk2_2')] };
  } else if (kkKey === 'kk2_3') {
    if (level === 'sastra') return { _uid: genK1Uid('ss'), sasaranStrategis: '', collapsed: false, programs: [] };
    if (level === 'program') return { _uid: genK1Uid('sp'), namaProgram: '', sasaranProgram: '', kegiatans: [] };
    if (level === 'kegiatan') return { _uid: genK1Uid('kg'), unitKerja: getActiveUnitNameShort(), namaKegiatan: '', sasaranKegiatan: '', ros: [] };
    if (level === 'ro') return { _uid: genK1Uid('ro'), rincianOutput: '', indikators: [createK1Indikator('kk2_3')] };
  }
  return createK1Indikator(kkKey);
}

function syncK1Cascade(d) {
  if (!d || !d.komponen1) return;
  const k11 = normalizeK1Tree('kk1_1', d.komponen1.kk1_1);
  d.komponen1.kk1_1 = k11;
  let k21 = normalizeK1Tree('kk2_1', d.komponen1.kk2_1);
  let k22 = normalizeK1Tree('kk2_2', d.komponen1.kk2_2);
  let k23 = normalizeK1Tree('kk2_3', d.komponen1.kk2_3);

  // 1. Kumpulkan daftar Sasaran Strategis dari KK 1.1 (1 Sastra card = 1 parent di KK 2.1)
  const sastraSources = [];
  k11.forEach((sNode, idx) => {
    if (!sNode._uid) sNode._uid = genK1Uid('s11');
    const txt = String(sNode.sasaranStrategis || '').trim();
    sastraSources.push({
      sourceId: sNode._uid,
      text: txt || `(Sasaran Strategis #${idx + 1} belum diisi di KK 1.1)`
    });
  });

  // 2. Sinkronkan KK 1.1 -> KK 2.1 (Sastra)
  const used21 = new Set();
  k21 = sastraSources.map(src => {
    let match = k21.find((n, i) => !used21.has(i) && (n._sourceId === src.sourceId || (n.sasaranStrategis && n.sasaranStrategis.trim().toLowerCase() === src.text.toLowerCase())));
    if (match) {
      used21.add(k21.indexOf(match));
      if (!match._uid) match._uid = genK1Uid('ss');
      match._sourceId = src.sourceId;
      match.sasaranStrategis = src.text;
      (match.programs || []).forEach(p => { if (!p._uid) p._uid = genK1Uid('sp'); });
      return match;
    }
    return { _uid: genK1Uid('ss'), _sourceId: src.sourceId, sasaranStrategis: src.text, collapsed: false, programs: [] };
  });

  // 3. Sinkronkan KK 2.1 -> KK 2.2 (Sastra -> Saspro)
  k22 = k21.map(s21 => {
    const oldS = k22.find(x => x._sourceId === s21._uid || (x.sasaranStrategis && x.sasaranStrategis === s21.sasaranStrategis));
    const oldProgs = oldS ? (oldS.programs || []) : [];
    const syncedProgs = (s21.programs || []).map(p21 => {
      if (!p21._uid) p21._uid = genK1Uid('sp');
      const oldP = oldProgs.find(x => x._sourceId === p21._uid || (x.sasaranProgram && x.sasaranProgram === p21.sasaranProgram));
      const kegs = oldP ? (oldP.kegiatans || []) : [];
      kegs.forEach(k => { if (!k._uid) k._uid = genK1Uid('kg'); });
      return {
        _uid: oldP?._uid || genK1Uid('sp22'),
        _sourceId: p21._uid,
        namaProgram: p21.namaProgram || '',
        sasaranProgram: p21.sasaranProgram || '',
        kegiatans: kegs
      };
    });
    return {
      _uid: oldS?._uid || genK1Uid('ss22'),
      _sourceId: s21._uid,
      sasaranStrategis: s21.sasaranStrategis,
      collapsed: oldS ? Boolean(oldS.collapsed) : false,
      programs: syncedProgs
    };
  });

  // 4. Sinkronkan KK 2.2 -> KK 2.3 (Sastra -> Saspro -> Kegiatan)
  k23 = k22.map(s22 => {
    const oldS = k23.find(x => x._sourceId === s22._uid || (x.sasaranStrategis && x.sasaranStrategis === s22.sasaranStrategis));
    const oldProgs = oldS ? (oldS.programs || []) : [];
    const syncedProgs = (s22.programs || []).map(p22 => {
      const oldP = oldProgs.find(x => x._sourceId === p22._uid || (x.sasaranProgram && x.sasaranProgram === p22.sasaranProgram));
      const oldKegs = oldP ? (oldP.kegiatans || []) : [];
      const syncedKegs = (p22.kegiatans || []).map(k22Item => {
        if (!k22Item._uid) k22Item._uid = genK1Uid('kg');
        const oldK = oldKegs.find(x => x._sourceId === k22Item._uid || (x.sasaranKegiatan && x.sasaranKegiatan === k22Item.sasaranKegiatan));
        return {
          _uid: oldK?._uid || genK1Uid('kg23'),
          _sourceId: k22Item._uid,
          unitKerja: k22Item.unitKerja || '',
          namaKegiatan: k22Item.namaKegiatan || '',
          sasaranKegiatan: k22Item.sasaranKegiatan || '',
          ros: oldK ? (oldK.ros || []) : []
        };
      });
      return {
        _uid: oldP?._uid || genK1Uid('sp23'),
        _sourceId: p22._uid,
        namaProgram: p22.namaProgram || '',
        sasaranProgram: p22.sasaranProgram || '',
        kegiatans: syncedKegs
      };
    });
    return {
      _uid: oldS?._uid || genK1Uid('ss23'),
      _sourceId: s22._uid,
      sasaranStrategis: s22.sasaranStrategis,
      collapsed: oldS ? Boolean(oldS.collapsed) : false,
      programs: syncedProgs
    };
  });

  d.komponen1.kk2_1 = k21;
  d.komponen1.kk2_2 = k22;
  d.komponen1.kk2_3 = k23;
}

function normalizeK1Tree(kkKey, rawList) {
  if (!Array.isArray(rawList)) return [];
  if (kkKey === 'kk1_1') {
    // Migrasi otomatis bila kk1_1 masih format flat lama: gabungkan baris dengan sasaran identik
    const grouped = [];
    const byText = new Map();
    rawList.forEach(item => {
      if (item && Array.isArray(item.indikators)) {
        if (!item._uid) item._uid = genK1Uid('s11');
        grouped.push(item);
        return;
      }
      const txt = String(item?.sasaran || '').trim();
      const ind = Object.assign(createK1Indikator('kk1_1'), {
        indikator: item?.indikator || '',
        target: item?.target || '',
        satuan: item?.satuan || '',
        sasaranTepat: item?.sasaranTepat || 'Ya',
        indikatorTepat: item?.indikatorTepat || 'Ya',
        targetBaik: item?.targetBaik || 'Ya',
        klusterAoi: item?.klusterAoi || '',
        uraianAoi: item?.uraianAoi || '',
        klusterPenyebab: item?.klusterPenyebab || '',
        uraianPenyebab: item?.uraianPenyebab || ''
      });
      const key = txt ? txt.toLowerCase() : genK1Uid('empty');
      if (byText.has(key)) {
        byText.get(key).indikators.push(ind);
      } else {
        const node = { _uid: item?._uid || genK1Uid('s11'), sasaranStrategis: txt, collapsed: false, indikators: [ind] };
        byText.set(key, node);
        grouped.push(node);
      }
    });
    return grouped;
  }
  // Migrasi otomatis bila data lama masih berbentuk flat array
  return rawList.map(item => {
    if (item && Array.isArray(item.programs)) return item;
    const ind = Object.assign(createK1Indikator(kkKey), {
      indikator: item?.indikator || '',
      target: item?.target || '',
      satuan: item?.satuan || '',
      keterkaitan: item?.keterkaitan || 'Ya',
      sasaranTepat: item?.sasaranTepat || 'Ya',
      indikatorTepat: item?.indikatorTepat || 'Ya',
      targetBaik: item?.targetBaik || 'Ya',
      klusterAoi: item?.klusterAoi || '',
      uraianAoi: item?.uraianAoi || '',
      klusterPenyebab: item?.klusterPenyebab || '',
      uraianPenyebab: item?.uraianPenyebab || ''
    });
    if (kkKey === 'kk2_1') {
      return { _uid: genK1Uid('ss'), sasaranStrategis: item?.sasaran || '', collapsed: false, programs: [{ _uid: genK1Uid('sp'), namaProgram: '', sasaranProgram: item?.sasaran || '', indikators: [ind] }] };
    }
    if (kkKey === 'kk2_2') {
      return { _uid: genK1Uid('ss'), sasaranStrategis: '', collapsed: false, programs: [{ _uid: genK1Uid('sp'), namaProgram: '', sasaranProgram: '', kegiatans: [{ _uid: genK1Uid('kg'), unitKerja: getActiveUnitNameShort(), namaKegiatan: '', sasaranKegiatan: item?.sasaran || '', indikators: [ind] }] }] };
    }
    return { _uid: genK1Uid('ss'), sasaranStrategis: '', collapsed: false, programs: [{ _uid: genK1Uid('sp'), namaProgram: '', sasaranProgram: '', kegiatans: [{ _uid: genK1Uid('kg'), unitKerja: getActiveUnitNameShort(), namaKegiatan: '', sasaranKegiatan: '', ros: [{ _uid: genK1Uid('ro'), rincianOutput: item?.sasaran || '', indikators: [ind] }] }] }] };
  });
}

function getK1CritDefs(kkKey) {
  if (kkKey === 'kk1_1') {
    return [
      { field: 'sasaranTepat', label: 'Sasaran Strategis Tepat', tip: 'Sasaran Strategis berorientasi hasil (outcome), menggambarkan isu strategis, dan sesuai mandat Perpustakaan Nasional RI.' },
      { field: 'indikatorTepat', label: 'Indikator Kinerja Tepat & Baik', tip: 'Indikator spesifik, relevan, realistis, berorientasi hasil, tidak tumpang tindih, dan dapat dievaluasi secara berkala.' },
      { field: 'targetBaik', label: 'Target Kinerja Baik', tip: 'Target memenuhi prinsip SMART, mempertimbangkan capaian tahun sebelumnya, dan bersifat proyektif/menantang.' }
    ];
  }
  if (kkKey === 'kk2_1') {
    return [
      { field: 'keterkaitan', label: 'Keterkaitan dgn Sasaran Strategis', tip: 'Sasaran Program selaras (cascading) dan mendukung langsung pencapaian Sasaran Strategis K/L di atasnya.' },
      { field: 'sasaranTepat', label: 'Sasaran Program Tepat', tip: 'Rumusan Sasaran Program berorientasi hasil, sesuai mandat Eselon I, dan tidak tumpang tindih antar program.' },
      { field: 'indikatorTepat', label: 'Indikator Kinerja Tepat & Baik', tip: 'Indikator Kinerja Program spesifik, relevan, terukur, berorientasi hasil, dan dapat dievaluasi secara berkala.' },
      { field: 'targetBaik', label: 'Target Kinerja Baik', tip: 'Target kinerja program memenuhi prinsip SMART, realistis, dan memperhatikan capaian tahun sebelumnya.' }
    ];
  }
  if (kkKey === 'kk2_2') {
    return [
      { field: 'keterkaitan', label: 'Keterkaitan dgn Sasaran Program', tip: 'Sasaran Kegiatan unit kerja selaras (cascading) dan berkontribusi langsung pada pencapaian Sasaran Program.' },
      { field: 'sasaranTepat', label: 'Sasaran Kegiatan Tepat', tip: 'Rumusan Sasaran Kegiatan berorientasi hasil/keluaran unit, sesuai tugas fungsi, dan tidak tumpang tindih.' },
      { field: 'indikatorTepat', label: 'Indikator Kinerja Tepat & Baik', tip: 'Indikator Kinerja Kegiatan (IKK) spesifik, relevan, terukur, dan cukup menggambarkan pencapaian sasaran kegiatan.' },
      { field: 'targetBaik', label: 'Target Kinerja Baik', tip: 'Target kinerja kegiatan SMART, proyektif, dan mempertimbangkan realisasi capaian tahun sebelumnya.' }
    ];
  }
  return [
    { field: 'keterkaitan', label: 'Keterkaitan dgn Sasaran Kegiatan', tip: 'Rincian Output (RO) relevan dan mendukung langsung pencapaian Sasaran Kegiatan unit kerja di atasnya.' },
    { field: 'indikatorTepat', label: 'Indikator Kinerja Tepat & Baik', tip: 'Indikator Rincian Output spesifik, jelas, terukur, dan dapat diverifikasi sebagai keluaran nyata kegiatan.' },
    { field: 'targetBaik', label: 'Target Kinerja Baik', tip: 'Target volume/satuan Rincian Output SMART, realistis, dan sesuai kapasitas/anggaran tahun berjalan.' }
  ];
}

function flattenK1Indicators(rows, kkKey) {
  if (!Array.isArray(rows) || rows.length === 0) return [];
  const tree = normalizeK1Tree(kkKey, rows);
  const flat = [];
  if (kkKey === 'kk1_1') {
    tree.forEach((s, si) => {
      (s.indikators || []).forEach((ind, ii) => {
        flat.push(Object.assign({}, ind, {
          _si: si, _ii: ii,
          sasaranStrategis: s.sasaranStrategis,
          sasaran: s.sasaranStrategis,
          _label: s.sasaranStrategis || `Sastra #${si + 1}`
        }));
      });
    });
    return flat;
  }
  tree.forEach((s, si) => {
    (s.programs || []).forEach((p, pi) => {
      if (kkKey === 'kk2_1') {
        (p.indikators || []).forEach((ind, ii) => {
          flat.push(Object.assign({}, ind, {
            _si: si, _pi: pi, _ii: ii,
            sasaranStrategis: s.sasaranStrategis,
            namaProgram: p.namaProgram,
            sasaranProgram: p.sasaranProgram,
            _label: p.sasaranProgram || s.sasaranStrategis || `Saspro #${si + 1}.${pi + 1}`
          }));
        });
      } else {
        (p.kegiatans || []).forEach((k, ki) => {
          if (kkKey === 'kk2_2') {
            (k.indikators || []).forEach((ind, ii) => {
              flat.push(Object.assign({}, ind, {
                _si: si, _pi: pi, _ki: ki, _ii: ii,
                sasaranStrategis: s.sasaranStrategis,
                namaProgram: p.namaProgram,
                sasaranProgram: p.sasaranProgram,
                unitKerja: k.unitKerja,
                namaKegiatan: k.namaKegiatan,
                sasaranKegiatan: k.sasaranKegiatan,
                _label: k.sasaranKegiatan || k.namaKegiatan || `Saskeg #${si + 1}.${ki + 1}`
              }));
            });
          } else {
            (k.ros || []).forEach((ro, ri) => {
              (ro.indikators || []).forEach((ind, ii) => {
                flat.push(Object.assign({}, ind, {
                  _si: si, _pi: pi, _ki: ki, _ri: ri, _ii: ii,
                  sasaranStrategis: s.sasaranStrategis,
                  namaProgram: p.namaProgram,
                  sasaranProgram: p.sasaranProgram,
                  unitKerja: k.unitKerja,
                  namaKegiatan: k.namaKegiatan,
                  sasaranKegiatan: k.sasaranKegiatan,
                  rincianOutput: ro.rincianOutput,
                  _label: ro.rincianOutput || k.sasaranKegiatan || `RO #${si + 1}.${ri + 1}`
                }));
              });
            });
          }
        });
      }
    });
  });
  return flat;
}

function calcK1Sheet(rows, kkKey) {
  const flat = flattenK1Indicators(rows, kkKey);
  if (flat.length === 0) return 0;
  const critDefs = getK1CritDefs(kkKey);
  let sum = 0;
  flat.forEach(r => {
    const yesCount = critDefs.filter(c => r[c.field] === 'Ya').length;
    sum += 1 + (yesCount / critDefs.length) * 4;
  });
  return sum / flat.length;
}

function calcScores(satkerId) {
  const d = getSatkerData(satkerId);

  // Komponen I (40%)
  const s11 = calcK1Sheet(d.komponen1.kk1_1, 'kk1_1');
  const bSheets = ['kk2_1', 'kk2_2', 'kk2_3'].filter(k => d.komponen1[k] && d.komponen1[k].length > 0);
  const sPartB = bSheets.length > 0
    ? bSheets.reduce((acc, k) => acc + calcK1Sheet(d.komponen1[k], k), 0) / bSheets.length
    : s11;
  const k1Raw = (s11 * 0.5) + (sPartB * 0.5);
  const k1Weighted = k1Raw * 0.40;

  // Komponen II (30%)
  const tKeys = ['kk3_1', 'kk3_2', 'kk3_3', 'kk3_4'];
  const tujuanScores = {};
  const unsurSums = { '1': 0, '2': 0, '3': 0, '4': 0, '5': 0 };
  const unsurCnts = { '1': 0, '2': 0, '3': 0, '4': 0, '5': 0 };
  const unsurPkSums = { '1': 0, '2': 0, '3': 0, '4': 0, '5': 0 };
  const unsurPkCnts = { '1': 0, '2': 0, '3': 0, '4': 0, '5': 0 };

  let filledCount = 0;
  let fileCount = 0;
  const mriArr = [];
  const iepkArr = [];

  tKeys.forEach(tk => {
    let tSum = 0;
    let tCnt = 0;
    SUBUNSUR_LIST.forEach(su => {
      const e = d.komponen2[tk]?.[su.id];
      if (e && e.files) fileCount += e.files.length;
      const sc = e && e.grade ? GRADE_SCORE[e.grade] : 0;
      if (sc > 0) {
        filledCount++;
        tSum += sc;
        tCnt++;
        unsurSums[su.unsur] += sc;
        unsurCnts[su.unsur]++;
        if (su.tags.includes('MRI')) mriArr.push(sc);
        if (su.tags.includes('IEPK')) iepkArr.push(sc);
      }
      const pkG = (e && e.gradePk) ? e.gradePk : (e ? e.grade : '');
      const pkSc = pkG ? GRADE_SCORE[pkG] : 0;
      if (pkSc > 0) {
        unsurPkSums[su.unsur] += pkSc;
        unsurPkCnts[su.unsur]++;
      }
    });
    tujuanScores[tk] = tCnt > 0 ? tSum / tCnt : 0;
  });

  const unsurAvg = {};
  const unsurPkAvg = {};
  ['1', '2', '3', '4', '5'].forEach(u => {
    unsurAvg[u] = unsurCnts[u] > 0 ? unsurSums[u] / unsurCnts[u] : 0;
    unsurPkAvg[u] = unsurPkCnts[u] > 0 ? unsurPkSums[u] / unsurPkCnts[u] : 0;
  });

  const uWeights = { '1': 0.30, '2': 0.20, '3': 0.25, '4': 0.10, '5': 0.15 };
  let k2Raw = 0;
  let k2PkRaw = 0;
  ['1', '2', '3', '4', '5'].forEach(u => {
    k2Raw += unsurAvg[u] * uWeights[u];
    k2PkRaw += unsurPkAvg[u] * uWeights[u];
  });
  const k2Weighted = k2Raw * 0.30;
  const k2PkWeighted = k2PkRaw * 0.30;

  // Komponen III (30%)
  const c3 = d.komponen3;
  fileCount += (c3.kk5Files?.length || 0) + (c3.kk6Files?.length || 0) + (c3.kk7Files?.length || 0) + (c3.kk89Files?.length || 0);

  const pctScore = (val) => {
    const p = parseFloat(val) || 0;
    if (p <= 0) return 0;
    if (p >= 95) return 5;
    if (p >= 85) return 4;
    if (p >= 75) return 3;
    if (p >= 60) return 2;
    return 1;
  };

  const k5_1a = calcK5Sheet(d, 'kk5_1a');
  const k5_1b = calcK5Sheet(d, 'kk5_1b');
  const k5_2 = calcK5Sheet(d, 'kk5_2');

  const sOutLegacy = pctScore(c3.outcomePct);
  const sOutpLegacy = pctScore(c3.outputPct);

  let outcomeScore = 0;
  if (k5_1a.score > 0 && k5_1b.score > 0) outcomeScore = (k5_1a.score + k5_1b.score) / 2;
  else if (k5_1a.score > 0 || k5_1b.score > 0) outcomeScore = k5_1a.score || k5_1b.score;
  else outcomeScore = sOutLegacy;

  const outputScore = k5_2.score > 0 ? k5_2.score : sOutpLegacy;
  const kk5Score = (outcomeScore > 0 && outputScore > 0)
    ? ((outcomeScore * 0.20) + (outputScore * 0.10)) / 0.30
    : (outcomeScore || outputScore);
  const kk6Score = parseFloat(c3.opiniBpk) || 0;
  const kk7Score = parseFloat(c3.asetKondisi) || 0;
  const sTlhp = pctScore(c3.tlhpPct);
  const sKet = parseFloat(c3.ketaatanLevel) || 0;
  const kk89Score = sTlhp > 0 ? (sTlhp + sKet) / 2 : sKet;

  const k3Raw = (kk5Score * 0.30) + (kk6Score * 0.25) + (kk7Score * 0.25) + (kk89Score * 0.20);
  const k3Weighted = k3Raw * 0.30;

  const finalScore = k1Weighted + k2Weighted + k3Weighted;
  const finalPkScore = k1Weighted + k2PkWeighted + k3Weighted;
  const mri = mriArr.length > 0 ? mriArr.reduce((a, b) => a + b, 0) / mriArr.length : 0;
  const iepk = iepkArr.length > 0 ? iepkArr.reduce((a, b) => a + b, 0) / iepkArr.length : 0;

  return {
    s11, sPartB, k1Raw, k1Weighted,
    tujuanScores, unsurAvg, uWeights, k2Raw, k2Weighted, filledCount,
    k5_1a, k5_1b, k5_2, outcomeScore, outputScore,
    kk5Score, kk6Score, kk7Score, kk89Score, k3Raw, k3Weighted,
    finalScore, finalPkScore, mri, iepk, fileCount
  };
}

function getLevelPredikat(score) {
  if (score <= 0) return 'Belum Dinilai';
  if (score < 2.0) return 'Level 1: Rintisan';
  if (score < 3.0) return 'Level 2: Berkembang';
  if (score < 4.0) return 'Level 3: Terdefinisi';
  if (score < 4.5) return 'Level 4: Terkelola & Terukur';
  return 'Level 5: Optimum';
}

function collectAoiList() {
  const d = getCurrentData();
  const items = [];

  ['kk1_1', 'kk2_1', 'kk2_2', 'kk2_3'].forEach(kk => {
    const critDefs = getK1CritDefs(kk);
    flattenK1Indicators(d.komponen1[kk] || [], kk).forEach((r, idx) => {
      const hasNo = critDefs.some(c => r[c.field] === 'Tidak');
      if (hasNo || r.uraianAoi) {
        items.push({
          sumber: `${kk.toUpperCase().replace('_', '.')} (#${idx + 1})`,
          judul: r._label || r.sasaran || r.indikator || 'Sasaran Strategis / Kegiatan',
          status: 'Kriteria "Tidak"',
          klusterAoi: r.klusterAoi || 'Belum diklasifikasikan',
          uraianAoi: r.uraianAoi || 'Perlu penyempurnaan rumusan sasaran/indikator/target.',
          klusterPenyebab: r.klusterPenyebab || '-',
          uraianPenyebab: r.uraianPenyebab || '-'
        });
      }
    });
  });

  ['kk3_1', 'kk3_2', 'kk3_3', 'kk3_4'].forEach(tk => {
    SUBUNSUR_LIST.forEach(su => {
      const e = d.komponen2[tk]?.[su.id];
      if (e && ((e.grade === 'D' || e.grade === 'E') || e.klusterAoi || e.uraianAoi)) {
        items.push({
          sumber: `${tk.toUpperCase().replace('_', '.')} • Sub-Unsur ${su.id}`,
          judul: su.title,
          status: e.grade ? `Grade ${e.grade} (Skor ${GRADE_SCORE[e.grade]})` : 'Catatan AoI',
          klusterAoi: e.klusterAoi || 'Belum diklasifikasikan',
          uraianAoi: e.uraianAoi || `Capaian Grade ${e.grade || '-'}, wajib dilengkapi uraian AoI.`,
          klusterPenyebab: e.klusterPenyebab || '-',
          uraianPenyebab: e.uraianPenyebab || '-'
        });
      }
    });
  });

  return items;
}

