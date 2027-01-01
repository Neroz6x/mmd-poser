import * as THREE from 'three';
import { MMDLoader } from '@takahirox/three-mmd/loaders/MMDLoader.js';
import { MMDAnimationHelper } from '@takahirox/three-mmd/animation/MMDAnimationHelper.js';
import { MMDExporter } from '@takahirox/three-mmd/exporters/MMDExporter.js';
import { Parser as MMDParser } from 'mmd-parser';
import { unzipSync } from 'fflate';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const $ = id => document.getElementById(id);

// ---------- language ID / EN ----------
// Default ID so existing users see no surprise; choice persists in
// localStorage and switching is instant, pose/model/camera untouched.
let lang = 'id';
try { if (localStorage.getItem('mmdposer.lang') === 'en') lang = 'en'; } catch (e) { /* storage off */ }
// Static UI strings by key: [Indonesian, English]
const STR = {
  loadingDefault: ['Memuat model bawaan…', 'Loading built-in model…'],
  hideUi: ['Sembunyikan UI', 'Hide UI'], showUi: ['Tampilkan UI', 'Show UI'],
  exitCam: ['Keluar kamera bebas', 'Exit free camera'], closeMenu: ['Tutup menu', 'Close menu'],
  modePose: ['Pose', 'Pose'], modeGeser: ['Geser model', 'Move model'], modeKamera: ['Kamera', 'Camera'],
  hint: ['Seret titik = pose. 1 jari area kosong = geser kamera.<br>2 jari = putar + zoom. Mode Kamera = bebas tanpa tombol.',
         'Drag a dot = pose. 1 finger on empty area = move camera.<br>2 fingers = rotate + zoom. Camera mode = free, no buttons.'],
  chooserTitle: ['Ada beberapa model', 'Several models found'],
  chooserSub: ['Pilih satu yang mau dipose:', 'Pick the one you want to pose:'],
  cancel: ['Batal', 'Cancel'],
  navWajah: ['Wajah', 'Face'], navKarakter: ['Karakter', 'Character'], navTampilan: ['Tampilan', 'Display'],
  hPoseCepat: ['Pose cepat', 'Quick poses'], hPose: ['Pose', 'Pose'], hSimpanPose: ['Simpan pose', 'Saved poses'],
  hWajah: ['Ekspresi wajah', 'Facial expressions'], hPoseMotion: ['Pose & motion MMD', 'MMD pose & motion'],
  hKarakter: ['Karakter (maks. 3 model)', 'Characters (max. 3 models)'],
  hAksesori: ['Aksesori di tangan', 'Hand accessory'], hJari: ['Jari tangan', 'Fingers'],
  hKamera: ['Kamera', 'Camera'], hBantu: ['Bantu gambar', 'Drawing guides'],
  hGerak: ['Gerak & physics', 'Motion & physics'], hTampilan: ['Tampilan', 'Display'], hModel: ['Model', 'Model'],
  preset_tpose: ['Pose dasar', 'Base pose'], preset_santai: ['Santai', 'Relaxed'],
  preset_melambai: ['Melambai', 'Wave'], preset_lari: ['Lari', 'Run'], preset_duduk: ['Duduk', 'Sit'],
  preset_belaDiri: ['Bela diri', 'Martial arts'], preset_jalan: ['Jalan', 'Walk'],
  preset_lompat: ['Lompat', 'Jump'], preset_idol: ['Idol', 'Idol'], preset_action: ['Action', 'Action'],
  preset_dudukLantai: ['Duduk lantai', 'Sit on floor'], preset_tidur: ['Tidur', 'Lie down'],
  poseNamePh: ['Nama pose…', 'Pose name…'], save: ['Simpan', 'Save'], load: ['Muat', 'Load'], del: ['Hapus', 'Delete'],
  expr_kedip: ['Kedip', 'Blink'], expr_senyum: ['Senyum', 'Smile'], expr_mulut: ['Mulut buka', 'Open mouth'],
  removeChar: ['Hapus model aktif', 'Remove active model'],
  resetPos: ['Reset posisi model aktif', 'Reset active model position'],
  accL: ['Import ke tangan kiri', 'Import to left hand'], accR: ['Import ke tangan kanan', 'Import to right hand'],
  accRemove: ['Lepas aksesori', 'Remove accessory'],
  fingerL: ['Tangan kiri', 'Left hand'], fingerR: ['Tangan kanan', 'Right hand'], fingerBoth: ['Keduanya', 'Both'],
  finger_terbuka: ['Terbuka', 'Open'], finger_kepal: ['Kepal', 'Fist'], finger_peace: ['Peace', 'Peace'],
  finger_nunjuk: ['Nunjuk', 'Point'], finger_pegang: ['Pegang', 'Grip'],
  cam_depan: ['Depan', 'Front'], cam_samping: ['Samping', 'Side'], cam_belakang: ['Belakang', 'Back'],
  cam_atas: ['Atas', 'Top'], cam_wajah: ['Wajah', 'Face'], cam_full: ['Full body', 'Full body'],
  export8: ['Export 8 arah PNG', 'Export 8-direction PNG'],
  bg_putih: ['Putih', 'White'], bg_hitam: ['Hitam', 'Black'], bg_transparan: ['Transparan', 'Transparent'],
  defaultModel: ['Model bawaan', 'Built-in model'], camReset: ['Reset kamera', 'Reset camera'],
  lblBesaran: ['Besaran', 'Amount'], lblKecepatan: ['Kecepatan', 'Speed'],
  lblGeserX: ['Geser X ↔', 'Move X ↔'], lblGeserY: ['Geser Y ↕', 'Move Y ↕'],
  lblGeserZ: ['Geser Z maju/mundur', 'Move Z fwd/back'], lblPutarBadan: ['Putar badan', 'Rotate body'],
  lblGeserAcc: ['Geser aksesori', 'Move accessory'], lblPutarAcc: ['Putar aksesori', 'Rotate accessory'],
  lblUkuranAcc: ['Ukuran aksesori', 'Accessory size'], lblJiggle: ['Kekuatan jiggle', 'Jiggle strength'],
  lblGravitasi: ['Gravitasi', 'Gravity'],
  lblDada: ['Ukuran dada (model bawaan)', 'Breast size (built-in model)'],
  lblCahaya: ['Cahaya', 'Light'],
  lblMaju: ['Maju/mundur', 'Forward/back'], lblPutar: ['Putar', 'Twist'], lblSamping: ['Samping', 'Sideways'],
};
const S = k => (STR[k] ? STR[k][lang === 'en' ? 1 : 0] : k);
// Dynamic strings: keyed by the Indonesian source, {} = placeholder.
const EN = {
  'Sudah mentok 3 model. Hapus salah satu dulu kalau mau ganti.': 'Already at 3 models. Remove one first if you want to swap.',
  'Mentok 3 model': 'Max 3 models', '+ Tambah model {}': '+ Add model {}', '+ Model bawaan': '+ Built-in model',
  'model bawaan saja': 'built-in model only',
  'Sick (model bawaan)': 'Sick (built-in model)', 'Manekin bawaan': 'Built-in mannequin',
  'data model bawaan (sick-data.js) tidak termuat': 'built-in model data (sick-data.js) did not load',
  'Memuat model bawaan…': 'Loading built-in model…',
  'Model bawaan masuk sebagai model {}.': 'Built-in model added as model {}.',
  'Model bawaan siap. Coba preset Tidur: rambut, rok, dan dada jatuh ikut gravitasi.': 'Built-in model ready. Try the Lie down preset: hair, skirt, and breasts fall with gravity.',
  'Model bawaan gagal dimuat, pakai manekin dulu. ({})': 'Built-in model failed to load, using the mannequin for now. ({})',
  'Model bawaan gagal dimuat: {}': 'Built-in model failed to load: {}',
  'Memuat model MMD…': 'Loading MMD model…', 'Membaca file…': 'Reading files…',
  'File .rar/.7z belum didukung app. Ekstrak dulu di HP, lalu pilih file .pmx + teksturnya sekaligus, atau ZIP folder modelnya.':
    '.rar/.7z files are not supported yet. Extract it on your phone first, then pick the .pmx file together with its textures, or a ZIP of the model folder.',
  'Tidak ada file .pmx/.pmd di pilihan itu. Pilih ZIP folder modelnya, atau file .pmx + teksturnya sekaligus. File .vpd/.vmd bisa dipilih setelah modelnya masuk.':
    'No .pmx/.pmd file in that selection. Pick a ZIP of the model folder, or the .pmx file together with its textures. .vpd/.vmd files can be picked after the model is loaded.',
  'Import dibatalkan.': 'Import cancelled.',
  'Model masuk, tapi tekstur ini belum kepilih: {}. Import ulang dan pilih juga file gambarnya ya.':
    'Model loaded, but these textures were not selected: {}. Import again and include the image files too.',
  'Model {} masuk! Ketuk modelnya atau pakai tombol Model 1/2/3 buat ganti model aktif.':
    'Model {} loaded! Tap the model or use the Model 1/2/3 buttons to switch the active model.',
  'Model masuk! {} sendi siap dipose. Seret titik oranye ya.': 'Model loaded! {} joints ready to pose. Drag the orange dots.',
  'Gagal import: {}': 'Import failed: {}',
  'seret titiknya, atau pakai slider di bawah': 'drag its dot, or use the sliders below',
  'Motion berhenti, pose frame ini jadi pose manual.': 'Motion stopped, this frame is now your manual pose.',
  'Model {} aktif: {}': 'Model {} active: {}',
  'Mode Pose: seret titik buat pose, 1 jari area kosong geser kamera, 2 jari putar + zoom.':
    'Pose mode: drag dots to pose, 1 finger on empty area moves the camera, 2 fingers rotate + zoom.',
  'Mode Geser model: 1 jari pindah model aktif, 2 jari putar + zoom kamera.':
    'Move model mode: 1 finger moves the active model, 2 fingers rotate + zoom the camera.',
  'Kamera bebas: 1 jari geser, 2 jari putar + zoom. Ketuk ✕ di pojok buat balik ke Pose.':
    'Free camera: 1 finger moves, 2 fingers rotate + zoom. Tap ✕ in the corner to go back to Pose.',
  'UI disembunyikan. Ketuk 👁 UI di kiri bawah buat tampilkan lagi.': 'UI hidden. Tap 👁 UI at the bottom left to show it again.',
  'Titik: {}': 'Dots: {}',
  'Titik sendi cuma tampil di mode Pose, biar Geser/Kamera bersih.': 'Joint dots only show in Pose mode, so Move/Camera stay clean.',
  '(belum ada pose tersimpan)': '(no saved poses yet)',
  'Pose gagal disimpan: penyimpanan penuh. Hapus pose lama dulu.': 'Pose could not be saved: storage is full. Delete an old pose first.',
  'Pose "{}" tersimpan.': 'Pose "{}" saved.', 'Pilih pose dulu.': 'Pick a pose first.',
  'Pose dimuat.': 'Pose loaded.', 'Pilih pose yang mau dihapus dulu.': 'Pick the pose you want to delete first.',
  'Pose "{}" dihapus.': 'Pose "{}" deleted.',
  'PNG disimpan ke folder Pictures/MMDPoser 📸': 'PNG saved to the Pictures/MMDPoser folder 📸',
  'Belum ada model {}. Ketuk "+ Tambah model {}" lalu pilih file modelnya.':
    'There is no model {} yet. Tap "+ Add model {}" and pick a model file.',
  'Cuma ada satu model. Pakai "Model bawaan" kalau mau reset ke model awal.':
    'There is only one model. Use "Built-in model" if you want to reset to the starting model.',
  'Model dihapus, sisa {} model.': 'Model removed, {} model(s) left.',
  'Posisi model {} direset ke slotnya.': 'Model {} position reset to its slot.',
  'Model aktif tidak punya tulang tangan.': 'The active model has no hand bone.',
  'Tidak ada file .pmx/.pmd aksesori di pilihan itu.': 'No accessory .pmx/.pmd file in that selection.',
  'Import aksesori dibatalkan.': 'Accessory import cancelled.',
  'Aksesori {} nempel di tangan {}. Atur geser/putar/ukuran di menu kalau belum pas.':
    'Accessory {} attached to the {} hand. Adjust move/rotate/size in the menu if it does not fit yet.',
  'kiri': 'left', 'kanan': 'right',
  'Belum ada aksesori di model aktif. Import dulu ke tangan kiri/kanan.':
    'No accessory on the active model yet. Import one to the left/right hand first.',
  'Tidak ada aksesori di model aktif.': 'No accessory on the active model.',
  'Aksesori dilepas.': 'Accessory removed.',
  'Model aktif tidak punya tulang jari.': 'The active model has no finger bones.',
  'Pose jari: {}': 'Finger pose: {}',
  'Model ini tidak punya tulang jari standar.': 'This model has no standard finger bones.',
  '8 PNG arah mata angin tersimpan di Download/MMDPoser.': '8 direction PNGs saved in Download/MMDPoser.',
  'Garis thirds: {}': 'Thirds grid: {}', 'Siluet: {}': 'Silhouette: {}',
  'Physics gagal jalan di model ini, pose manual tetap bisa. ({})':
    'Physics could not run on this model, manual posing still works. ({})',
  'Physics Bullet nyala buat model import. Tulang yang dipegang Bullet tidak digerakkan spring gravitasi, biar tidak dobel.':
    'Bullet physics on for imported models. Bones held by Bullet are not moved by spring gravity, so nothing is doubled.',
  'Physics Bullet mati. Spring gravitasi mengambil alih rambut/rok/dada.':
    'Bullet physics off. Spring gravity takes over hair/skirt/breasts.',
  'Gravitasi rambut/rok/dada: {}': 'Hair/skirt/breast gravity: {}',
  'Spring gravitasi nyala. Coba pose Tidur atau bungkuk, rambut/rok/dada jatuh ke arah lantai.':
    'Spring gravity on. Try the Lie down pose or bend over, hair/skirt/breasts fall toward the floor.',
  'Spring gravitasi mati, model balik persis ke pose dasar.': 'Spring gravity off, the model returns exactly to the base pose.',
  'Ukuran dada cuma buat model bawaan Sick. Model import ukurannya dari modelnya sendiri.':
    'Breast size is only for the built-in Sick model. Imported models use their own size.',
  'IK seret tangan/kaki: {}': 'IK hand/foot drag: {}',
  '(model ini tidak punya morph)': '(this model has no morphs)',
  'Model aktif tidak punya morph ekspresi.': 'The active model has no expression morphs.',
  'Ekspresi direset.': 'Expression reset.',
  'Model ini tidak punya morph ekspresi itu. Coba pilih manual dari daftar morph.':
    'This model does not have that expression morph. Try picking one manually from the morph list.',
  'Ekspresi: {}': 'Expression: {}',
  'Pose .vpd cuma buat model MMD yang diimport.': '.vpd poses are only for imported MMD models.',
  'Pose {} diterapkan. Tinggal atur kamera lalu 📸 PNG.': 'Pose {} applied. Just frame the camera and tap 📸 PNG.',
  'Motion .vmd cuma buat model MMD yang diimport.': '.vmd motions are only for imported MMD models.',
  'Memuat motion {}…': 'Loading motion {}…',
  'Motion {} jalan ({} detik). Pause di frame yang bagus buat reff pose.':
    'Motion {} playing ({} seconds). Pause on a good frame for a pose reference.',
  'Motion di-pause di {}. Geser timeline atau langsung 📸 PNG.': 'Motion paused at {}. Scrub the timeline or tap 📸 PNG.',
  'Motion berhenti, balik ke pose manual.': 'Motion stopped, back to manual pose.',
  'Export .vpd cuma buat model MMD yang diimport.': '.vpd export is only for imported MMD models.',
  'Pose disimpan sebagai {} di Download/MMDPoser.': 'Pose saved as {} in Download/MMDPoser.',
  'rambut': 'hair', 'rok/baju': 'skirt/clothes', 'dada': 'breasts',
  'dada (fallback)': 'breasts (fallback)', 'lain-lain': 'other',
  'tidak ada tulang dinamis': 'no dynamic bones',
  'Lingkaran putih = Bullet, polos = spring gravitasi. Ketuk tombolnya lagi buat berhenti.':
    'White ring = Bullet, plain = spring gravity. Tap the button again to stop.',
  '⏹ Berhenti tes lompat': '⏹ Stop jump test', '🦘 Tes physics: Lompat': '🦘 Physics test: Jump',
  'Tes lompat jalan. Titik berwarna = bagian yang punya physics.':
    'Jump test running. Colored dots = parts that have physics.',
  'Indikator FPS: {}': 'FPS indicator: {}',
  'Sample gagal: {}': 'Sample failed: {}', 'Dev p4 gagal: {}': 'Dev p4 failed: {}',
  'Morph: {} / total {}': 'Morph: {} / total {}', 'Dev hook gagal: {}': 'Dev hook failed: {}',
};
let _tfPending = null, lastStatus = null;
function T(s) { const r = lang === 'en' ? (EN[s] || s) : s; _tfPending = { template: s, args: [], result: r }; return r; }
function tf(template, ...args) {
  let i = 0;
  const r = (lang === 'en' ? (EN[template] || template) : template)
    .replace(/\{\}/g, () => String(args[i++] ?? ''));
  _tfPending = { template, args, result: r };
  return r;
}
const jointLabel = j => (lang === 'en' && j.labelEn) ? j.labelEn : j.label;
const displayName = n => T(n);
const fingerLabel = k => S('finger_' + k);
function setText(id, txt) { const el = $(id); if (el) el.textContent = txt; }
function applyLang() {
  document.documentElement.lang = lang;
  for (const id of ['btnLangId', 'btnLangId2']) $(id)?.classList.toggle('on', lang === 'id');
  for (const id of ['btnLangEn', 'btnLangEn2']) $(id)?.classList.toggle('on', lang === 'en');
  $('btnUi').setAttribute('aria-label', S('hideUi'));
  $('btnUiShow').setAttribute('aria-label', S('showUi'));
  $('btnCamExit').setAttribute('aria-label', S('exitCam'));
  $('btnMenuClose').setAttribute('aria-label', S('closeMenu'));
  document.querySelectorAll('#modeBar button').forEach(b =>
    b.textContent = S(b.dataset.mode === 'pose' ? 'modePose' : b.dataset.mode === 'geser' ? 'modeGeser' : 'modeKamera'));
  $('hint').innerHTML = S('hint');
  const chooserBox = $('chooser').firstElementChild;
  chooserBox.children[0].textContent = S('chooserTitle');
  chooserBox.children[1].textContent = S('chooserSub');
  setText('chooserCancel', S('cancel'));
  document.querySelectorAll('#menuNav button').forEach(b => {
    const k = { secPose: 'hPose', secWajah: 'navWajah', secKarakter: 'navKarakter', secKamera: 'hKamera', secTampilan: 'navTampilan' }[b.dataset.nav];
    if (k) b.textContent = S(k);
  });
  const heads = ['hPoseCepat', 'hPose', 'hSimpanPose', 'hWajah', 'hPoseMotion', 'hKarakter',
    'hAksesori', 'hJari', 'hKamera', 'hBantu', 'hGerak', 'hTampilan', 'hModel'];
  document.querySelectorAll('#menu h3').forEach((h, i) => { if (heads[i]) h.textContent = S(heads[i]); });
  document.querySelectorAll('[data-preset]').forEach(b => b.textContent = S('preset_' + b.dataset.preset));
  document.querySelectorAll('[data-expr]').forEach(b => {
    if (b.dataset.expr !== 'resetExpr') b.textContent = S('expr_' + b.dataset.expr);
  });
  document.querySelectorAll('[data-finger]').forEach(b => b.textContent = S('finger_' + b.dataset.finger));
  document.querySelectorAll('[data-cam]').forEach(b => b.textContent = S('cam_' + b.dataset.cam));
  document.querySelectorAll('[data-bg]').forEach(b => {
    if (b.dataset.bg !== 'studio') b.textContent = S('bg_' + b.dataset.bg);
  });
  $('poseName').placeholder = S('poseNamePh');
  setText('btnSavePose', S('save')); setText('btnLoadPose', S('load')); setText('btnDelPose', S('del'));
  setText('btnRemoveChar', S('removeChar')); setText('btnResetPos', S('resetPos'));
  setText('btnAccL', S('accL')); setText('btnAccR', S('accR')); setText('btnAccRemove', S('accRemove'));
  setText('btnFingerL', S('fingerL')); setText('btnFingerR', S('fingerR')); setText('btnFingerBoth', S('fingerBoth'));
  setText('btnExport8', S('export8'));
  setText('btnDefaultModel', S('defaultModel')); setText('btnCamReset', S('camReset'));
  const labels = ['lblBesaran', 'lblKecepatan', 'lblGeserX', 'lblGeserY', 'lblGeserZ', 'lblPutarBadan',
    'lblGeserAcc', 'lblPutarAcc', 'lblUkuranAcc', 'lblJiggle', 'lblGravitasi', 'lblDada', 'lblCahaya', 'lblFov',
    'lblMaju', 'lblPutar', 'lblSamping'];
  const labelEls = [...document.querySelectorAll('#menu .sliderRow label:not(#motionTime)'),
    ...document.querySelectorAll('#panel .sliderRow label')];
  labelEls.forEach((el, i) => { if (labels[i] && STR[labels[i]]) el.textContent = S(labels[i]); });
  // dynamic labels that depend on state
  if (typeof updateCharUI === 'function' && typeof characters !== 'undefined') updateCharUI();
  if (typeof syncCharControls === 'function' && typeof characters !== 'undefined' && characters.length) syncCharControls();
  if (typeof refreshPoseList === 'function') refreshPoseList();
  if (typeof refreshMorphList === 'function' && typeof characters !== 'undefined' && characters.length) refreshMorphList();
  for (const j of (typeof joints !== 'undefined' ? joints : [])) if (j.chip) j.chip.textContent = jointLabel(j);
  if (typeof selected !== 'undefined' && selected) selectJoint(selected);
  const ch = (typeof characters !== 'undefined') ? characters[activeChar] : null;
  if (ch) $('modelName').textContent = displayName(ch.name) +
    (characters.length > 1 ? `  (model ${activeChar + 1}/${characters.length})` : '');
  else $('modelName').textContent = S('loadingDefault');
  if (typeof showDots !== 'undefined') setText('btnDots', tf('Titik: {}', showDots ? 'ON' : 'OFF'));
  if (typeof turntable !== 'undefined') setText('btnTurntable', 'Turntable: ' + (turntable ? 'ON' : 'OFF'));
  if (typeof thirdsOn !== 'undefined') setText('btnThirds', tf('Garis thirds: {}', thirdsOn ? 'ON' : 'OFF'));
  if (typeof silhouetteOn !== 'undefined') setText('btnSilhouette', tf('Siluet: {}', silhouetteOn ? 'ON' : 'OFF'));
  if (typeof physicsOn !== 'undefined') setText('btnPhysics', 'Physics Bullet (import): ' + (physicsOn ? 'ON' : 'OFF'));
  if (typeof jiggleOn !== 'undefined') setText('btnJiggle', tf('Gravitasi rambut/rok/dada: {}', jiggleOn ? 'ON' : 'OFF'));
  if (typeof ikDragOn !== 'undefined') setText('btnIk', tf('IK seret tangan/kaki: {}', ikDragOn ? 'ON' : 'OFF'));
  if (typeof fpsOn !== 'undefined') setText('btnFps', tf('Indikator FPS: {}', fpsOn ? 'ON' : 'OFF'));
  setText('btnJumpTest', T((typeof jumpTest !== 'undefined' && jumpTest)
    ? '⏹ Berhenti tes lompat' : '🦘 Tes physics: Lompat'));
  if (typeof jumpTest !== 'undefined' && jumpTest && typeof renderPhysLegend === 'function') renderPhysLegend();
  if (lastStatus && $('status').style.display !== 'none') {
    $('status').textContent = tf(lastStatus.template, ...lastStatus.args);
  }
  _tfPending = null;
}
function setLang(l) {
  lang = l === 'en' ? 'en' : 'id';
  try { localStorage.setItem('mmdposer.lang', lang); } catch (e) { /* storage off */ }
  applyLang();
}

const stage = $('stage');
const D2R = Math.PI / 180;

// ---------- renderer / scene ----------
// preserveDrawingBuffer stays OFF: it forces a full-frame copy on many
// Android GPUs. savePng renders right before toDataURL in the same task,
// so PNG export does not need it.
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
// Adaptive pixel ratio: profiling showed raster/fill dominates frame time
// (78% native in headless), and pixel count is the biggest lever on a
// phone GPU too. Start at the old cap (2), step down only while frames
// stay slow, step back up when there is headroom. Visual quality is
// untouched whenever the device keeps up.
const DPR_CAP = Math.min(devicePixelRatio || 1, 2);
const DPR_STEPS = [2, 1.75, 1.5, 1.25, 1].filter(v => v <= DPR_CAP + 1e-6);
if (!DPR_STEPS.length || DPR_STEPS[DPR_STEPS.length - 1] > DPR_CAP) DPR_STEPS.push(DPR_CAP);
let dprIdx = 0;
let frameEmaMs = 16, dprLastChange = 0;
renderer.setPixelRatio(DPR_STEPS[0]);
renderer.outputColorSpace = THREE.SRGBColorSpace;
stage.prepend(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x2a2f3a);
const camera = new THREE.PerspectiveCamera(40, 1, 0.05, 100);

scene.add(new THREE.AmbientLight(0xffffff, 0.85));
const sun = new THREE.DirectionalLight(0xffffff, 1.6);
scene.add(sun);
const fill = new THREE.DirectionalLight(0xcfe0ff, 0.35);
fill.position.set(-3, 2, -2);
scene.add(fill);

const ground = new THREE.Mesh(
  new THREE.CircleGeometry(1.6, 48),
  new THREE.MeshStandardMaterial({ color: 0x39404f, roughness: 1 })
);
ground.rotation.x = -Math.PI / 2;
scene.add(ground);
const grid = new THREE.GridHelper(3.2, 16, 0x55607a, 0x454e63);
grid.position.y = 0.001;
scene.add(grid);

let sceneH = 1.7; // current model height in world units (MMD models stay unscaled for physics)
function setLight(deg) {
  const a = deg * D2R;
  sun.position.set(Math.sin(a) * sceneH * 2.4, sceneH * 2.6, Math.cos(a) * sceneH * 2.4);
  fill.position.set(-sceneH * 1.8, sceneH * 1.2, -sceneH * 1.2);
}
setLight(35);
// Scale ground/grid/lights/clipping to the tallest model. Does NOT touch the
// camera framing, so switching the active model never resets the view.
function scaleScene(h) {
  sceneH = h > 0 ? h : 1.7;
  ground.scale.setScalar(sceneH / 1.7);
  grid.scale.setScalar(sceneH / 1.7);
  camera.near = sceneH / 100;
  camera.far = sceneH * 100;
  camera.updateProjectionMatrix();
  setLight(+($('lightAngle')?.value || 35));
  applyCam();
}
// Initial framing for a given model count; keeps the current orbit angles.
// Aspect-aware: in portrait the horizontal FOV is much narrower, so 2-3 models
// side by side need more distance or the outer models get clipped.
function frameCamera(count) {
  cam.tx = 0; cam.tz = 0;
  cam.ty = sceneH * 0.55;
  const base = count >= 3 ? 3.1 : count === 2 ? 2.7 : 2.15;
  const aspect = (stage.clientWidth || 1) / Math.max(1, stage.clientHeight || 1);
  const widthNeeded = (count - 1) * 0.45 + 0.85; // slot span + one body, in sceneH
  const distForWidth = (widthNeeded / 2) / (Math.tan(camera.fov * D2R / 2) * aspect) * 1.05;
  cam.dist = sceneH * Math.max(base, distForWidth);
  applyCam();
}

// ---------- camera orbit (touch friendly) ----------
const cam = { theta: 0.35, phi: 1.25, dist: 3.4, tx: 0, ty: 0.95, tz: 0 };
function applyCam() {
  cam.phi = Math.max(0.05, Math.min(Math.PI - 0.05, cam.phi));
  cam.dist = Math.max(sceneH * 0.2, Math.min(sceneH * 10, cam.dist));
  camera.position.set(
    cam.tx + cam.dist * Math.sin(cam.phi) * Math.sin(cam.theta),
    cam.ty + cam.dist * Math.cos(cam.phi),
    cam.tz + cam.dist * Math.sin(cam.phi) * Math.cos(cam.theta)
  );
  camera.lookAt(cam.tx, cam.ty, cam.tz);
}
applyCam();

// ---------- joint definitions ----------
const JOINT_DEFS = [
  { key: 'center',    label: 'Pinggang', labelEn: 'Waist',        mmd: ['センター', 'center', 'root'] },
  { key: 'lower',     label: 'Badan bawah', labelEn: 'Lower body',     mmd: ['下半身'] },
  { key: 'upper',     label: 'Badan atas', labelEn: 'Upper body',      mmd: ['上半身'] },
  { key: 'chest',     label: 'Dada', labelEn: 'Chest',            mmd: ['上半身2', '上半身２'] },
  { key: 'neck',      label: 'Leher', labelEn: 'Neck',           mmd: ['首'] },
  { key: 'head',      label: 'Kepala', labelEn: 'Head',          mmd: ['頭'] },
  { key: 'shoulderL', label: 'Bahu kiri', labelEn: 'Left shoulder',       mmd: ['左肩'] },
  { key: 'armL',      label: 'Lengan kiri', labelEn: 'Left arm',     mmd: ['左腕'] },
  { key: 'elbowL',    label: 'Siku kiri', labelEn: 'Left elbow',       mmd: ['左ひじ', '左肘'] },
  { key: 'wristL',    label: 'Tangan kiri', labelEn: 'Left hand',     mmd: ['左手首'] },
  { key: 'shoulderR', label: 'Bahu kanan', labelEn: 'Right shoulder',      mmd: ['右肩'] },
  { key: 'armR',      label: 'Lengan kanan', labelEn: 'Right arm',    mmd: ['右腕'] },
  { key: 'elbowR',    label: 'Siku kanan', labelEn: 'Right elbow',      mmd: ['右ひじ', '右肘'] },
  { key: 'wristR',    label: 'Tangan kanan', labelEn: 'Right hand',    mmd: ['右手首'] },
  { key: 'thighL',    label: 'Paha kiri', labelEn: 'Left thigh',       mmd: ['左足'] },
  { key: 'kneeL',     label: 'Lutut kiri', labelEn: 'Left knee',      mmd: ['左ひざ', '左膝'] },
  { key: 'ankleL',   label: 'Kaki kiri', labelEn: 'Left foot',       mmd: ['左足首'] },
  { key: 'thighR',    label: 'Paha kanan', labelEn: 'Right thigh',      mmd: ['右足'] },
  { key: 'kneeR',     label: 'Lutut kanan', labelEn: 'Right knee',     mmd: ['右ひざ', '右膝'] },
  { key: 'ankleR',   label: 'Kaki kanan', labelEn: 'Right foot',      mmd: ['右足首'] },
];

let modelRoot = null;      // THREE.Group holding current model
let joints = [];           // {key,label,obj,rest:Quaternion,delta:[x,y,z]deg,dot}
let selected = null;
let showDots = true;
let mode = 'pose';           // 'pose' | 'geser' | 'kamera'
let currentMesh = null;      // SkinnedMesh when an MMD model is loaded
let allBones = [];           // [{bone, restPos, restQuat}]
let motion = null;           // {helper, action, clip, playing, name}
let characters = [];         // [{root,objByKey,mesh,allBones,name,height,physHelper,home,offset,liftY}]
let activeChar = 0;
let importMode = 'replace';  // 'replace' | 'add' | 'accessoryL' | 'accessoryR'
let physicsOn = new URLSearchParams(location.search).get('physics') !== '0';
let ikDragOn = true;
let jiggleOn = true;
let jiggleStrength = 1; // 0..2 from the menu slider (spring softness)
let gravityAmount = 1; // 0..2 from the Gravitasi slider
const BREAST_DEFAULT = 1.2; // Breasts_L morph influence; Kaito asked for a
// large-chested default girl to test jiggle with (slider 0-200% = 0..2)
let defaultModelSource = null; // 'embedded-base64' once Sick parsed OK
let ammoReady = null;

function applyJoint(j) {
  const e = new THREE.Euler(j.delta[0] * D2R, j.delta[1] * D2R, j.delta[2] * D2R, 'XYZ');
  j.obj.quaternion.copy(j.rest).multiply(new THREE.Quaternion().setFromEuler(e));
  clearJiggleOffsetFor(j.obj);
}
function setDelta(j, x, y, z) {
  j.delta = [x, y, z].map(v => Math.max(-180, Math.min(180, v)));
  applyJoint(j);
  if (j === selected) syncSliders();
}
// Semantic axes: [maju/mundur, putar, samping] -> delta Euler [x,y,z] index+sign.
// Arms point sideways, so "maju" is a Y rotation for them, not X (X just twists).
function axisMap(key) {
  const side = key.endsWith('L') ? 'L' : key.endsWith('R') ? 'R' : null;
  // Sick's arm bones: local Y along the arm, local X forward, local Z up,
  // unlike MMD arm bones. Same semantic sliders, different Euler routing.
  if (characters[activeChar]?.kind === 'sick' && /^(shoulder|arm|elbow|wrist)/.test(key)) {
    return [[2, side === 'L' ? -1 : 1], [1, side === 'L' ? 1 : -1], [0, 1]];
  }
  if (/^(shoulder|arm|elbow|wrist)/.test(key)) {
    return [[1, side === 'L' ? -1 : 1], [0, side === 'L' ? 1 : -1], [2, side === 'L' ? 1 : -1]];
  }
  if (/^thigh/.test(key)) return [[0, -1], [1, 1], [2, side === 'L' ? 1 : -1]];
  if (/^(knee|ankle)/.test(key)) return [[0, 1], [1, 1], [2, side === 'L' ? 1 : -1]];
  return [[0, 1], [1, 1], [2, 1]];
}
function getSemantic(j) {
  return axisMap(j.key).map(([idx, sign]) => j.delta[idx] * sign);
}
function setSemantic(j, sem) {
  const d = [0, 0, 0];
  axisMap(j.key).forEach(([idx, sign], i) => { d[idx] = sem[i] * sign; });
  setDelta(j, d[0], d[1], d[2]);
}

// ---------- mannequin ----------
function capsule(r, len, color) {
  const m = new THREE.Mesh(
    new THREE.CapsuleGeometry(r, len, 6, 14),
    new THREE.MeshStandardMaterial({ color, roughness: 0.65 })
  );
  m.frustumCulled = false;
  return m;
}
function buildMannequin() {
  const skin = 0xdcc3a5, cloth = 0x5b7fa6, dark = 0x3c4657;
  const root = new THREE.Group();
  const objs = {};
  const mk = (key, parent, x, y, z) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    parent.add(g);
    objs[key] = g;
    return g;
  };
  const center = mk('center', root, 0, 0.98, 0);
  const pelvis = capsule(0.13, 0.1, cloth); pelvis.scale.set(1.25, 0.8, 0.85); center.add(pelvis);
  const lower = mk('lower', center, 0, 0.06, 0);
  const belly = capsule(0.115, 0.12, cloth); belly.position.y = 0.1; lower.add(belly);
  const upper = mk('upper', lower, 0, 0.18, 0);
  const torso = capsule(0.13, 0.14, cloth); torso.position.y = 0.09; torso.scale.set(1.2, 1, 0.8); upper.add(torso);
  const chest = mk('chest', upper, 0, 0.2, 0);
  const chestM = capsule(0.125, 0.08, cloth); chestM.position.y = 0.05; chestM.scale.set(1.3, 1, 0.82); chest.add(chestM);
  const neck = mk('neck', chest, 0, 0.16, 0);
  const neckM = capsule(0.045, 0.05, skin); neckM.position.y = 0.03; neck.add(neckM);
  const head = mk('head', neck, 0, 0.09, 0);
  const headM = new THREE.Mesh(new THREE.SphereGeometry(0.115, 28, 22),
    new THREE.MeshStandardMaterial({ color: skin, roughness: 0.6 }));
  headM.position.y = 0.1; headM.scale.set(0.88, 1.08, 0.95); head.add(headM);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.12, 28, 22, 0, Math.PI * 2, 0, Math.PI * 0.55),
    new THREE.MeshStandardMaterial({ color: 0x4a3428, roughness: 0.85 }));
  hair.position.set(0, 0.115, -0.012); hair.scale.copy(headM.scale); head.add(hair);
  // simple face direction marker (nose)
  const nose = capsule(0.016, 0.02, skin); nose.rotation.x = Math.PI / 2; nose.position.set(0, 0.09, 0.11); head.add(nose);

  for (const side of ['L', 'R']) {
    const s = side === 'L' ? 1 : -1;
    const sh = mk('shoulder' + side, chest, s * 0.1, 0.11, 0);
    const arm = mk('arm' + side, sh, s * 0.09, 0, 0);
    const upperArm = capsule(0.05, 0.17, skin);
    upperArm.rotation.z = Math.PI / 2; upperArm.position.x = s * 0.13; arm.add(upperArm);
    const el = mk('elbow' + side, arm, s * 0.27, 0, 0);
    const fore = capsule(0.042, 0.15, skin);
    fore.rotation.z = Math.PI / 2; fore.position.x = s * 0.115; el.add(fore);
    const wr = mk('wrist' + side, el, s * 0.24, 0, 0);
    const hand = capsule(0.035, 0.07, skin);
    hand.rotation.z = Math.PI / 2; hand.position.x = s * 0.06; hand.scale.set(1, 1, 0.55); wr.add(hand);

    const th = mk('thigh' + side, lower, s * 0.095, -0.05, 0);
    const thighM = capsule(0.075, 0.26, dark); thighM.position.y = -0.19; th.add(thighM);
    const kn = mk('knee' + side, th, 0, -0.42, 0);
    const shin = capsule(0.055, 0.26, skin); shin.position.y = -0.19; kn.add(shin);
    const an = mk('ankle' + side, kn, 0, -0.42, 0);
    const foot = capsule(0.04, 0.1, dark);
    foot.rotation.x = Math.PI / 2; foot.position.set(0, -0.035, 0.055); foot.scale.set(0.9, 1, 0.7); an.add(foot);
  }
  return { root, objs };
}

// ---------- spring bone physics with world gravity ----------
// Bullet only moves rigid bodies the model ships with, and the bundled
// Sick has none, so hair/skirt/breasts used to stay glued to the body
// (Kaito: "rambutnya ga jatoh, dada ga ikut arah gravitasi"). This layer
// simulates each dynamic bone's tail point in world space with verlet
// integration: constant world gravity (-Y), a spring pulling the tail
// back to its base-pose position, damping, a fixed bone-length
// constraint and a per-kind angle limit. The simulated tail direction
// is converted back into a bone rotation offset each frame. Offsets are
// removed at the start of the next frame before the base pose (sliders,
// preset, VMD, Bullet) is evaluated, so they never accumulate.
// Bullet rule: on an imported MMD model with Bullet running, bones that
// a dynamic rigid body owns (rigidBodies type > 0) are skipped here so
// the two systems never fight over the same bone; breast bones without
// a rigid body still get spring gravity. With Bullet OFF the spring
// layer takes over hair/skirt/breasts on imported models too.
const BREAST_RE = /(左胸|右胸|乳|おっぱい|breast|boob|bust|oppai|mune)/i;
const HAIR_RE = /(hair|髪|前髪|後髪|横髪|twintail|ponytail|ahoge)/i;
const CLOTH_RE = /(skirt|ribbon|sleeve|スカート|リボン|袖)/i;
const SPRING_PARAMS = {
  // k: spring accel per unit tail offset (1/s^2); damp: 1/s;
  // max: max deflection from base direction (rad); grav: gravity share.
  breast:   { k: 280, damp: 5.5, max: 0.65, grav: 1 },
  hair:     { k: 60,  damp: 3.2, max: 1.15, grav: 1 },
  cloth:    { k: 90,  damp: 3.2, max: 1.25, grav: 0.85 },
  fallback: { k: 320, damp: 6.0, max: 0.16, grav: 0.5 },
};
function boneDepth(o) {
  let d = 0;
  while (o.parent) { d++; o = o.parent; }
  return d;
}
function setupJiggle(ch) {
  ch.root.updateMatrixWorld(true);
  const bones = [];
  ch.root.traverse(o => { if (o.isBone) bones.push(o); });
  // IK / control / dummy bones are handles, not hair: springing them
  // (Alicia's 髪IK deflected 119 deg) scrambles the whole chain.
  const usable = b => !/_end/i.test(b.name) && !/root/i.test(b.name)
    && !/IK|ＩＫ/i.test(b.name) && !/(操作|ダミー|dummy|control)/i.test(b.name);
  const breast = bones.filter(b => usable(b) && BREAST_RE.test(b.name)).slice(0, 6);
  const hair = bones.filter(b => usable(b) && HAIR_RE.test(b.name)
    && !breast.includes(b)).slice(0, 40);
  const cloth = bones.filter(b => usable(b) && CLOTH_RE.test(b.name)
    && !breast.includes(b) && !hair.includes(b)).slice(0, 36);
  const fallback = breast.length ? null
    : (ch.objByKey.chest || ch.objByKey.upper || null);
  // Bones a dynamic Bullet rigid body owns (imported MMD only).
  const rigid = ch.mesh?.geometry?.userData?.MMD?.rigidBodies || [];
  const skel = ch.mesh?.skeleton?.bones || [];
  const bulletOwned = new Set(rigid
    .filter(r => r.type > 0 && r.boneIndex >= 0 && skel[r.boneIndex])
    .map(r => skel[r.boneIndex]));
  const mkEntry = (bone, kind) => {
    // Tail point: first child bone/object position in bone-local space.
    // Leaf bones get a synthetic tail continuing the parent->bone line.
    let tailLocal = null;
    const child = bone.children.find(c => c.isBone) || bone.children[0];
    if (child && child.position.length() > 1e-5) {
      tailLocal = child.position.clone();
    } else {
      const p = bone.getWorldPosition(new THREE.Vector3());
      const pp = bone.parent
        ? bone.parent.getWorldPosition(new THREE.Vector3()) : p.clone();
      const dir = p.sub(pp);
      if (dir.lengthSq() < 1e-10) dir.set(0, -1, 0);
      dir.normalize().multiplyScalar(Math.max(ch.height, 0.01) * 0.06);
      tailLocal = bone.worldToLocal(p.clone().add(dir)).sub(bone.worldToLocal(p.clone()));
      if (tailLocal.length() < 1e-5) tailLocal.set(0, ch.height * 0.06, 0);
    }
    return {
      bone, kind, tailLocal,
      params: SPRING_PARAMS[kind],
      bulletOwned: bulletOwned.has(bone),
      depth: boneDepth(bone),
      pos: new THREE.Vector3(), prev: new THREE.Vector3(),
      pendingVel: new THREE.Vector3(),
      initialized: false, needsReset: true,
      lastQ: new THREE.Quaternion(),
      deflectDeg: 0, lastDir: new THREE.Vector3(0, -1, 0),
      phase: Math.random() * Math.PI * 2,
    };
  };
  const entries = [
    ...breast.map(b => mkEntry(b, 'breast')),
    ...hair.map(b => mkEntry(b, 'hair')),
    ...cloth.map(b => mkEntry(b, 'cloth')),
    ...(fallback ? [mkEntry(fallback, 'fallback')] : []),
  ].sort((a, b) => a.depth - b.depth);
  ch.jiggle = {
    entries,
    // Cached once: kinds Bullet owns (was a new Set every frame per model).
    bulletKinds: new Set(entries.filter(e => e.bulletOwned).map(e => e.kind)),
    breast: entries.filter(e => e.kind === 'breast'),
    hair: entries.filter(e => e.kind === 'hair'),
    cloth: entries.filter(e => e.kind === 'cloth'),
    fallback: entries.find(e => e.kind === 'fallback') || null,
    maxDeg: 0, phase: Math.random() * Math.PI * 2,
  };
  return ch.jiggle;
}
function jiggleEntries(ch) {
  return ch?.jiggle ? ch.jiggle.entries : [];
}
function removeJiggleOffsets(ch) {
  for (const e of jiggleEntries(ch)) {
    if (e.lastQ.angleTo(_identityQ) > 1e-6) {
      e.bone.quaternion.premultiply(_tmpQ.copy(e.lastQ).invert());
      e.lastQ.identity();
    }
  }
}
const _identityQ = new THREE.Quaternion();
const _tmpQ = new THREE.Quaternion();
function clearJiggleOffsetFor(bone) {
  // The bone was just written from its base pose (slider/preset/mirror),
  // so the stored offset no longer exists on it; forget it instead of
  // "removing" it next frame and corrupting the new pose.
  for (const ch of characters) {
    for (const e of jiggleEntries(ch)) if (e.bone === bone) e.lastQ.identity();
  }
}
function resetJiggleTracking(ch) {
  // Teleport-class change (preset, slot jump, load): restart tails at
  // their base-pose position next frame instead of exploding across.
  if (!ch?.jiggle) return;
  for (const e of ch.jiggle.entries) {
    e.needsReset = true;
    e.pendingVel.set(0, 0, 0);
  }
}
function jiggleImpulse(ch, pitchVel, rollVel) {
  if (!ch?.jiggle || !jiggleOn) return;
  const rootQ = ch.root.getWorldQuaternion(new THREE.Quaternion());
  for (const e of ch.jiggle.entries) {
    const L = Math.max(e.tailLocal.length(), 0.01);
    const v = new THREE.Vector3(
      rollVel * L * 2.2, pitchVel * L * 1.2, pitchVel * L * 2.2)
      .applyQuaternion(rootQ)
      .multiplyScalar(jiggleStrength * (e.kind === 'breast' ? 1 : 0.8));
    if (e.initialized && !e.needsReset) e.prev.addScaledVector(v, -1 / 60);
    else e.pendingVel.add(v);
  }
}
const _sv = Array.from({ length: 10 }, () => new THREE.Vector3());
const _sq = new THREE.Quaternion(), _sq2 = new THREE.Quaternion(), _sq3 = new THREE.Quaternion();
const _headC = new THREE.Vector3();
function bulletActiveFor(ch) {
  if (!physicsOn || ch.kind !== 'mmd') return false;
  if (ch.physHelper) return true;
  const idx = characters.indexOf(ch);
  return !!(motion && motion.charIdx === idx && globalThis.Ammo);
}
function updateJiggle(ch, dt, t) {
  const j = ch.jiggle;
  if (!j || !j.entries.length) return;
  if (!jiggleOn || jiggleStrength <= 0) {
    for (const e of j.entries) { e.initialized = false; e.deflectDeg = 0; }
    return;
  }
  dt = Math.min(Math.max(dt, 1 / 240), 0.05);
  const sub = Math.max(1, Math.min(6, Math.ceil(dt / (1 / 120))));
  const h = dt / sub;
  const bullet = bulletActiveFor(ch);
  // If Bullet owns any bone of a kind (hair chain, skirt), it owns the
  // whole system: springing the leftover leaf/IK-less bones of the same
  // chain tears it apart. Kinds Bullet does not touch still get spring.
  const bulletKinds = bullet ? j.bulletKinds : null;
  const gWorld = 9.8 * (Math.max(ch.height, 0.01) / 1.7) * gravityAmount;
  // Spring stiffness must scale with model height just like gravity does:
  // imported MMD models are ~20 units tall, and unscaled k made gravity
  // 12x stronger than the spring, so Tina's hair deflected 44-60 deg and
  // flew horizontal. kScale keeps the same equilibrium at any scale.
  const kScale = Math.max(ch.height, 0.01) / 1.7;
  const soft = 0.3 + 0.7 * jiggleStrength; // strength slider = softness
  ch.root.updateMatrixWorld(true);
  // Simple head sphere so long hair does not sink through the skull.
  let headC = null, headR = 0;
  const headObj = ch.objByKey.head;
  if (headObj) {
    headObj.getWorldPosition(_headC);
    headObj.getWorldQuaternion(_sq);
    headC = _headC.add(_sv[9].set(0, ch.height * 0.055, 0).applyQuaternion(_sq));
    headR = ch.height * 0.078;
  }
  for (const e of j.entries) {
    if (bullet && (e.bulletOwned || (e.kind !== 'breast' && bulletKinds.has(e.kind)))) {
      e.initialized = false;
      e.deflectDeg = 0;
      continue;
    }
    const P = e.bone.getWorldPosition(_sv[0]);
    const R = e.bone.localToWorld(_sv[1].copy(e.tailLocal));
    const L = P.distanceTo(R);
    if (!(L > 1e-6) || !isFinite(L)) continue;
    if (!e.initialized || e.needsReset) {
      e.pos.copy(R);
      e.prev.copy(R).addScaledVector(e.pendingVel, -h);
      e.pendingVel.set(0, 0, 0);
      e.initialized = true;
      e.needsReset = false;
    }
    const prm = e.params;
    // Short chain segments need proportionally stiffer springs: the
    // equilibrium tail offset is gravity/k regardless of bone length, so
    // a 0.3-unit hair segment deflects 3x the angle of a 1-unit one and
    // multi-segment strands curl into the face (Tina, Bullet OFF).
    const k = prm.k * kScale / soft * Math.max(0.6, Math.min(4, (ch.height * 0.05) / L));
    const dampF = Math.exp(-prm.damp * Math.max(0.5, 1.2 - 0.2 * jiggleStrength) * h);
    for (let s = 0; s < sub; s++) {
      const vel = _sv[2].copy(e.pos).sub(e.prev).multiplyScalar(dampF);
      e.prev.copy(e.pos);
      // accel = gravity + spring back to base tail (+ tiny idle on breasts)
      const acc = _sv[3].copy(R).sub(e.pos).multiplyScalar(k);
      acc.y -= gWorld * prm.grav;
      if (e.kind === 'breast' || e.kind === 'fallback') {
        acc.y += Math.sin(t * 1.6 + j.phase + e.phase) * gWorld * 0.012;
      }
      e.pos.add(vel).addScaledVector(acc, h * h);
      if (!isFinite(e.pos.x + e.pos.y + e.pos.z)) { e.pos.copy(R); e.prev.copy(R); }
      // Bone-length constraint.
      const dir = _sv[4].copy(e.pos).sub(P);
      if (dir.lengthSq() < 1e-12) dir.copy(R).sub(P);
      dir.normalize();
      e.pos.copy(P).addScaledVector(dir, L);
      // Head collision for hair tails.
      if (e.kind === 'hair' && headC) {
        const fromC = _sv[5].copy(e.pos).sub(headC);
        const d = fromC.length();
        if (d > 1e-6 && d < headR) {
          e.pos.copy(headC).addScaledVector(fromC.divideScalar(d), headR);
          const dir2 = _sv[4].copy(e.pos).sub(P).normalize();
          e.pos.copy(P).addScaledVector(dir2, L);
        }
      }
      // Angle limit from the base-pose direction.
      const dirRest = _sv[6].copy(R).sub(P).normalize();
      const dirSim = _sv[7].copy(e.pos).sub(P).normalize();
      const ang = dirRest.angleTo(dirSim);
      if (ang > prm.max) {
        _sq.setFromUnitVectors(dirRest, dirSim);
        _sq.slerp(_identityQ, 1 - prm.max / ang);
        e.pos.copy(P).addScaledVector(dirRest.applyQuaternion(_sq), L);
      }
    }
    const dirRest = _sv[6].copy(R).sub(P).normalize();
    const dirSim = _sv[7].copy(e.pos).sub(P).normalize();
    e.lastDir.copy(dirSim);
    e.deflectDeg = dirRest.angleTo(dirSim) / D2R;
    if (e.kind === 'breast' || e.kind === 'fallback') {
      j.maxDeg = Math.max(j.maxDeg, e.deflectDeg);
    }
    if (e.deflectDeg < 0.01) { e.lastQ.identity(); continue; }
    // World rotation delta -> bone-parent space, premultiplied on base.
    _sq.setFromUnitVectors(dirRest, dirSim);
    const parentQ = e.bone.parent
      ? e.bone.parent.getWorldQuaternion(_sq2) : _sq2.identity();
    const offset = _sq3.copy(parentQ).invert().multiply(_sq).multiply(parentQ);
    e.bone.quaternion.premultiply(offset);
    e.lastQ.copy(offset);
    e.bone.updateMatrixWorld(true); // children (hair chains) see new base
  }
}

// ---------- model switching ----------
function clearDots() {
  for (const j of joints) j.dot?.remove();
}
function setupJoints(objByKey, jointRest = null, savedDeltas = null) {
  clearDots();
  joints = [];
  for (const def of JOINT_DEFS) {
    const obj = objByKey[def.key];
    if (!obj) continue;
    const dot = document.createElement('div');
    dot.className = 'dot';
    stage.appendChild(dot);
    const j = { ...def, obj, rest: (jointRest && jointRest[def.key]) ? jointRest[def.key].clone() : obj.quaternion.clone(), delta: savedDeltas?.[def.key] ? [...savedDeltas[def.key]] : [0, 0, 0], dot };
    dot._joint = j; // unified stage pointer manager resolves dots via this
    joints.push(j);
  }
  buildChips();
  selectJoint(joints.find(j => j.key === 'armL') || joints[0]);
}
const MAX_CHARS = 3;
const SLOT_X = [0, 0.45, -0.45]; // model 1 center, 2 right, 3 left (x height)
function clampOffset(ch) {
  const lim = ch.height * 1.5;
  for (const a of ['x', 'y', 'z']) ch.offset[a] = Math.max(-lim, Math.min(lim, ch.offset[a]));
}
// Root position = home slot + user offset (drag/sliders) + preset lift.
// Keeping the three separate means presets never erase a manual move and
// dragging never erases the duduk/tidur/lompat height.
function applyCharPos(ch) {
  clampOffset(ch);
  ch.root.position.set(
    ch.home.x + ch.offset.x,
    ch.home.y + ch.offset.y + ch.liftY + (ch.groundShift || 0) + (ch.testLiftY || 0),
    ch.home.z + ch.offset.z);
}
function reassignHomes() {
  const h = Math.max(...characters.map(c => c.height), 0);
  characters.forEach((ch, i) => {
    ch.home = { x: SLOT_X[i] * h, y: 0, z: 0 };
    applyCharPos(ch);
    resetJiggleTracking(ch); // slot jump is not a drag, do not jiggle from it
  });
}
function registerChar(root, objByKey, name, mesh, bones, height, mode, opts = {}) {
  const ch = {
    root, objByKey, name, mesh, allBones: bones, height, physHelper: null,
    home: { x: 0, y: 0, z: 0 }, offset: { x: 0, y: 0, z: 0 }, liftY: 0, accessory: null,
    kind: opts.kind || (mesh ? 'mmd' : 'mannequin'),
    meshes: opts.meshes || (mesh ? [mesh] : []),
    breastSize: opts.breastSize ?? BREAST_DEFAULT,
    jointRest: opts.jointRest || null,
  };
  setupJiggle(ch);
  if (mode === 'add') {
    if (characters.length >= MAX_CHARS) {
      status(T('Sudah mentok 3 model. Hapus salah satu dulu kalau mau ganti.'));
      return null;
    }
    characters.push(ch);
    scene.add(root);
    reassignHomes();
    activateChar(characters.length - 1, { frame: true });
  } else {
    const prevH = sceneH;
    const wasEmpty = !characters.length;
    const old = characters[activeChar];
    if (old) { stopPhysics(old); scene.remove(old.root); }
    if (characters.length) characters[activeChar] = ch;
    else characters.push(ch);
    scene.add(root);
    reassignHomes();
    // Reframe only on first load or when the scene scale really changed
    // (manekin -> MMD); swapping similar-sized models keeps the camera.
    const ratio = Math.max(...characters.map(c => c.height)) / prevH;
    activateChar(activeChar, { frame: wasEmpty || ratio < 0.8 || ratio > 1.25 });
  }
  if (typeof silhouetteOn !== 'undefined' && silhouetteOn) applySilhouetteTo(ch);
  ch.restArmOut = measureRestArmOut(ch);
  // Ground the soles, not the bounding box: a stray vertex or long hair
  // below the feet used to leave imported models floating over the grid.
  const footY = footMinY(ch);
  ch.groundShift = (footY !== null && Math.abs(footY) < ch.height * 0.25) ? -footY : 0;
  applyCharPos(ch);
  return ch;
}
// World Y of sampled skinned vertices, same transform as the shader:
// matrixWorld * bindMatrixInverse * sum(w * boneMatrix) * bindMatrix * pos.
// Omitting the bind matrices double-counts the mesh offset and
// mis-grounds imported models (Tina sank 0.264 units).
function skinnedWorldYs(o, filterBone) {
  const pos = o.geometry.attributes.position;
  const si = o.geometry.attributes.skinIndex, sw = o.geometry.attributes.skinWeight;
  if (!pos || !si || !sw || !o.skeleton) return [];
  o.skeleton.update();
  const bm = o.skeleton.boneMatrices;
  const stride = Math.max(1, Math.floor(pos.count / 6000));
  const v = new THREE.Vector3(), acc = new THREE.Vector3(), tmp = new THREE.Vector3();
  const m = new THREE.Matrix4();
  const ys = [];
  for (let i = 0; i < pos.count; i += stride) {
    if (filterBone) {
      let fw = 0;
      for (let k = 0; k < 4; k++) if (filterBone[si.getComponent(i, k)]) fw += sw.getComponent(i, k);
      if (fw < 0.5) continue;
    }
    v.set(pos.getX(i), pos.getY(i), pos.getZ(i)).applyMatrix4(o.bindMatrix);
    acc.set(0, 0, 0);
    for (let k = 0; k < 4; k++) {
      const w = sw.getComponent(i, k); if (!w) continue;
      m.fromArray(bm, si.getComponent(i, k) * 16);
      tmp.copy(v).applyMatrix4(m);
      acc.addScaledVector(tmp, w);
    }
    acc.applyMatrix4(o.bindMatrixInverse).applyMatrix4(o.matrixWorld);
    ys.push(acc.y);
  }
  return ys;
}
function lowPercentile(ys, q) {
  if (!ys.length) return null;
  ys.sort((a, b) => a - b);
  return ys[Math.min(ys.length - 1, Math.floor(ys.length * q))];
}
// Lowest vertex weighted to an ankle/toe bone (the sole), or null.
function footMinY(ch) {
  ch.root.updateMatrixWorld(true);
  let ys = [];
  ch.root.traverse(o => {
    if (!o.isSkinnedMesh || !o.skeleton) return;
    const footBone = o.skeleton.bones.map(b => /(足首|つま先|toe|foot)/i.test(b.name));
    if (!footBone.some(Boolean)) return;
    ys = ys.concat(skinnedWorldYs(o, footBone));
  });
  return lowPercentile(ys, 0.01);
}

// Rest-pose upper-arm angle from straight-down, degrees outward (0 = arm
// hanging, 90 = T-pose horizontal). Sick/mannequin rest at 90, most PMX
// models rest in an A-pose around 35-55. Presets are authored against a
// 90-degree rest, so applyPreset converts the arm "samping" value into a
// world target instead of blindly adding it on top of the A-pose, which
// used to rotate imported arms past vertical into/behind the body with
// both hands meeting at the crotch (Kaito's Tina + Alicia).
function measureRestArmOut(ch) {
  const out = { armL: 90, armR: 90 };
  ch.root.updateMatrixWorld(true);
  for (const [key, elbowKey, side] of [['armL', 'elbowL', 1], ['armR', 'elbowR', -1]]) {
    const a = ch.objByKey[key], b = ch.objByKey[elbowKey];
    if (!a || !b) continue;
    const pa = a.getWorldPosition(new THREE.Vector3());
    const pb = b.getWorldPosition(new THREE.Vector3());
    const dx = (pb.x - pa.x) * side, dy = pb.y - pa.y;
    if (Math.hypot(dx, dy) > 1e-6) out[key] = Math.atan2(dx, -dy) / D2R;
  }
  return out;
}
// Lowest posed vertex (CPU skinning, sampled). Used to ground the
// duduk/tidur/lompat presets on the actual model instead of a fixed
// lift fraction tuned for Sick, which sank Alicia under the floor.
function posedMinY(ch) {
  ch.root.updateMatrixWorld(true);
  const accRoot = ch.accessory?.obj || null;
  let ys = [];
  ch.root.traverse(o => {
    if (!o.isMesh || !o.geometry?.attributes?.position) return;
    if (accRoot) { let n = o; while (n) { if (n === accRoot) return; n = n.parent; } }
    if (o.isSkinnedMesh) {
      // Ground on the body, not on hair/cloth/breast vertices: in tidur
      // the hair hangs through the floor (no floor collision in Bullet)
      // and used to drag the whole model down/up by several units.
      const dyn = o.skeleton.bones.map(b =>
        HAIR_RE.test(b.name) || CLOTH_RE.test(b.name) || BREAST_RE.test(b.name));
      const bodyBone = dyn.map(d => !d);
      ys = ys.concat(skinnedWorldYs(o, bodyBone.some(Boolean) ? bodyBone : null));
    }
    else {
      o.geometry.computeBoundingBox();
      const bb = o.geometry.boundingBox;
      if (bb) {
        const c = new THREE.Vector3();
        for (const cx of [bb.min.x, bb.max.x]) for (const cy of [bb.min.y, bb.max.y]) for (const cz of [bb.min.z, bb.max.z]) {
          c.set(cx, cy, cz).applyMatrix4(o.matrixWorld);
          ys.push(c.y);
        }
      }
    }
  });
  // 2nd percentile: stray vertices weighted to master/IK bones do not
  // follow the center rotation in tidur and sit far below the body.
  const y = lowPercentile(ys, 0.02);
  return y === null ? 0 : y;
}

function updateCharUI() {
  for (let i = 0; i < MAX_CHARS; i++) {
    const b = $('btnChar' + (i + 1));
    b.classList.toggle('on', i === activeChar && !!characters[i]);
    b.style.opacity = characters[i] ? '1' : '0.45';
  }
  $('btnAddChar').textContent = characters.length >= MAX_CHARS
    ? T('Mentok 3 model')
    : tf('+ Tambah model {}', characters.length + 1);
  $('btnAddDefault').textContent = characters.length >= MAX_CHARS
    ? T('Mentok 3 model') : T('+ Model bawaan');
}
function syncCharControls() {
  const ch = characters[activeChar];
  if (!ch) return;
  for (const [id, axis] of [['charX', 'x'], ['charY', 'y'], ['charZ', 'z']]) {
    const v = Math.round(ch.offset[axis] / ch.height * 100);
    $(id).value = v;
    $(id + 'Out').textContent = v;
  }
  $('charRot').value = Math.round(ch.root.rotation.y / D2R);
  $('charRotOut').textContent = $('charRot').value + '°';
  // Ukuran dada only exists on the bundled Sick (Breasts_L morph). For an
  // imported PMX the slider is disabled and labelled, never silently dead.
  const isSick = ch.kind === 'sick';
  $('breastSize').disabled = !isSick;
  $('breastSize').style.opacity = isSick ? '1' : '0.45';
  $('breastSize').value = Math.round(ch.breastSize * 100);
  $('breastSizeOut').textContent = isSick
    ? Math.round(ch.breastSize * 100) + '%' : T('model bawaan saja');
}
function activateChar(i, opts = {}) {
  if (!characters[i]) return;
  if (typeof jumpTest !== 'undefined' && jumpTest && jumpTest.ch !== characters[i]) stopJumpTest(true);
  // Persist slider deltas per character: switching models used to reset
  // every slider to 0 while the bones kept their pose, so the next slider
  // touch snapped the joint back toward rest.
  const prev = characters[activeChar];
  if (prev && prev !== characters[i] && joints.length) {
    prev.jointDeltas = Object.fromEntries(joints.map(j => [j.key, [...j.delta]]));
  }
  activeChar = i;
  const ch = characters[i];
  modelRoot = ch.root;
  currentMesh = ch.mesh;
  allBones = ch.allBones;
  $('modelName').textContent = displayName(ch.name) + (characters.length > 1 ? `  (model ${i + 1}/${characters.length})` : '');
  setupJoints(ch.objByKey, ch.jointRest, ch.jointDeltas);
  refreshMorphList();
  scaleScene(Math.max(...characters.map(c => c.height)));
  if (opts.frame) frameCamera(characters.length);
  updateCharUI();
  syncCharControls();
}
function setModel(root, objByKey, name) { registerChar(root, objByKey, name, null, [], 1.7, 'replace'); }
function useMannequin() {
  stopMotion(false);
  for (const ch of characters) { stopPhysics(ch); scene.remove(ch.root); }
  characters = [];
  activeChar = 0;
  const { root, objs } = buildMannequin();
  registerChar(root, objs, 'Manekin bawaan', null, [], 1.7, 'replace');
  applyPreset('santai');
}

// ---------- bundled default model (Sick, CC0) ----------
// Sick v1.1 by its BOOTH author, CC0 1.0 (third-party SDK/lilToon excluded
// and not bundled). Re-exported slim from sick.blend by tools/export-sick.py:
// expression morphs only, textures downscaled, T-pose rest so the MMD
// preset poses apply the same way as on an imported PMX model.
const SICK_JOINTS = {
  center: 'Hips', neck: 'Neck', head: 'Head',
  shoulderL: 'Shoulder_L', armL: 'UpperArm_L', elbowL: 'LowerArm_L', wristL: 'Hand_L',
  shoulderR: 'Shoulder_R', armR: 'UpperArm_R', elbowR: 'LowerArm_R', wristR: 'Hand_R',
  thighL: 'UpperLeg_L', kneeL: 'LowerLeg_L', ankleL: 'Foot_L',
  thighR: 'UpperLeg_R', kneeR: 'LowerLeg_R', ankleR: 'Foot_R',
};
// Insert an identity group at a bone's transform so two friendly joints can
// share one anatomical spot (Sick has Hips/Spine/Chest for the four MMD
// torso joints center/lower/upper/chest).
function insertVirtualJoint(bone) {
  const g = new THREE.Group();
  g.position.copy(bone.position);
  g.quaternion.copy(bone.quaternion);
  g.scale.copy(bone.scale);
  bone.parent.add(g);
  g.add(bone);
  bone.position.set(0, 0, 0);
  bone.quaternion.identity();
  bone.scale.set(1, 1, 1);
  return g;
}
// Set the Breasts_L morph on every mesh that carries it (body, cloth and
// skirt) so the outfit follows the chest instead of clipping through it.
function applyBreastSize(ch, value) {
  ch.breastSize = Math.max(0, Math.min(2, value));
  let hit = 0;
  for (const m of ch.meshes || []) {
    const idx = m.morphTargetDictionary?.Breasts_L;
    if (idx !== undefined && m.morphTargetInfluences) {
      m.morphTargetInfluences[idx] = ch.breastSize;
      hit++;
    }
  }
  return hit;
}
// The GLB ships embedded as base64 in sick-data.js (classic script tag).
// fetch() cannot load file:///android_asset URLs in Android WebView
// ("URL scheme file is not supported"), which is why v1.8 fell back to
// the mannequin on Kaito's phone even though the asset was in the APK.
function decodeEmbeddedGlb() {
  const b64 = window.__SICK_GLB_B64__;
  if (!b64) throw new Error(T('data model bawaan (sick-data.js) tidak termuat'));
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes.buffer;
}
async function parseDefaultModel() {
  let lastErr = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const gltf = await new GLTFLoader().parseAsync(decodeEmbeddedGlb(), '');
      defaultModelSource = 'embedded-base64';
      return gltf;
    } catch (err) {
      lastErr = err;
      console.error('parse model bawaan gagal, percobaan ' + (attempt + 1), err);
    }
  }
  throw lastErr;
}
let defaultModelLoading = false;
async function loadDefaultModel(mode = 'replace') {
  if (defaultModelLoading) return null;
  if (mode === 'add' && characters.length >= MAX_CHARS) {
    status(T('Sudah mentok 3 model. Hapus salah satu dulu kalau mau ganti.'));
    return null;
  }
  defaultModelLoading = true;
  status(T('Memuat model bawaan…'), 0);
  try {
    const gltf = await parseDefaultModel();
    const model = gltf.scene;
    const meshes = [];
    model.traverse(o => {
      if (o.isMesh) {
        meshes.push(o);
        o.frustumCulled = false;
        // Sick's textures live in the emissive channel; reading only the
        // base-color map renders her as a plain mannequin. Unlit basic
        // material with the emissive texture is the intended anime look.
        const convert = m => new THREE.MeshBasicMaterial({
          map: m.emissiveMap || m.map || null,
          color: 0xffffff,
          side: THREE.DoubleSide,
          transparent: /translucent/i.test(m.name || ''),
        });
        o.material = Array.isArray(o.material) ? o.material.map(convert) : convert(o.material);
      }
    });
    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    model.position.set(-center.x, -box.min.y, -center.z);
    const wrap = new THREE.Group();
    wrap.add(model);
    wrap.updateMatrixWorld(true);

    const byName = new Map();
    model.traverse(o => { if (o.isBone) byName.set(o.name, o); });
    const objByKey = {};
    for (const [key, boneName] of Object.entries(SICK_JOINTS)) {
      if (byName.has(boneName)) objByKey[key] = byName.get(boneName);
    }
    if (byName.has('Spine')) {
      objByKey.lower = insertVirtualJoint(byName.get('Spine'));
      objByKey.upper = byName.get('Spine');
    }
    if (byName.has('Chest')) objByKey.chest = insertVirtualJoint(byName.get('Chest'));
    const jointRest = {};
    for (const [key, obj] of Object.entries(objByKey)) jointRest[key] = obj.quaternion.clone();
    const boneRest = [...byName.values()].map(bone => ({
      bone, restPos: bone.position.clone(), restQuat: bone.quaternion.clone(),
    }));
    // Face mesh = the one with the most morphs (cloth/body/skirt now carry
    // the single Breasts_L morph and must not win this pick).
    const faceMesh = meshes.reduce((best, m) => {
      const n = m.morphTargetDictionary
        ? Object.keys(m.morphTargetDictionary).length : 0;
      const bn = best?.morphTargetDictionary
        ? Object.keys(best.morphTargetDictionary).length : -1;
      return n > bn ? m : best;
    }, null) || meshes[0] || null;

    stopMotion(false);
    if (mode === 'reset') {
      for (const ch of characters) { stopPhysics(ch); scene.remove(ch.root); }
      characters = [];
      activeChar = 0;
      mode = 'replace';
    }
    const ch = registerChar(wrap, objByKey, 'Sick (model bawaan)', faceMesh,
      boneRest, size.y || 1.31, mode,
      { kind: 'sick', meshes, jointRest, breastSize: BREAST_DEFAULT });
    if (!ch) return null;
    applyBreastSize(ch, BREAST_DEFAULT); // large chest by default (test jiggle)
    syncCharControls();
    applyPreset('santai');
    status(mode === 'add'
      ? tf('Model bawaan masuk sebagai model {}.', characters.length)
      : T('Model bawaan siap. Coba preset Tidur: rambut, rok, dan dada jatuh ikut gravitasi.'), 5500);
    return ch;
  } catch (err) {
    console.error(err);
    if (!characters.length) {
      useMannequin();
      status(tf('Model bawaan gagal dimuat, pakai manekin dulu. ({})', err.message || err), 8000);
    } else {
      status(tf('Model bawaan gagal dimuat: {}', err.message || err), 7000);
    }
    return null;
  } finally {
    defaultModelLoading = false;
  }
}

// ---------- MMD import ----------
function status(msg, ms = 3500) {
  lastStatus = (_tfPending && _tfPending.result === msg)
    ? { template: _tfPending.template, args: _tfPending.args }
    : { template: msg, args: [] };
  _tfPending = null;
  const el = $('status');
  el.textContent = msg;
  el.style.display = 'block';
  clearTimeout(status._t);
  if (ms) status._t = setTimeout(() => el.style.display = 'none', ms);
}

const texExt = /\.(png|jpe?g|bmp|tga|gif|webp|dds|sph|spa)$/i;
function mimeFor(name) {
  if (/\.png$/i.test(name)) return 'image/png';
  if (/\.jpe?g$/i.test(name)) return 'image/jpeg';
  if (/\.(bmp|sph|spa)$/i.test(name)) return 'image/bmp';
  if (/\.gif$/i.test(name)) return 'image/gif';
  if (/\.webp$/i.test(name)) return 'image/webp';
  return 'application/octet-stream';
}
const normPath = p => p.replace(/\\/g, '/').replace(/^\.\//, '').toLowerCase();
const baseName = p => normPath(p).split('/').pop();

function chooseModel(models) {
  return new Promise(resolve => {
    const box = $('chooser'), list = $('chooserList');
    list.innerHTML = '';
    for (const m of models) {
      const b = document.createElement('button');
      b.textContent = `${m.name}  (${(m.size / 1048576).toFixed(1)} MB)`;
      b.onclick = () => { box.style.display = 'none'; resolve(m.path); };
      list.appendChild(b);
    }
    $('chooserCancel').onclick = () => { box.style.display = 'none'; resolve(null); };
    box.style.display = 'flex';
  });
}

async function collectEntries(files) {
  const entries = new Map(); // normPath -> Blob
  for (const f of files) {
    if (/\.zip$/i.test(f.name)) {
      const buf = new Uint8Array(await f.arrayBuffer());
      const unzipped = unzipSync(buf);
      for (const [path, data] of Object.entries(unzipped)) {
        if (path.endsWith('/')) continue;
        entries.set(normPath(path), new Blob([data], { type: mimeFor(path) }));
      }
    } else {
      entries.set(normPath(f.name), f);
    }
  }
  return entries;
}

async function loadMeshFromEntries(entries, modelPath) {
  // blob URLs for textures, matched by full path or bare filename
  const urlByKey = new Map();
  for (const [path, blob] of entries) {
    if (!texExt.test(path)) continue;
    const url = URL.createObjectURL(blob);
    urlByKey.set(path, url);
    if (!urlByKey.has(baseName(path))) urlByKey.set(baseName(path), url);
  }
  const modelDir = modelPath.includes('/') ? modelPath.slice(0, modelPath.lastIndexOf('/') + 1) : '';
  const missingTex = new Set();
  const manager = new THREE.LoadingManager();
  const ownBlobUrls = new Set(urlByKey.values());
  manager.setURLModifier(url => {
    if (url.startsWith('data:') || ownBlobUrls.has(url)) return url;
    let clean = url;
    try { clean = decodeURIComponent(url); } catch (e) { /* keep raw */ }
    clean = normPath(clean.split('?')[0]);
    const hit = urlByKey.get(clean)
      || urlByKey.get(modelDir + clean)
      || urlByKey.get(baseName(clean));
    if (hit) return hit;
    // Sphere/toon maps are optional shading extras; warning about them
    // as "missing textures" only confuses (Alicia's *_s.bmp sphere maps).
    if (texExt.test(clean) && !/^toon\d+\.bmp$/i.test(baseName(clean))
        && !/(_s|sph|spa)\.(bmp|png)$/i.test(baseName(clean))
        && !/\.(sph|spa)$/i.test(baseName(clean))) {
      missingTex.add(baseName(clean));
    }
    return url;
  });

  status(T('Memuat model MMD…'), 0);
  const loader = new MMDLoader(manager);
  loader.setResourcePath('mmdtex/');
  const modelUrl = URL.createObjectURL(entries.get(modelPath));
  const mesh = await loader.loadAsync(modelUrl);
  mesh.frustumCulled = false;

  // Swap node/toon materials for plain WebGL materials (reliable in Android WebView)
  const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
  mesh.material = mats.map(m => {
    const col = m.color ? m.color.clone() : new THREE.Color(0xffffff);
    if (!m.map && col.r + col.g + col.b < 0.25) col.set(0xbfc7d4);
    // Alpha handling is the "eyes missing" fix: eyelash / hair / eye-shadow
    // materials carry alpha-cutout textures, but the loader only learns a
    // texture has alpha asynchronously, after this conversion copied
    // transparent=false. The cutout quads then rendered as solid black
    // slabs over the eyes. Cutout alphaTest on every mapped material is
    // harmless for opaque textures (alpha 1 everywhere) and restores
    // eyelashes/hair strands; genuinely translucent materials (opacity<1)
    // stay in the transparent pass with depthWrite off so they can never
    // occlude the eyes behind them.
    const opacity = m.opacity ?? 1;
    const translucent = opacity < 0.999;
    const mat = new THREE.MeshStandardMaterial({
    name: m.name || '',
    map: m.map || null,
    color: col,
    emissive: m.emissive ? m.emissive.clone() : 0x000000,
    emissiveMap: m.emissiveMap || null,
    transparent: translucent,
    opacity,
    alphaTest: m.map ? (translucent ? 0.02 : 0.45) : 0,
    depthWrite: !translucent,
    side: m.side ?? THREE.FrontSide,
    roughness: 0.85,
    metalness: 0,
    });
    if (m.map) {
      // If this texture never arrives (not selected / undecodable), drop the
      // broken map so the part shows light gray instead of black.
      const check = setInterval(() => {
        const img = m.map.image;
        if (img && (img.naturalWidth || img.width)) { clearInterval(check); return; }
        if (m.map.failed) {
          clearInterval(check);
          mat.map = null;
          if (mat.color.r + mat.color.g + mat.color.b < 0.9) mat.color.set(0xbfc7d4);
          mat.needsUpdate = true;
        }
      }, 500);
      setTimeout(() => clearInterval(check), 60000);
    }
    return mat;
  });

  return { mesh, missingTex };
}

async function importFiles(fileList) {
  const files = [...fileList];
  if (!files.length) return;
  if (importMode === 'add' && characters.length >= MAX_CHARS) {
    importMode = 'replace';
    status(T('Sudah mentok 3 model. Hapus salah satu dulu kalau mau ganti.'));
    return;
  }
  status(T('Membaca file…'), 0);
  try {
    const entries = await collectEntries(files);
    if (importMode === 'accessoryL' || importMode === 'accessoryR') {
      const side = importMode === 'accessoryL' ? 'L' : 'R';
      importMode = 'replace';
      await importAccessory(entries, side);
      return;
    }
    const modelPaths = [...entries.keys()].filter(p => /\.(pmx|pmd)$/i.test(p));
    if (!modelPaths.length && files.some(f => /\.(rar|7z)$/i.test(f.name))) {
      throw new Error(T('File .rar/.7z belum didukung app. Ekstrak dulu di HP, lalu pilih file .pmx + teksturnya sekaligus, atau ZIP folder modelnya.'));
    }
    if (!modelPaths.length) {
      const posePath = [...entries.keys()].find(p => /\.vpd$/i.test(p));
      const motionPath = [...entries.keys()].find(p => /\.vmd$/i.test(p));
      if ((posePath || motionPath) && currentMesh && characters[activeChar]?.kind === 'mmd') {
        if (posePath) await applyVpdBlob(entries.get(posePath), baseName(posePath));
        if (motionPath) await applyVmdBlob(entries.get(motionPath), baseName(motionPath));
        return;
      }
      throw new Error(T('Tidak ada file .pmx/.pmd di pilihan itu. Pilih ZIP folder modelnya, atau file .pmx + teksturnya sekaligus. File .vpd/.vmd bisa dipilih setelah modelnya masuk.'));
    }
    let modelPath = modelPaths[0];
    if (modelPaths.length > 1) {
      modelPath = await chooseModel(modelPaths.map(p => ({
        path: p, name: baseName(p), size: entries.get(p).size,
      })));
      if (!modelPath) { status(T('Import dibatalkan.')); return; }
    }

    const { mesh, missingTex } = await loadMeshFromEntries(entries, modelPath);
    // Keep the model at native MMD scale (physics rigid bodies assume it);
    // camera/ground/lights adapt to the model height instead.
    const wrap = new THREE.Group();
    wrap.add(mesh);
    const box = new THREE.Box3().setFromObject(mesh);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    mesh.position.set(-center.x, -box.min.y, -center.z);

    // Map bones to friendly joints
    const bones = mesh.skeleton ? mesh.skeleton.bones : [];
    const byName = new Map(bones.map(b => [b.name, b]));
    const objByKey = {};
    for (const def of JOINT_DEFS) {
      for (const n of def.mmd) {
        if (byName.has(n)) { objByKey[def.key] = byName.get(n); break; }
      }
    }
    if (!objByKey.center && bones.length) objByKey.center = bones[0];
    const found = Object.keys(objByKey).length;
    stopMotion(false);
    const boneRest = bones.map(bone => ({
      bone, restPos: bone.position.clone(), restQuat: bone.quaternion.clone(),
    }));
    const mode = importMode === 'add' ? 'add' : 'replace';
    importMode = 'replace';
    const added = registerChar(wrap, objByKey, baseName(modelPath), mesh, boneRest, size.y || 20, mode);
    if (!added) return; // mentok 3 model, status already shown
    applyPreset('santai');
    startPhysics(characters[activeChar]);
    // Pose/motion files picked (or zipped) together with the model
    const posePath = [...entries.keys()].find(p => /\.vpd$/i.test(p));
    const motionPath = [...entries.keys()].find(p => /\.vmd$/i.test(p));
    if (posePath) await applyVpdBlob(entries.get(posePath), baseName(posePath));
    if (motionPath) await applyVmdBlob(entries.get(motionPath), baseName(motionPath));
    if (missingTex.size) {
      status(tf('Model masuk, tapi tekstur ini belum kepilih: {}. Import ulang dan pilih juga file gambarnya ya.', [...missingTex].slice(0, 6).join(', ') + (missingTex.size > 6 ? ', …' : '')), 9000);
    } else if (mode === 'add') {
      status(tf('Model {} masuk! Ketuk modelnya atau pakai tombol Model 1/2/3 buat ganti model aktif.', characters.length), 6000);
    } else {
      status(tf('Model masuk! {} sendi siap dipose. Seret titik oranye ya.', found), 4500);
    }
  } catch (err) {
    console.error(err);
    status(tf('Gagal import: {}', err.message || err), 7000);
  }
}
$('btnImport').onclick = () => $('fileInput').click();
$('fileInput').addEventListener('change', e => { importFiles(e.target.files); e.target.value = ''; });
$('btnDefaultModel').onclick = () => { toggleMenu(false); loadDefaultModel('reset'); };

// ---------- chips / selection / sliders ----------
function buildChips() {
  const box = $('chips');
  box.innerHTML = '';
  for (const j of joints) {
    const c = document.createElement('button');
    c.className = 'chip';
    c.textContent = jointLabel(j);
    c.onclick = () => selectJoint(j);
    j.chip = c;
    box.appendChild(c);
  }
}
function selectJoint(j) {
  if (!j) return;
  selected = j;
  for (const o of joints) {
    o.dot.classList.toggle('sel', o === j);
    o.chip?.classList.toggle('sel', o === j);
  }
  j.chip?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  $('selName').innerHTML = `${jointLabel(j)} <span>${T('seret titiknya, atau pakai slider di bawah')}</span>`;
  syncSliders();
}
function syncSliders() {
  if (!selected) return;
  const sem = getSemantic(selected);
  ['rotX', 'rotY', 'rotZ'].forEach((id, i) => {
    $(id).value = Math.round(sem[i]);
    $(id + 'Out').textContent = Math.round(sem[i]) + '°';
  });
}
['rotX', 'rotY', 'rotZ'].forEach((id, i) => {
  $(id).addEventListener('input', e => {
    if (!selected) return;
    const sem = getSemantic(selected);
    sem[i] = +e.target.value;
    setSemantic(selected, sem);
  });
});

// ---------- unified stage pointer manager ----------
// Every pointer that lands on the stage (canvas OR joint dot) goes through
// one tracker. The old split handlers were the bug Kaito's friend hit: a
// first finger on a dot started a joint drag that swallowed every later
// pointer, so two-finger camera control died whenever a dot was touched,
// and a second finger landing on a dot hijacked a camera gesture into
// posing. Rules now:
//   1 finger on dot (Pose mode)  = drag that joint (only that pointerId)
//   1 finger empty area          = pan camera (Pose + Kamera), move model (Geser)
//   2 fingers anywhere, any mode = rotate/orbit + pinch zoom; a joint
//                                  drag in progress is cancelled and the
//                                  pose restored to before that drag
//   3rd+ finger                  = tracked but ignored; the first two
//                                  keep driving, pair re-anchors on lift
// Lifting one finger of a two-finger gesture never jumps: a remaining
// stage finger resumes one-finger control from its current position, a
// remaining dot finger stays dead until all fingers lift (no surprise
// posing). Pointercancel / window blur clear everything cleanly.
let uiHidden = false;
const pointers = new Map(); // pointerId -> {x,y,downX,downY,downT,onDot}
let dotGesture = null;      // active 1-finger joint drag
let singleGesture = false;  // active 1-finger stage drag (orbit/geser/pan)
let twoFingerUsed = false;  // suppress tap-to-activate after 2 fingers
let geserMoved = false;
let lastCentroid = null, lastPinch = 0;

function dotsVisibleNow() {
  return showDots && mode === 'pose' && !uiHidden;
}
function startDotGesture(e, j) {
  if (motion) { stopMotion(false); syncJointDeltasFromBones(); status(T('Motion berhenti, pose frame ini jadi pose manual.')); }
  selectJoint(j);
  const chain = ikDragOn ? IK_CHAINS[j.key] : null;
  let ikPlane = null;
  if (chain) {
    const p = j.obj.getWorldPosition(new THREE.Vector3());
    const n = camera.getWorldDirection(new THREE.Vector3());
    ikPlane = new THREE.Plane().setFromNormalAndCoplanarPoint(n, p);
  }
  dotGesture = {
    pointerId: e.pointerId, joint: j,
    startX: e.clientX, startY: e.clientY,
    startSem: getSemantic(j), chain, ikPlane,
    // Full pose snapshot so a second finger can cancel this drag cleanly,
    // including IK chains that moved two joints.
    snapshot: joints.map(o => [...o.delta]),
  };
}
function moveDotGesture(e) {
  const g = dotGesture, j = g.joint;
  if (g.chain) {
    const rect = renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1);
    const ray = new THREE.Raycaster();
    ray.setFromCamera(ndc, camera);
    const hit = new THREE.Vector3();
    if (ray.ray.intersectPlane(g.ikPlane, hit)) solveTwoBoneIK(g.chain, hit);
    return;
  }
  const dx = e.clientX - g.startX, dy = e.clientY - g.startY;
  setSemantic(j, [g.startSem[0] + dy * 0.6, g.startSem[1], g.startSem[2] - dx * 0.6]);
}
function cancelDotGesture() {
  if (!dotGesture) return;
  const snap = dotGesture.snapshot;
  dotGesture = null;
  joints.forEach((o, i) => { if (snap[i]) setDelta(o, snap[i][0], snap[i][1], snap[i][2]); });
  syncSliders();
}
function resetGestureAnchors() {
  const pts = [...pointers.values()];
  if (pts.length >= 2) {
    lastCentroid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
    lastPinch = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
  } else {
    lastCentroid = null;
    lastPinch = 0;
  }
}
function isStageUiTarget(t) {
  return !!(t && t.closest && t.closest('#modeBar,#menu,#chooser,#btnShotFloat,#btnUiShow,#btnCamExit'));
}
stage.addEventListener('pointerdown', e => {
  if (e.button > 0 || isStageUiTarget(e.target) || pointers.has(e.pointerId)) return;
  const dotEl = e.target && e.target.closest ? e.target.closest('.dot') : null;
  const joint = dotEl ? dotEl._joint : null;
  pointers.set(e.pointerId, {
    x: e.clientX, y: e.clientY, downX: e.clientX, downY: e.clientY,
    downT: performance.now(), onDot: !!joint,
  });
  try { stage.setPointerCapture(e.pointerId); } catch { /* synthetic events */ }
  e.preventDefault();
  if (pointers.size === 1) {
    twoFingerUsed = false;
    geserMoved = false;
    if (mode === 'pose' && joint && dotsVisibleNow()) startDotGesture(e, joint);
    else singleGesture = true;
  } else if (pointers.size === 2) {
    // Second finger anywhere: camera takes over, joint drag cancelled.
    twoFingerUsed = true;
    singleGesture = false;
    cancelDotGesture();
    resetGestureAnchors();
  }
  // 3rd+ finger: tracked above, drives nothing, breaks nothing.
});
stage.addEventListener('pointermove', e => {
  const prev = pointers.get(e.pointerId);
  if (!prev) return;
  const dx = e.clientX - prev.x, dy = e.clientY - prev.y;
  prev.x = e.clientX; prev.y = e.clientY;
  if (pointers.size >= 2) {
    const ids = [...pointers.keys()];
    if (e.pointerId !== ids[0] && e.pointerId !== ids[1]) return; // extra finger
    const [a, b] = [...pointers.values()];
    const centroid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    const pinch = Math.hypot(a.x - b.x, a.y - b.y);
    if (lastCentroid) {
      cam.theta -= (centroid.x - lastCentroid.x) * 0.008;
      cam.phi -= (centroid.y - lastCentroid.y) * 0.008;
    }
    if (lastPinch > 0 && pinch > 0) cam.dist *= lastPinch / pinch;
    lastCentroid = centroid;
    lastPinch = pinch;
    applyCam();
    return;
  }
  if (dotGesture) {
    if (e.pointerId === dotGesture.pointerId) moveDotGesture(e);
    return;
  }
  if (!singleGesture) return; // dead finger left over from a 2-finger gesture
  if (mode === 'pose' || mode === 'kamera') {
    // Kaito's scheme: 1 finger on empty area pans the camera, 2 fingers
    // rotate. Same in free-camera mode so the hands never relearn.
    panCamera(dx, dy);
  } else if (mode === 'geser') {
    const ch = characters[activeChar];
    if (ch && (dx || dy)) {
      const { right, up } = camRightUp();
      const wpp = worldPerPixel();
      ch.offset.x += (right.x * dx - up.x * dy) * wpp;
      ch.offset.y += (right.y * dx - up.y * dy) * wpp;
      ch.offset.z += (right.z * dx - up.z * dy) * wpp;
      applyCharPos(ch);
      syncCharControls();
      geserMoved = true;
    }
  }
});
// Pan: move the camera target opposite the finger so the scene follows it.
function panCamera(dx, dy) {
  const { right, up } = camRightUp();
  const wpp = worldPerPixel();
  cam.tx += (-right.x * dx + up.x * dy) * wpp;
  cam.ty += (-right.y * dx + up.y * dy) * wpp;
  cam.tz += (-right.z * dx + up.z * dy) * wpp;
  applyCam();
}
function endPointer(e) {
  const p = pointers.get(e.pointerId);
  if (!p) return;
  const wasSize = pointers.size;
  pointers.delete(e.pointerId);
  const cancelled = e.type === 'pointercancel';
  if (dotGesture && e.pointerId === dotGesture.pointerId) {
    if (cancelled) cancelDotGesture();
    else dotGesture = null; // normal finish: pose stays where dragged
  }
  if (pointers.size >= 2) { resetGestureAnchors(); return; }
  if (pointers.size === 1 && wasSize >= 2) {
    // One finger remains. A stage finger resumes 1-finger control from
    // where it is (no jump); a dot finger stays dead until it lifts.
    const rest = [...pointers.values()][0];
    singleGesture = !rest.onDot;
    geserMoved = false;
    resetGestureAnchors();
    return;
  }
  if (pointers.size > 0) return;
  // All fingers up.
  singleGesture = false;
  resetGestureAnchors();
  if (mode === 'geser' && geserMoved) resetPhysics(characters[activeChar]);
  geserMoved = false;
  const moved = Math.hypot(e.clientX - p.downX, e.clientY - p.downY);
  if (!cancelled && !twoFingerUsed && !p.onDot && wasSize === 1
      && moved < 12 && performance.now() - p.downT < 600
      && characters.length > 1) {
    const idx = pickCharAt(e.clientX, e.clientY);
    if (idx >= 0 && idx !== activeChar) {
      activateChar(idx);
      status(tf('Model {} aktif: {}', idx + 1, displayName(characters[idx].name)), 2500);
    }
  }
  twoFingerUsed = false;
}
stage.addEventListener('pointerup', endPointer);
stage.addEventListener('pointercancel', endPointer);
stage.addEventListener('contextmenu', e => e.preventDefault());
function clearAllPointers() {
  cancelDotGesture();
  pointers.clear();
  singleGesture = false;
  twoFingerUsed = false;
  geserMoved = false;
  resetGestureAnchors();
}
addEventListener('blur', clearAllPointers);
document.addEventListener('visibilitychange', () => { if (document.hidden) clearAllPointers(); });
stage.addEventListener('wheel', e => { cam.dist *= e.deltaY > 0 ? 1.1 : 0.9; applyCam(); }, { passive: true });

// World units per screen pixel at the camera target depth.
function worldPerPixel() {
  const h = stage.clientHeight || 1;
  return 2 * cam.dist * Math.tan(camera.fov * D2R / 2) / h;
}
function camRightUp() {
  camera.updateMatrixWorld(true);
  const e = camera.matrixWorld.elements;
  return {
    right: new THREE.Vector3(e[0], e[1], e[2]),
    up: new THREE.Vector3(e[4], e[5], e[6]),
  };
}
function pickCharAt(clientX, clientY) {
  const rect = renderer.domElement.getBoundingClientRect();
  const ndc = new THREE.Vector2(
    ((clientX - rect.left) / rect.width) * 2 - 1,
    -((clientY - rect.top) / rect.height) * 2 + 1);
  const ray = new THREE.Raycaster();
  camera.updateMatrixWorld(true);
  ray.setFromCamera(ndc, camera);
  let best = -1, bestDist = Infinity;
  characters.forEach((ch, i) => {
    ch.root.updateMatrixWorld(true);
    // Bounding box per character (bind-pose box for skinned meshes);
    // raycasting the SkinnedMesh itself would test the bind pose, not the pose.
    const box = new THREE.Box3().setFromObject(ch.root);
    if (box.isEmpty()) return;
    box.expandByScalar(ch.height * 0.08);
    const hit = ray.ray.intersectBox(box, new THREE.Vector3());
    if (hit) {
      const d = hit.distanceTo(ray.ray.origin);
      if (d < bestDist) { bestDist = d; best = i; }
    }
  });
  return best;
}

// ---------- modes ----------
// Pose:   drag dot = pose, 1 finger empty area = pan camera, 2 fingers
//         anywhere = rotate+pinch (joint drag cancels cleanly)
// Geser:  1 finger anywhere = move active model, 2 fingers = rotate+pinch
// Kamera: free camera, full-screen, no mode bar / rotate button at all:
//         1 finger = pan, 2 fingers = rotate+pinch, only a small exit
//         button and PNG stay in the corners
// Tap (minimal movement) on a model makes it the active model.
const MODE_HINTS = {
  pose: 'Mode Pose: seret titik buat pose, 1 jari area kosong geser kamera, 2 jari putar + zoom.',
  geser: 'Mode Geser model: 1 jari pindah model aktif, 2 jari putar + zoom kamera.',
  kamera: 'Kamera bebas: 1 jari geser, 2 jari putar + zoom. Ketuk ✕ di pojok buat balik ke Pose.',
};
function setMode(m, announce = true) {
  mode = m;
  document.querySelectorAll('#modeBar button').forEach(b =>
    b.classList.toggle('on', b.dataset.mode === m));
  document.body.classList.toggle('camClean', m === 'kamera');
  if (m === 'kamera') toggleMenu(false);
  requestAnimationFrame(resize); // stage height changes with topbar/panel
  if (announce) status(T(MODE_HINTS[m]), 3200);
}
document.querySelectorAll('#modeBar button').forEach(b => {
  b.onclick = () => setMode(b.dataset.mode);
});
function setUiHidden(hidden) {
  uiHidden = hidden;
  document.body.classList.toggle('uiHidden', hidden);
  if (hidden) toggleMenu(false);
  requestAnimationFrame(resize);
  if (hidden) status(T('UI disembunyikan. Ketuk 👁 UI di kiri bawah buat tampilkan lagi.'), 2800);
}
$('btnUi').onclick = () => setUiHidden(true);
$('btnUiShow').onclick = () => setUiHidden(false);
$('btnCamExit').onclick = () => setMode('pose');

// ---------- presets ----------
const PRESETS = {
  tpose: {},
  santai: { armL: [0, 0, -70], armR: [0, 0, -70], elbowL: [12, 0, -2], elbowR: [12, 0, -2], head: [4, 0, 0] },
  // Wave: upper arm diagonal up-out, elbow bent so the forearm rises
  // beside the head with the palm showing. The old samping 148 crossed
  // the arm over the head with a nearly straight elbow, which read as
  // raising a hand in class, and the wide sleeve covered the face.
  melambai: { armL: [0, 0, -70], elbowL: [12, 0, -2], armR: [14, 0, 44], elbowR: [0, 0, 42], wristR: [0, 0, 14], head: [0, -8, 6], chest: [0, -6, 0] },
  lari: {
    center: [14, 0, 0], chest: [10, -14, 0], head: [-14, 8, 0],
    armL: [-50, -50, -70], elbowL: [95, 0, 0], armR: [50, -50, -70], elbowR: [85, 0, 0],
    thighL: [62, 0, 0], kneeL: [78, 0, 0], ankleL: [-15, 0, 0],
    thighR: [-38, 0, 0], kneeR: [30, 0, 0], ankleR: [25, 0, 0],
  },
  duduk: {
    thighL: [88, 0, 4], thighR: [88, 0, 4], kneeL: [88, 0, 0], kneeR: [88, 0, 0],
    armL: [18, 0, -70], armR: [18, 0, -70], elbowL: [22, 0, 0], elbowR: [22, 0, 0], upper: [6, 0, 0],
  },
  jalan: {
    center: [6, 0, 0], chest: [4, 10, 0], head: [-4, -6, 0],
    armL: [30, -40, -67], elbowL: [22, 0, 0], armR: [-30, -40, -67], elbowR: [22, 0, 0],
    thighL: [24, 0, 0], kneeL: [10, 0, 0], ankleL: [-6, 0, 0],
    thighR: [-16, 0, 0], kneeR: [26, 0, 0], ankleR: [14, 0, 0],
  },
  lompat: {
    center: [-8, 0, 0], chest: [-10, 0, 0], head: [8, 0, 0],
    armL: [0, 0, 140], elbowL: [12, 0, 0], armR: [0, 0, 140], elbowR: [12, 0, 0],
    thighL: [38, 0, 8], kneeL: [72, 0, 0], ankleL: [30, 0, 0],
    thighR: [-18, 0, 8], kneeR: [55, 0, 0], ankleR: [35, 0, 0],
  },
  idol: {
    center: [0, -12, 4], chest: [-4, -8, 6], head: [0, 10, 10],
    armL: [0, 0, -70], elbowL: [55, 0, 0], armR: [25, 0, 128], elbowR: [0, 0, -38], wristR: [0, 0, -18],
    thighL: [6, 0, 4], kneeL: [8, 0, 0], thighR: [-14, 0, 10], kneeR: [34, 0, 0], ankleR: [28, 0, 0],
  },
  action: {
    center: [18, -38, 0], chest: [14, -30, 0], head: [-10, 52, 0],
    armL: [88, 0, -24], elbowL: [18, 0, 0], armR: [-52, 0, -68], elbowR: [64, 0, 0],
    thighL: [56, 0, 10], kneeL: [64, 0, 0], ankleL: [-14, 0, 0],
    thighR: [-34, 0, 12], kneeR: [18, 0, 0], ankleR: [22, 0, 0],
  },
  dudukLantai: {
    // Cross-legged floor sit. The old values made a hovering frog squat:
    // thighs forward + knees bent left the butt at knee height.
    thighL: [52, 30, 48], thighR: [52, -30, 48], kneeL: [128, 0, 0], kneeR: [128, 0, 0],
    ankleL: [15, 0, 0], ankleR: [15, 0, 0],
    armL: [22, 0, -83], armR: [22, 0, -83], elbowL: [10, 0, 0], elbowR: [10, 0, 0],
    upper: [8, 0, 0], head: [6, 0, 0],
  },
  tidur: {
    // Supine (face up). Positive center pitch laid the model face-down.
    center: [-88, 0, 0], chest: [4, 0, 0], head: [0, 0, 0],
    armL: [0, 0, -75], elbowL: [18, 0, 0], armR: [0, 0, -75], elbowR: [18, 0, 0],
    thighL: [10, 0, 4], kneeL: [16, 0, 0], thighR: [4, 0, 4], kneeR: [8, 0, 0],
  },
  belaDiri: {
    // Arm twist (putar -60) turns the elbow plane so the lead forearm
    // guards at chest height; without it both hands hung at the pelvis.
    center: [0, -15, 0], chest: [6, -10, 0], head: [0, 20, 0],
    armL: [45, -60, -65], elbowL: [55, 0, 0], armR: [35, -60, -70], elbowR: [100, 0, 0],
    thighL: [24, 0, 6], kneeL: [34, 0, 0], thighR: [-16, 0, 8], kneeR: [22, 0, 0], ankleL: [-8, 0, 0], ankleR: [12, 0, 0],
  },
};
function restoreAllBones() {
  const ch = characters[activeChar];
  if (ch) for (const e of jiggleEntries(ch)) e.lastQ.identity();
  for (const b of allBones) {
    b.bone.position.copy(b.restPos);
    b.bone.quaternion.copy(b.restQuat);
  }
  for (const j of joints) j.delta = [0, 0, 0];
}
function syncJointDeltasFromBones() {
  for (const j of joints) {
    const q = j.rest.clone().invert().multiply(j.obj.quaternion);
    const e = new THREE.Euler().setFromQuaternion(q, 'XYZ');
    j.delta = [e.x / D2R, e.y / D2R, e.z / D2R];
  }
  syncSliders();
}
function applyPreset(name) {
  if (typeof jumpTest !== 'undefined' && jumpTest) stopJumpTest(true);
  stopMotion(false);
  restoreAllBones();
  const p = PRESETS[name] || {};
  const ch = characters[activeChar];
  for (const j of joints) {
    const sem = [...(p[j.key] || [0, 0, 0])];
    // Arm "samping" in presets is authored against a T-pose rest (90 deg
    // outward). Convert to the same world arm direction on this model:
    // an A-pose PMX needs a much smaller delta, otherwise the arm rotates
    // past vertical into the body and the hands meet at the crotch.
    // Pose dasar (tpose) has no arm entry and stays exactly at rest.
    if ((j.key === 'armL' || j.key === 'armR') && p[j.key] && ch?.restArmOut) {
      let delta = (90 + sem[2]) - ch.restArmOut[j.key];
      delta = ((delta + 540) % 360) - 180;
      sem[2] = delta;
    }
    setSemantic(j, sem);
  }
  if (ch) {
    const prevLift = ch.liftY;
    const groundTarget = { duduk: 0, dudukLantai: 0, tidur: 0, jalan: 0, lari: 0, action: 0, belaDiri: 0, idol: 0, lompat: 0.08 }[name];
    if (groundTarget !== undefined) {
      // Ground on the posed mesh itself: fixed lift fractions tuned for
      // Sick sank PMX models under the floor (Alicia tidur minY -8.4).
      const minY = posedMinY(ch);
      ch.liftY += (ch.offset.y + groundTarget * ch.height) - minY;
      ch.liftY = Math.max(-0.75 * ch.height, Math.min(0.35 * ch.height, ch.liftY));
    } else {
      ch.liftY = 0;
    }
    const liftDelta = ch.liftY - prevLift;
    applyCharPos(ch);
    resetJiggleTracking(ch); // lift jump is an impulse below, not drag accel
    jiggleImpulse(ch, name === 'lompat' ? 1.0 : 0.55, (name.length % 3 - 1) * 0.3);
    if (liftDelta) jiggleImpulse(ch, liftDelta / ch.height * 2.2, 0);
  }
  // Restart Bullet AFTER the pose is applied. physics.reset() restores
  // bodies from the helper's beforePhysics snapshot, which still holds
  // the PREVIOUS pose at preset-click time, so dynamic hair/skirt bodies
  // teleported back and scrambled (tidur sank 5 units under the floor).
  // A fresh helper initializes bodies at the current pose instead.
  if (ch?.physHelper) { stopPhysics(ch); startPhysics(ch); }
  else resetPhysics();
}
document.querySelectorAll('[data-preset]').forEach(b => {
  b.onclick = () => { applyPreset(b.dataset.preset); toggleMenu(false); };
});
$('btnReset').onclick = () => applyPreset('tpose');
$('btnMirror').onclick = () => {
  const byKey = Object.fromEntries(joints.map(j => [j.key, j]));
  const done = new Set();
  for (const j of joints) {
    if (done.has(j.key)) continue;
    const pairKey = j.key.endsWith('L') ? j.key.slice(0, -1) + 'R'
      : j.key.endsWith('R') ? j.key.slice(0, -1) + 'L' : null;
    if (pairKey && byKey[pairKey]) {
      const a = [...j.delta], b = [...byKey[pairKey].delta];
      setDelta(j, b[0], -b[1], -b[2]);
      setDelta(byKey[pairKey], a[0], -a[1], -a[2]);
      done.add(j.key); done.add(pairKey);
    } else {
      setDelta(j, j.delta[0], -j.delta[1], -j.delta[2]);
      done.add(j.key);
    }
  }
};
$('btnDots').onclick = e => {
  showDots = !showDots;
  e.target.textContent = tf('Titik: {}', showDots ? 'ON' : 'OFF');
  if (showDots && mode !== 'pose') status(T('Titik sendi cuma tampil di mode Pose, biar Geser/Kamera bersih.'));
};

// ---------- saved poses ----------
const POSE_KEY = 'mmdposer.poses';
const loadPoses = () => { try { return JSON.parse(localStorage.getItem(POSE_KEY)) || {}; } catch { return {}; } };
function refreshPoseList() {
  const sel = $('poseList');
  sel.innerHTML = '';
  for (const name of Object.keys(loadPoses())) {
    const o = document.createElement('option');
    o.value = o.textContent = name;
    sel.appendChild(o);
  }
  if (!sel.options.length) {
    const o = document.createElement('option');
    o.textContent = T('(belum ada pose tersimpan)');
    o.value = '';
    sel.appendChild(o);
  }
}
$('btnSavePose').onclick = () => {
  const name = $('poseName').value.trim() || ('Pose ' + new Date().toLocaleTimeString('id-ID'));
  const poses = loadPoses();
  const ch = characters[activeChar];
  poses[name] = {
    joints: Object.fromEntries(joints.map(j => [j.key, j.delta.map(v => Math.round(v))])),
    liftY: ch ? ch.liftY / ch.height : 0,
    offset: ch ? { x: ch.offset.x / ch.height, y: ch.offset.y / ch.height, z: ch.offset.z / ch.height } : null,
    rotY: ch ? ch.root.rotation.y : 0,
  };
  try {
    localStorage.setItem(POSE_KEY, JSON.stringify(poses));
  } catch (e) {
    return status(T('Pose gagal disimpan: penyimpanan penuh. Hapus pose lama dulu.'));
  }
  refreshPoseList();
  $('poseList').value = name;
  status(tf('Pose "{}" tersimpan.', name));
};
$('btnLoadPose').onclick = () => {
  const poses = loadPoses();
  const p = poses[$('poseList').value];
  if (!p) return status(T('Pilih pose dulu.'));
  const jointMap = p.joints || p; // old saves were a bare joint map
  for (const j of joints) {
    const d = jointMap[j.key] || [0, 0, 0];
    setDelta(j, d[0], d[1], d[2]);
  }
  const ch = characters[activeChar];
  if (ch && p.joints) {
    ch.liftY = (p.liftY || 0) * ch.height;
    if (p.offset) {
      ch.offset = { x: p.offset.x * ch.height, y: p.offset.y * ch.height, z: p.offset.z * ch.height };
    }
    ch.root.rotation.y = p.rotY || 0;
    applyCharPos(ch);
    resetJiggleTracking(ch);
    syncCharControls();
  }
  status(T('Pose dimuat.'));
};
$('btnDelPose').onclick = () => {
  const poses = loadPoses();
  const name = $('poseList').value;
  if (!name || !poses[name]) return status(T('Pilih pose yang mau dihapus dulu.'));
  delete poses[name];
  localStorage.setItem(POSE_KEY, JSON.stringify(poses));
  refreshPoseList();
  status(tf('Pose "{}" dihapus.', name));
};
refreshPoseList();

// ---------- appearance ----------
const BGS = { studio: 0x2a2f3a, putih: 0xffffff, hitam: 0x0a0a0c, transparan: null };
document.querySelectorAll('[data-bg]').forEach(b => {
  b.onclick = () => {
    const v = BGS[b.dataset.bg];
    scene.background = v === null ? null : new THREE.Color(v);
    const showGround = b.dataset.bg === 'studio';
    ground.visible = grid.visible = showGround;
  };
});
$('lightAngle').addEventListener('input', e => {
  setLight(+e.target.value);
  $('lightAngleOut').textContent = e.target.value + '°';
});
$('fov').addEventListener('input', e => {
  camera.fov = +e.target.value;
  camera.updateProjectionMatrix();
  $('fovOut').textContent = e.target.value + '°';
});
$('btnCamReset').onclick = () => {
  cam.theta = 0.35; cam.phi = 1.25;
  frameCamera(characters.length || 1);
  toggleMenu(false);
};

// ---------- menu ----------
function toggleMenu(force) {
  const m = $('menu');
  m.style.display = (force !== undefined ? force : m.style.display !== 'block') ? 'block' : 'none';
}
$('btnMenu').onclick = () => toggleMenu();
$('btnMenuClose').onclick = () => toggleMenu(false);
document.querySelectorAll('[data-nav]').forEach(b => {
  b.onclick = () => {
    const el = $(b.dataset.nav), menu = $('menu');
    if (!el) return;
    // Scroll inside the sheet only, landing below the sticky header.
    menu.scrollTo({
      top: el.offsetTop - $('menuHeader').offsetHeight - 18,
      behavior: 'smooth',
    });
  };
});

// ---------- screenshot ----------
async function savePng(name) {
  // Canvas only, so UI/dots never enter the PNG. The frame loop restores
  // correct dot visibility on the next frame.
  joints.forEach(j => j.dot.style.display = 'none');
  renderer.render(scene, camera);
  const dataUrl = renderer.domElement.toDataURL('image/png');
  if (name && window.AndroidBridge && AndroidBridge.saveFile) {
    AndroidBridge.saveFile(name, dataUrl.split(',')[1], 'image/png');
  } else if (window.AndroidBridge && AndroidBridge.savePng) {
    AndroidBridge.savePng(dataUrl.split(',')[1]);
  } else {
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = name || 'mmd-pose.png';
    a.click();
  }
}
async function shootPng() {
  await savePng(null);
  status(T('PNG disimpan ke folder Pictures/MMDPoser 📸'));
}
$('btnShot').onclick = shootPng;
$('btnShotFloat').onclick = shootPng;




// ---------- phase 4: characters, accessory, fingers, camera, guides ----------
for (let i = 0; i < MAX_CHARS; i++) {
  $('btnChar' + (i + 1)).onclick = () => {
    if (characters[i]) activateChar(i);
    else status(tf('Belum ada model {}. Ketuk "+ Tambah model {}" lalu pilih file modelnya.', i + 1, characters.length + 1));
  };
}
$('btnAddDefault').onclick = () => {
  if (characters.length >= MAX_CHARS) return status(T('Sudah mentok 3 model. Hapus salah satu dulu kalau mau ganti.'));
  toggleMenu(false);
  loadDefaultModel('add');
};
$('btnAddChar').onclick = () => {
  if (characters.length >= MAX_CHARS) return status(T('Sudah mentok 3 model. Hapus salah satu dulu kalau mau ganti.'));
  importMode = 'add';
  $('fileInput').click();
};
$('btnRemoveChar').onclick = () => {
  if (characters.length < 2) return status(T('Cuma ada satu model. Pakai "Model bawaan" kalau mau reset ke model awal.'));
  stopMotion(false);
  const ch = characters[activeChar];
  stopPhysics(ch);
  scene.remove(ch.root);
  characters.splice(activeChar, 1);
  reassignHomes();
  activateChar(Math.min(activeChar, characters.length - 1), { frame: true });
  status(tf('Model dihapus, sisa {} model.', characters.length));
};
for (const [id, axis] of [['charX', 'x'], ['charY', 'y'], ['charZ', 'z']]) {
  $(id).addEventListener('input', e => {
    const ch = characters[activeChar];
    if (!ch) return;
    ch.offset[axis] = (+e.target.value) / 100 * ch.height;
    applyCharPos(ch);
    $(id + 'Out').textContent = e.target.value;
  });
  $(id).addEventListener('change', () => resetPhysics(characters[activeChar]));
}
$('btnResetPos').onclick = () => {
  const ch = characters[activeChar];
  if (!ch) return;
  ch.offset = { x: 0, y: 0, z: 0 };
  applyCharPos(ch);
  syncCharControls();
  resetPhysics(ch);
  status(tf('Posisi model {} direset ke slotnya.', activeChar + 1));
};
$('charRot').addEventListener('input', e => {
  const ch = characters[activeChar];
  if (!ch) return;
  const prevYaw = ch.root.rotation.y;
  ch.root.rotation.y = (+e.target.value) * D2R;
  jiggleImpulse(ch, 0, -(ch.root.rotation.y - prevYaw) * 2.4);
  $('charRotOut').textContent = e.target.value + '°';
});

async function importAccessory(entries, side) {
  const ch = characters[activeChar];
  const wrist = jointByKey('wrist' + side);
  if (!ch || !wrist) throw new Error(T('Model aktif tidak punya tulang tangan.'));
  const paths = [...entries.keys()].filter(p => /\.(pmx|pmd)$/i.test(p));
  if (!paths.length) throw new Error(T('Tidak ada file .pmx/.pmd aksesori di pilihan itu.'));
  let path = paths[0];
  if (paths.length > 1) {
    path = await chooseModel(paths.map(p => ({ path: p, name: baseName(p), size: entries.get(p).size })));
    if (!path) { status(T('Import aksesori dibatalkan.')); return; }
  }
  const { mesh } = await loadMeshFromEntries(entries, path);
  if (ch.accessory) ch.accessory.obj.removeFromParent();
  const holder = new THREE.Group();
  holder.add(mesh);
  wrist.obj.add(holder);
  ch.accessory = { obj: holder, side, name: baseName(path) };
  applyAccessorySliders();
  status(tf('Aksesori {} nempel di tangan {}. Atur geser/putar/ukuran di menu kalau belum pas.', baseName(path), T(side === 'L' ? 'kiri' : 'kanan')), 6000);
}
function applyAccessorySliders() {
  const ch = characters[activeChar];
  if (!ch?.accessory) return;
  const o = ch.accessory.obj;
  const unit = ch.height / 20; // MMD units
  o.position.set(0, (+$('accOff').value) / 100 * 4 * unit, 0);
  o.rotation.set(0, 0, (+$('accRot').value) * D2R);
  o.scale.setScalar((+$('accScale').value) / 100 * (ch.kind === 'mmd' ? 1 : ch.height / 20));
}
for (const id of ['accOff', 'accRot', 'accScale']) {
  $(id).addEventListener('input', e => {
    $(id + 'Out').textContent = e.target.value + (id === 'accRot' ? '°' : id === 'accScale' ? '%' : '');
    applyAccessorySliders();
  });
  $(id).addEventListener('change', () => {
    if (!characters[activeChar]?.accessory) {
      status(T('Belum ada aksesori di model aktif. Import dulu ke tangan kiri/kanan.'));
    }
  });
}
$('btnAccL').onclick = () => { importMode = 'accessoryL'; $('fileInput').click(); };
$('btnAccR').onclick = () => { importMode = 'accessoryR'; $('fileInput').click(); };
$('btnAccRemove').onclick = () => {
  const ch = characters[activeChar];
  if (!ch?.accessory) return status(T('Tidak ada aksesori di model aktif.'));
  ch.accessory.obj.removeFromParent();
  ch.accessory = null;
  status(T('Aksesori dilepas.'));
};

// fingers: curl values per finger [thumb,index,middle,ring,pinky], 0..1
const FINGER_POSES = {
  terbuka: [0, 0, 0, 0, 0],
  kepal: [0.7, 1, 1, 1, 1],
  peace: [0.8, 0, 0, 1, 1],
  nunjuk: [0.8, 0, 1, 1, 1],
  pegang: [0.45, 0.62, 0.62, 0.62, 0.62],
};
const FINGER_NAMES = [['親指'], ['人指', '人差指'], ['中指'], ['薬指'], ['小指']];
let fingerSide = 'L';
for (const [id, side] of [['btnFingerL', 'L'], ['btnFingerR', 'R'], ['btnFingerBoth', 'both']]) {
  $(id).onclick = () => {
    fingerSide = side;
    for (const b of ['btnFingerL', 'btnFingerR', 'btnFingerBoth']) $(b).classList.remove('on');
    $(id).classList.add('on');
  };
}
const FINGER_EN = ['Thumb', 'Index', 'Middle', 'Ring', 'Little'];
const FINGER_EN_SEG = ['Proximal', 'Intermediate', 'Distal'];
function applyFingerPose(poseName) {
  const ch = characters[activeChar];
  if (!ch?.allBones?.length) return status(T('Model aktif tidak punya tulang jari.'));
  if (ch.kind === 'sick') {
    const curls = FINGER_POSES[poseName];
    const sides = fingerSide === 'both' ? ['L', 'R'] : [fingerSide];
    let hit = 0;
    for (const side of sides) {
      FINGER_EN.forEach((fname, fi) => {
        FINGER_EN_SEG.forEach((seg, segIdx) => {
          const bone = ch.allBones.find(b => b.bone.name === fname + seg + '_' + side);
          if (!bone) return;
          hit++;
          const ang = curls[fi] * [62, 78, 52][segIdx] * (fi === 0 ? 0.55 : 1);
          const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(ang * D2R, 0, 0));
          bone.bone.quaternion.copy(bone.restQuat).multiply(q);
        });
      });
    }
    status(hit ? tf('Pose jari: {}', fingerLabel(poseName)) : T('Model ini tidak punya tulang jari standar.'), 2500);
    return;
  }
  const curls = FINGER_POSES[poseName];
  const sides = fingerSide === 'both' ? ['L', 'R'] : [fingerSide];
  let hit = 0;
  for (const side of sides) {
    const prefix = side === 'L' ? '左' : '右';
    const sign = side === 'L' ? -1 : 1;
    FINGER_NAMES.forEach((names, fi) => {
      for (const seg of ['１', '２', '３', '1', '2', '3']) {
        const bone = ch.allBones.find(b =>
          b.bone.name.startsWith(prefix) && names.some(n => b.bone.name.includes(n)) &&
          b.bone.name.endsWith(seg));
        if (!bone) continue;
        hit++;
        const segIdx = '１２３'.indexOf(seg) >= 0 ? '１２３'.indexOf(seg) : '123'.indexOf(seg);
        const ang = curls[fi] * [62, 78, 52][segIdx] * (fi === 0 ? 0.55 : 1);
        const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, sign * ang * D2R));
        bone.bone.quaternion.copy(bone.restQuat).multiply(q);
      }
    });
  }
  status(hit ? tf('Pose jari: {}', fingerLabel(poseName)) : T('Model ini tidak punya tulang jari standar.'), 2500);
}
document.querySelectorAll('[data-finger]').forEach(b => {
  b.onclick = () => applyFingerPose(b.dataset.finger);
});

// camera presets + turntable + 8-direction export
const CAM_PRESETS = {
  depan: { theta: 0, phi: 1.42, dist: 2.0, ty: 0.55 },
  samping: { theta: Math.PI / 2, phi: 1.42, dist: 2.0, ty: 0.55 },
  belakang: { theta: Math.PI, phi: 1.42, dist: 2.0, ty: 0.55 },
  atas: { theta: 0.35, phi: 0.25, dist: 2.3, ty: 0.4 },
  wajah: { theta: 0.25, phi: 1.32, dist: 0.62, ty: 0.88 },
  full: { theta: 0.35, phi: 1.35, dist: 2.7, ty: 0.5 },
};
function applyCamPreset(name) {
  const p = CAM_PRESETS[name];
  if (!p) return;
  cam.theta = p.theta; cam.phi = p.phi;
  cam.dist = p.dist * sceneH; cam.ty = p.ty * sceneH; cam.tx = 0; cam.tz = 0;
  applyCam();
}
document.querySelectorAll('[data-cam]').forEach(b => {
  b.onclick = () => applyCamPreset(b.dataset.cam);
});
let turntable = false;
$('btnTurntable').onclick = () => {
  turntable = !turntable;
  $('btnTurntable').textContent = 'Turntable: ' + (turntable ? 'ON' : 'OFF');
  $('btnTurntable').classList.toggle('on', turntable);
};
$('btnExport8').onclick = async () => {
  const saved = { ...cam };
  const wasDots = showDots;
  showDots = false; // frame loop + savePng hide the dots
  const dirs = lang === 'en' ? ['front', 'front-right', 'right', 'back-right', 'back', 'back-left', 'left', 'front-left']
    : ['depan', 'depan-kanan', 'kanan', 'belakang-kanan', 'belakang', 'belakang-kiri', 'kiri', 'depan-kiri'];
  for (let i = 0; i < 8; i++) {
    cam.theta = i * Math.PI / 4;
    cam.phi = 1.42; cam.dist = sceneH * 2.1; cam.ty = sceneH * 0.55; cam.tx = 0; cam.tz = 0;
    applyCam();
    renderer.render(scene, camera);
    await savePng('pose-' + dirs[i] + '.png');
  }
  Object.assign(cam, saved);
  showDots = wasDots;
  applyCam();
  status(T('8 PNG arah mata angin tersimpan di Download/MMDPoser.'));
};

// drawing guides: thirds overlay + silhouette
let thirdsOn = false;
$('btnThirds').onclick = () => {
  thirdsOn = !thirdsOn;
  $('thirds').style.display = thirdsOn ? 'block' : 'none';
  $('btnThirds').textContent = tf('Garis thirds: {}', thirdsOn ? 'ON' : 'OFF');
  $('btnThirds').classList.toggle('on', thirdsOn);
};
let silhouetteOn = false;
let savedMaterials = [];
function applySilhouetteTo(ch) {
  const black = new THREE.MeshBasicMaterial({ color: 0x111111 });
  ch.root.traverse(o => {
    if (o.isMesh && !savedMaterials.some(([m]) => m === o)) {
      savedMaterials.push([o, o.material]);
      o.material = black;
    }
  });
}
$('btnSilhouette').onclick = () => {
  silhouetteOn = !silhouetteOn;
  $('btnSilhouette').textContent = tf('Siluet: {}', silhouetteOn ? 'ON' : 'OFF');
  $('btnSilhouette').classList.toggle('on', silhouetteOn);
  if (silhouetteOn) {
    savedMaterials = [];
    for (const ch of characters) applySilhouetteTo(ch);
    scene.background = new THREE.Color(0xffffff);
    ground.visible = grid.visible = false;
  } else {
    for (const [o, m] of savedMaterials) o.material = m;
    savedMaterials = [];
    document.querySelector('[data-bg="studio"]')?.click();
  }
};

// ---------- phase 3: physics (Ammo/Bullet) ----------
async function ensureAmmo() {
  if (globalThis.Ammo) return true;
  if (!ammoReady) {
    ammoReady = (async () => {
      const [{ default: AmmoFactory }, { default: wasmB64 }] = await Promise.all([
        import('./ammo-factory.js'), import('./ammo-wasm.js'),
      ]);
      const bin = atob(wasmB64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      globalThis.Ammo = await AmmoFactory({ wasmBinary: bytes.buffer });
      return true;
    })().catch(e => { ammoReady = null; throw e; });
  }
  return ammoReady;
}
async function startPhysics(ch) {
  ch = ch || characters[activeChar];
  if (!ch) return;
  stopPhysics(ch);
  if (!physicsOn || ch.kind !== 'mmd' || !ch.mesh || (motion && motion.charIdx === characters.indexOf(ch))) return;
  try {
    await ensureAmmo();
    if (!physicsOn || !characters.includes(ch)) return;
    scene.updateMatrixWorld(true);
    const helper = new MMDAnimationHelper();
    helper.enable('materialMorph', false);
    helper.enable('ik', false); // manual posing: IK targets would fight the sliders
    helper.add(ch.mesh, { physics: true, physicsMode: 'sync', warmup: 30 });
    ch.physHelper = helper;
  } catch (e) {
    status(tf('Physics gagal jalan di model ini, pose manual tetap bisa. ({})', e.message), 6000);
  }
}
function stopPhysics(ch) {
  ch = ch || characters[activeChar];
  if (ch?.physHelper && ch.mesh) {
    try { ch.physHelper.remove(ch.mesh); } catch (e) { /* already gone */ }
  }
  if (ch) ch.physHelper = null;
}
function resetPhysics(ch) {
  ch = ch || characters[activeChar];
  const p = ch?.physHelper?.objects.get(ch.mesh)?.physics
    || (ch === characters[activeChar] ? motion?.helper.objects.get(currentMesh)?.physics : null);
  try { p?.reset(); } catch (e) { /* ignore */ }
}
$('btnPhysics').onclick = () => {
  physicsOn = !physicsOn;
  $('btnPhysics').textContent = 'Physics Bullet (import): ' + (physicsOn ? 'ON' : 'OFF');
  $('btnPhysics').classList.toggle('on', physicsOn);
  if (physicsOn) { characters.forEach(c => startPhysics(c)); status(T('Physics Bullet nyala buat model import. Tulang yang dipegang Bullet tidak digerakkan spring gravitasi, biar tidak dobel.'), 6000); }
  else { characters.forEach(c => stopPhysics(c)); restoreAllBones(); applyPreset('santai'); status(T('Physics Bullet mati. Spring gravitasi mengambil alih rambut/rok/dada.'), 6000); }
};
$('btnJiggle').onclick = () => {
  jiggleOn = !jiggleOn;
  $('btnJiggle').textContent = tf('Gravitasi rambut/rok/dada: {}', jiggleOn ? 'ON' : 'OFF');
  $('btnJiggle').classList.toggle('on', jiggleOn);
  if (!jiggleOn) characters.forEach(removeJiggleOffsets);
  status(jiggleOn ? T('Spring gravitasi nyala. Coba pose Tidur atau bungkuk, rambut/rok/dada jatuh ke arah lantai.')
    : T('Spring gravitasi mati, model balik persis ke pose dasar.'));
};
$('jiggleStrength').addEventListener('input', e => {
  jiggleStrength = (+e.target.value) / 100;
  $('jiggleStrengthOut').textContent = e.target.value + '%';
});
$('gravity').addEventListener('input', e => {
  gravityAmount = (+e.target.value) / 100;
  $('gravityOut').textContent = e.target.value + '%';
});
$('breastSize').addEventListener('input', e => {
  const ch = characters[activeChar];
  if (!ch || ch.kind !== 'sick') {
    status(T('Ukuran dada cuma buat model bawaan Sick. Model import ukurannya dari modelnya sendiri.'));
    syncCharControls();
    return;
  }
  applyBreastSize(ch, (+e.target.value) / 100);
  $('breastSizeOut').textContent = e.target.value + '%';
});
$('btnIk').onclick = () => {
  ikDragOn = !ikDragOn;
  $('btnIk').textContent = tf('IK seret tangan/kaki: {}', ikDragOn ? 'ON' : 'OFF');
  $('btnIk').classList.toggle('on', ikDragOn);
};

// ---------- phase 3: two-bone IK drag ----------
const IK_CHAINS = {
  wristL: ['armL', 'elbowL', 'wristL'], wristR: ['armR', 'elbowR', 'wristR'],
  ankleL: ['thighL', 'kneeL', 'ankleL'], ankleR: ['thighR', 'kneeR', 'ankleR'],
};
function jointByKey(key) { return joints.find(j => j.key === key); }
function rotateBoneWorld(obj, qWorldDelta) {
  const parentQ = new THREE.Quaternion();
  obj.parent.getWorldQuaternion(parentQ);
  const worldQ = new THREE.Quaternion();
  obj.getWorldQuaternion(worldQ);
  const newWorldQ = qWorldDelta.clone().multiply(worldQ);
  obj.quaternion.copy(parentQ.invert().multiply(newWorldQ));
  obj.updateMatrixWorld(true);
}
function solveTwoBoneIK(chainKeys, target) {
  const [ja, jb, jc] = chainKeys.map(jointByKey);
  if (!ja || !jb || !jc) return false;
  modelRoot.updateMatrixWorld(true);
  const A = ja.obj.getWorldPosition(new THREE.Vector3());
  const B = jb.obj.getWorldPosition(new THREE.Vector3());
  const C = jc.obj.getWorldPosition(new THREE.Vector3());
  const l1 = A.distanceTo(B), l2 = B.distanceTo(C);
  if (l1 < 1e-6 || l2 < 1e-6) return false;
  const toT = target.clone().sub(A);
  let d = toT.length();
  const maxD = (l1 + l2) * 0.999, minD = Math.abs(l1 - l2) * 1.001 + 1e-4;
  if (d < 1e-6) return false;
  const dir = toT.clone().divideScalar(d);
  d = Math.max(minD, Math.min(maxD, d));
  const T = A.clone().addScaledVector(dir, d);
  // elbow/knee pole: keep current bend side, fall back to facing direction
  let pole = B.clone().sub(A).addScaledVector(dir, -B.clone().sub(A).dot(dir));
  if (pole.lengthSq() < 1e-8) {
    const facing = new THREE.Vector3(0, 0, chainKeys[0].startsWith('thigh') ? 1 : -1);
    const center = jointByKey('center');
    if (center) facing.applyQuaternion(center.obj.getWorldQuaternion(new THREE.Quaternion()));
    pole = facing.addScaledVector(dir, -facing.dot(dir));
  }
  pole.normalize();
  const cosA = Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)));
  const sinA = Math.sqrt(1 - cosA * cosA);
  const Bp = A.clone().addScaledVector(dir, l1 * cosA).addScaledVector(pole, l1 * sinA);
  const q1 = new THREE.Quaternion().setFromUnitVectors(
    B.clone().sub(A).normalize(), Bp.clone().sub(A).normalize());
  rotateBoneWorld(ja.obj, q1);
  const B2 = jb.obj.getWorldPosition(new THREE.Vector3());
  const C2 = jc.obj.getWorldPosition(new THREE.Vector3());
  const q2 = new THREE.Quaternion().setFromUnitVectors(
    C2.clone().sub(B2).normalize(), T.clone().sub(B2).normalize());
  rotateBoneWorld(jb.obj, q2);
  syncJointDeltasFromBones();
  return true;
}

// ---------- phase 2: expressions, VPD pose, VMD motion ----------
const EXPR_PRESETS = {
  kedip: ['まばたき', '瞬き', 'blink'],
  senyum: ['笑い', 'にっこり', '笑顔', 'smile'],
  mulut: ['あ', '口開け', 'あー', 'mouth'],
};
function morphDict() {
  return (currentMesh && currentMesh.morphTargetDictionary) || {};
}
function refreshMorphList() {
  const sel = $('morphList');
  if (!sel) return;
  sel.innerHTML = '';
  const names = Object.keys(morphDict());
  if (!names.length) {
    const o = document.createElement('option');
    o.textContent = T('(model ini tidak punya morph)');
    o.value = '';
    sel.appendChild(o);
  } else {
    for (const n of names) {
      const o = document.createElement('option');
      o.value = o.textContent = n;
      sel.appendChild(o);
    }
  }
  syncMorphSlider();
}
function syncMorphSlider() {
  const name = $('morphList').value;
  const idx = morphDict()[name];
  const v = (idx !== undefined && currentMesh) ? currentMesh.morphTargetInfluences[idx] : 0;
  $('morphVal').value = Math.round(v * 100);
  $('morphValOut').textContent = Math.round(v * 100) + '%';
}
$('morphList').addEventListener('change', syncMorphSlider);
$('morphVal').addEventListener('input', e => {
  const idx = morphDict()[$('morphList').value];
  if (idx === undefined || !currentMesh) return;
  currentMesh.morphTargetInfluences[idx] = (+e.target.value) / 100;
  $('morphValOut').textContent = e.target.value + '%';
});
document.querySelectorAll('[data-expr]').forEach(b => {
  b.onclick = () => {
    if (!currentMesh) return status(T('Model aktif tidak punya morph ekspresi.'));
    const dict = morphDict();
    const clearExpr = () => {
      for (const names of Object.values(EXPR_PRESETS)) {
        for (const n of names) {
          if (dict[n] !== undefined) currentMesh.morphTargetInfluences[dict[n]] = 0;
        }
      }
    };
    if (b.dataset.expr === 'resetExpr') {
      clearExpr();
      syncMorphSlider();
      return status(T('Ekspresi direset.'));
    }
    const hit = (EXPR_PRESETS[b.dataset.expr] || []).find(n => dict[n] !== undefined);
    if (!hit) return status(T('Model ini tidak punya morph ekspresi itu. Coba pilih manual dari daftar morph.'));
    clearExpr();
    currentMesh.morphTargetInfluences[dict[hit]] = 1;
    $('morphList').value = hit;
    syncMorphSlider();
    status(tf('Ekspresi: {}', hit));
  };
});

async function applyVpdBlob(blob, name) {
  if (!currentMesh || characters[activeChar]?.kind !== 'mmd') throw new Error(T('Pose .vpd cuma buat model MMD yang diimport.'));
  stopMotion(false);
  const text = new TextDecoder('shift_jis').decode(await blob.arrayBuffer());
  const vpd = new MMDParser().parseVpd(text, true);
  const helper = new MMDAnimationHelper();
  helper.enable('materialMorph', false);
  helper.pose(currentMesh, vpd, { resetPose: true, ik: true, grant: true });
  if (vpd.morphs) {
    const dict = morphDict();
    for (const m of vpd.morphs) {
      if (dict[m.name] !== undefined) currentMesh.morphTargetInfluences[dict[m.name]] = m.weight;
    }
  }
  syncJointDeltasFromBones();
  syncMorphSlider();
  startPhysics(characters[activeChar]);
  status(tf('Pose {} diterapkan. Tinggal atur kamera lalu 📸 PNG.', name));
}

async function applyVmdBlob(blob, name) {
  if (!currentMesh || characters[activeChar]?.kind !== 'mmd') throw new Error(T('Motion .vmd cuma buat model MMD yang diimport.'));
  stopMotion(false);
  status(tf('Memuat motion {}…', name), 0);
  const loader = new MMDLoader();
  const url = URL.createObjectURL(blob);
  const clip = await new Promise((resolve, reject) => {
    loader.loadAnimation(url, currentMesh, resolve, undefined, reject);
  });
  stopPhysics(characters[activeChar]);
  if (physicsOn) { try { await ensureAmmo(); } catch (e) { /* motion without physics */ } }
  const helper = new MMDAnimationHelper();
  helper.enable('materialMorph', false);
  helper.add(currentMesh, {
    animation: clip,
    physics: physicsOn && !!globalThis.Ammo,
    physicsMode: 'sync', warmup: 30,
  });
  const action = helper.objects.get(currentMesh)?.mixer?.clipAction(clip);
  motion = { helper, action, clip, playing: true, name, charIdx: activeChar };
  $('motionBox').style.display = 'block';
  $('btnPlayPause').textContent = '⏸ Pause';
  status(tf('Motion {} jalan ({} detik). Pause di frame yang bagus buat reff pose.', name, clip.duration.toFixed(1)));
}
function stopMotion(restore = true) {
  if (!motion) return;
  try { motion.helper.remove(currentMesh); } catch (e) { /* already gone */ }
  motion = null;
  const box = $('motionBox');
  if (box) box.style.display = 'none';
  if (restore && currentMesh) {
    restoreAllBones();
    applyPreset('santai');
  }
  if (currentMesh) startPhysics(characters[activeChar]);
}
$('btnPlayPause').onclick = () => {
  if (!motion) return;
  motion.playing = !motion.playing;
  $('btnPlayPause').textContent = motion.playing ? '⏸ Pause' : '▶ Play';
  if (!motion.playing) status(tf('Motion di-pause di {}. Geser timeline atau langsung 📸 PNG.', fmtTime(motion.action.time)));
};
$('btnStopMotion').onclick = () => { stopMotion(true); status(T('Motion berhenti, balik ke pose manual.')); };
let scrubbing = false;
let motionSpeedVal = 1; // cached; frame loop must not query DOM per frame
$('motionSpeed').addEventListener('change', e => { motionSpeedVal = +e.target.value; });
$('motionSeek').addEventListener('pointerdown', () => scrubbing = true);
addEventListener('pointerup', () => scrubbing = false);
$('motionSeek').addEventListener('input', e => {
  if (!motion) return;
  motion.action.time = (+e.target.value) / 1000 * motion.clip.duration;
  const mch = characters[motion.charIdx];
  if (mch) for (const e2 of jiggleEntries(mch)) e2.lastQ.identity();
  motion.helper.update(0);
  $('motionTime').textContent = fmtTime(motion.action.time);
});
function fmtTime(t) {
  const m = Math.floor(t / 60), sec = Math.floor(t % 60);
  return m + ':' + String(sec).padStart(2, '0');
}
$('btnImportPose').onclick = () => $('fileInput').click();
$('btnExportVpd').onclick = () => {
  if (!currentMesh || characters[activeChar]?.kind !== 'mmd') return status(T('Export .vpd cuma buat model MMD yang diimport.'));
  const text = new MMDExporter().parseVpd(currentMesh, false);
  const name = 'pose-' + new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-') + '.vpd';
  if (window.AndroidBridge && AndroidBridge.saveFile) {
    AndroidBridge.saveFile(name, btoa(unescape(encodeURIComponent(text))), 'text/plain');
    status(tf('Pose disimpan sebagai {} di Download/MMDPoser.', name));
  } else {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
    a.download = name;
    a.click();
  }
};

// ---------- physics jump test ----------
// Kaito: "kasih animasi lompat buat ngeliat yang physic mana". One tap:
// the active model crouches, jumps, lands, pauses, repeats until tapped
// again. Bullet + spring keep running so hair/skirt/breasts react to the
// jump and landing. Colored markers sit on every dynamic bone so it is
// obvious WHICH parts have physics: color = kind, thick white ring =
// Bullet-owned, plain = spring gravity. Stopping restores the exact
// pose/position snapshot from before the test.
const PHYS_KIND_STYLE = {
  hair:    { label: 'rambut',    color: '#4cc9f0' },
  cloth:   { label: 'rok/baju',  color: '#ffd166' },
  breast:  { label: 'dada',      color: '#ff5d8f' },
  fallback:{ label: 'dada (fallback)', color: '#ff5d8f' },
  lain:    { label: 'lain-lain', color: '#b8f135' },
};
let jumpTest = null; // {ch, t, snapshot, markers:[{bone,kind,bullet,el}], landed}
function physMarkerBones(ch) {
  const seen = new Map();
  for (const e of jiggleEntries(ch)) {
    seen.set(e.bone, { bone: e.bone, kind: e.kind, bullet: e.bulletOwned });
  }
  // Dynamic Bullet bones the spring layer does not track (tails, chains
  // with nonstandard names) still count as physics parts.
  const rigid = ch.mesh?.geometry?.userData?.MMD?.rigidBodies || [];
  const skel = ch.mesh?.skeleton?.bones || [];
  for (const r of rigid) {
    if (r.type <= 0 || r.boneIndex < 0 || !skel[r.boneIndex]) continue;
    const bone = skel[r.boneIndex];
    if (seen.has(bone) || /IK|ＩＫ/i.test(bone.name)) continue;
    const kind = HAIR_RE.test(bone.name) ? 'hair'
      : CLOTH_RE.test(bone.name) ? 'cloth'
      : BREAST_RE.test(bone.name) ? 'breast' : 'lain';
    seen.set(bone, { bone, kind, bullet: true });
  }
  return [...seen.values()].slice(0, 140);
}
function renderPhysLegend() {
  if (!jumpTest) return;
  const counts = {};
  for (const m of jumpTest.markers) counts[m.kind] = (counts[m.kind] || 0) + 1;
  const parts = Object.entries(counts)
    .map(([k, n]) => `<span style="color:${PHYS_KIND_STYLE[k].color}">●</span> ${T(PHYS_KIND_STYLE[k].label)} ${n}`)
    .join(' · ');
  const legend = $('physLegend');
  legend.innerHTML = 'Physics: ' + (parts || T('tidak ada tulang dinamis'))
    + '<br>' + T('Lingkaran putih = Bullet, polos = spring gravitasi. Ketuk tombolnya lagi buat berhenti.');
  legend.style.display = 'block';
}
function startJumpTest() {
  const ch = characters[activeChar];
  if (!ch) return;
  stopMotion(false);
  const bones = [];
  ch.root.traverse(o => { if (o.isBone) bones.push({ o, p: o.position.clone(), q: o.quaternion.clone() }); });
  const markers = physMarkerBones(ch).map(m => {
    const el = document.createElement('div');
    el.className = 'physDot';
    el.style.background = PHYS_KIND_STYLE[m.kind].color;
    if (m.bullet) el.style.border = '2.5px solid #fff';
    stage.appendChild(el);
    return { ...m, el };
  });
  jumpTest = {
    ch, t: 0, landed: false, markers,
    snapshot: {
      bones,
      deltas: Object.fromEntries(joints.map(j => [j.key, [...j.delta]])),
      offset: { ...ch.offset }, liftY: ch.liftY, rotY: ch.root.rotation.y,
    },
  };
  renderPhysLegend();
  $('btnJumpTest').textContent = T('⏹ Berhenti tes lompat');
  $('btnJumpTest').classList.add('on');
  status(T('Tes lompat jalan. Titik berwarna = bagian yang punya physics.'), 2600);
}
function stopJumpTest(restore = true) {
  if (!jumpTest) return;
  const { ch, snapshot, markers } = jumpTest;
  jumpTest = null;
  for (const m of markers) m.el.remove();
  $('physLegend').style.display = 'none';
  $('btnJumpTest').textContent = T('🦘 Tes physics: Lompat');
  $('btnJumpTest').classList.remove('on');
  ch.testLiftY = 0;
  if (restore && characters.includes(ch)) {
    for (const b of snapshot.bones) { b.o.position.copy(b.p); b.o.quaternion.copy(b.q); }
    for (const e of jiggleEntries(ch)) e.lastQ.identity();
    ch.offset = { ...snapshot.offset };
    ch.liftY = snapshot.liftY;
    ch.root.rotation.y = snapshot.rotY;
    applyCharPos(ch);
    if (ch === characters[activeChar]) {
      for (const j of joints) if (snapshot.deltas[j.key]) j.delta = [...snapshot.deltas[j.key]];
      syncSliders();
    }
    resetJiggleTracking(ch);
    // Restart Bullet at the restored pose, same reason as applyPreset.
    if (ch.physHelper) { stopPhysics(ch); startPhysics(ch); }
  }
}
$('btnJumpTest').onclick = () => { jumpTest ? stopJumpTest(true) : startJumpTest(); };
// Pose offsets (degrees, added to the snapshot deltas) per jump phase.
// crouch: knees/thighs bend, arms swing back; air: legs trail, arms up.
const JUMP_POSES = {
  crouch: { thighL: [42, 0, 0], thighR: [42, 0, 0], kneeL: [58, 0, 0], kneeR: [58, 0, 0],
    ankleL: [-28, 0, 0], ankleR: [-28, 0, 0], center: [16, 0, 0], chest: [10, 0, 0],
    armL: [-38, 0, -6], armR: [-38, 0, -6], elbowL: [8, 0, 0], elbowR: [8, 0, 0] },
  air: { thighL: [14, 0, 0], thighR: [-10, 0, 0], kneeL: [34, 0, 0], kneeR: [22, 0, 0],
    ankleL: [26, 0, 0], ankleR: [26, 0, 0], center: [-6, 0, 0], chest: [-8, 0, 0],
    armL: [24, 0, 52], armR: [24, 0, 52], elbowL: [14, 0, 0], elbowR: [14, 0, 0] },
};
const smooth = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
function updateJumpTest(dt) {
  if (!jumpTest) return;
  const { ch, snapshot } = jumpTest;
  if (!characters.includes(ch) || ch !== characters[activeChar]) { stopJumpTest(true); return; }
  jumpTest.t += dt;
  const T = 1.9; // one full cycle: crouch, jump, land, pause
  const t = jumpTest.t % T;
  if (t < dt) jumpTest.landed = false;
  // Height curve (fraction of model height) + pose blend weights.
  let lift = 0, crouchW = 0, airW = 0;
  if (t < 0.38) {           // ancang jongkok
    crouchW = smooth(t / 0.38);
    lift = -0.055 * crouchW;
  } else if (t < 1.18) {    // melompat: parabola up and down
    const u = (t - 0.38) / 0.8;
    lift = -0.055 + (0.055 + 0.20) * 4 * u * (1 - u);
    crouchW = Math.max(0, 1 - u * 5);
    airW = smooth(Math.min(1, u * 3)) * (u > 0.8 ? Math.max(0, 1 - (u - 0.8) * 5) : 1);
    if (u >= 0.97 && !jumpTest.landed) {
      jumpTest.landed = true;
      jiggleImpulse(ch, 1.1, 0); // landing thump for spring parts
    }
  } else if (t < 1.5) {     // mendarat, serap dengan jongkok kecil
    const u = (t - 1.18) / 0.32;
    crouchW = Math.sin(u * Math.PI) * 0.75;
    lift = -0.04 * crouchW;
  } // else pause standing still, physics settles visibly
  ch.testLiftY = lift * ch.height;
  applyCharPos(ch);
  for (const j of joints) {
    const base = snapshot.deltas[j.key] || [0, 0, 0];
    const c = JUMP_POSES.crouch[j.key], a = JUMP_POSES.air[j.key];
    if (!c && !a) continue;
    setSemantic(j, [
      base[0] + (c ? c[0] * crouchW : 0) + (a ? a[0] * airW : 0),
      base[1] + (c ? c[1] * crouchW : 0) + (a ? a[1] * airW : 0),
      base[2] + (c ? c[2] * crouchW : 0) + (a ? a[2] * airW : 0),
    ]);
    j.delta = [...base]; // sliders keep showing the user's own pose
  }
}

// ---------- FPS indicator (toggle in Tampilan, default off) ----------
let fpsOn = false, fpsFrames = 0, fpsLastT = performance.now();
$('btnFps').onclick = () => {
  fpsOn = !fpsOn;
  $('fpsBox').style.display = fpsOn ? 'block' : 'none';
  $('btnFps').textContent = tf('Indikator FPS: {}', fpsOn ? 'ON' : 'OFF');
  $('btnFps').classList.toggle('on', fpsOn);
  fpsFrames = 0; fpsLastT = performance.now();
};

// ---------- resize + render loop ----------
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

const v3 = new THREE.Vector3();
let lastT = performance.now();
let dotsWereOn = null;
function frame() {
  requestAnimationFrame(frame);
  const now = performance.now();
  const rawMs = now - lastT;
  const dt = Math.min(0.05, rawMs / 1000);
  lastT = now;
  // Adaptive pixel ratio (see renderer setup). EMA + cooldown so it does
  // not oscillate; only steps while the tab is actually rendering.
  if (rawMs > 0 && rawMs < 1000) {
    frameEmaMs = frameEmaMs * 0.92 + rawMs * 0.08;
    // Time-based cooldown: a frame-count cooldown would take half a
    // minute to react exactly when frames are slowest.
    if (now - dprLastChange > 1500) {
      if (frameEmaMs > 26 && dprIdx < DPR_STEPS.length - 1) {
        dprIdx++; renderer.setPixelRatio(DPR_STEPS[dprIdx]); resize(); dprLastChange = now;
      } else if (frameEmaMs < 12.5 && dprIdx > 0 && now - dprLastChange > 6000) {
        dprIdx--; renderer.setPixelRatio(DPR_STEPS[dprIdx]); resize(); dprLastChange = now;
      }
    }
  }
  if (fpsOn) {
    fpsFrames++;
    if (now - fpsLastT >= 500) {
      $('fpsBox').textContent = Math.round(fpsFrames * 1000 / (now - fpsLastT)) + ' FPS · ' + frameEmaMs.toFixed(1) + ' ms · DPR ' + DPR_STEPS[dprIdx];
      fpsFrames = 0; fpsLastT = now;
    }
  }
  for (const ch of characters) removeJiggleOffsets(ch);
  updateJumpTest(dt);
  for (let i = 0; i < characters.length; i++) {
    const ch = characters[i];
    if (ch.physHelper && !(motion && motion.charIdx === i)) ch.physHelper.update(dt);
  }
  if (turntable) { cam.theta += dt * 0.5; applyCam(); }
  if (motion && motion.playing) {
    motion.helper.update(dt * motionSpeedVal);
    if (!scrubbing && motion.clip.duration > 0) {
      $('motionSeek').value = Math.round(motion.action.time / motion.clip.duration * 1000);
      $('motionTime').textContent = fmtTime(motion.action.time);
    }
  }
  const tSec = now / 1000;
  for (const ch of characters) updateJiggle(ch, dt, tSec);
  renderer.render(scene, camera);
  const w = stage.clientWidth, h = stage.clientHeight;
  const dotsOn = dotsVisibleNow(); // Pose mode only; clean in Geser/Kamera
  if (dotsOn || dotsWereOn) { // skip DOM writes entirely while hidden
    for (const j of joints) {
      if (!dotsOn) { j.dot.style.display = 'none'; continue; }
      j.obj.getWorldPosition(v3).project(camera);
      const behind = v3.z > 1;
      j.dot.style.display = behind ? 'none' : 'block';
      if (!behind) {
        j.dot.style.left = ((v3.x * 0.5 + 0.5) * w) + 'px';
        j.dot.style.top = ((-v3.y * 0.5 + 0.5) * h) + 'px';
      }
    }
  }
  dotsWereOn = dotsOn;
  if (jumpTest) {
    for (const m of jumpTest.markers) {
      m.bone.getWorldPosition(v3).project(camera);
      const behind = v3.z > 1;
      m.el.style.display = behind ? 'none' : 'block';
      if (!behind) {
        m.el.style.left = ((v3.x * 0.5 + 0.5) * w) + 'px';
        m.el.style.top = ((-v3.y * 0.5 + 0.5) * h) + 'px';
      }
    }
  }
}
for (const id of ['btnLangId', 'btnLangId2']) $(id).onclick = () => setLang('id');
for (const id of ['btnLangEn', 'btnLangEn2']) $(id).onclick = () => setLang('en');
applyLang();
loadDefaultModel('replace');
frame();
setTimeout(() => { $('hint').style.opacity = '0'; }, 6000);

// Small hook for automated checks (headless gesture / multi-model tests).
window.__mmdTest = {
  get characters() { return characters; },
  get activeChar() { return activeChar; },
  get cam() { return cam; },
  get mode() { return mode; },
  get sceneH() { return sceneH; },
  get joints() { return joints; },
  setMode, activateChar, applyPreset, pickCharAt, stage, applyCam, setLang,
  get lang() { return lang; },
  startJumpTest, stopJumpTest,
  get jumpTest() {
    if (!jumpTest) return null;
    const counts = {};
    for (const m of jumpTest.markers) counts[m.kind] = (counts[m.kind] || 0) + 1;
    return { t: jumpTest.t, liftY: jumpTest.ch.testLiftY || 0, markers: jumpTest.markers.length, counts,
      bulletMarkers: jumpTest.markers.filter(m => m.bullet).length };
  },
  get pixelRatio() { return DPR_STEPS[dprIdx]; },
  get frameEmaMs() { return frameEmaMs; },
  posedMinY: (i = activeChar) => characters[i] ? posedMinY(characters[i]) : null,
  footMinY: (i = activeChar) => characters[i] ? footMinY(characters[i]) : null,
  setUiHidden, dotsVisibleNow,
  get uiHidden() { return uiHidden; },
  get pointerCount() { return pointers.size; },
  get dotGestureActive() { return !!dotGesture; },
  get jiggleOn() { return jiggleOn; },
  get jiggleStrength() { return jiggleStrength; },
  get gravityAmount() { return gravityAmount; },
  setGravity(pct) {
    $('gravity').value = pct;
    $('gravity').dispatchEvent(new Event('input'));
  },
  setJointSemantic(key, sem) {
    const j = jointByKey(key);
    if (j) setSemantic(j, sem);
    return !!j;
  },
  physicsInfo(i = activeChar) {
    const ch = characters[i];
    if (!ch?.jiggle) return null;
    const down = new THREE.Vector3(0, -1, 0);
    return {
      kind: ch.kind, name: ch.name, gravityAmount, jiggleOn,
      bulletActive: bulletActiveFor(ch),
      entries: ch.jiggle.entries.map(e => {
        // Measure the actual current tail direction (works ON and OFF).
        ch.root.updateMatrixWorld(true);
        const P = e.bone.getWorldPosition(new THREE.Vector3());
        const T = e.bone.localToWorld(e.tailLocal.clone());
        const dir = T.sub(P).normalize();
        return {
          name: e.bone.name, kind: e.kind, bulletOwned: e.bulletOwned,
          deflectDeg: e.deflectDeg,
          tailDir: { x: dir.x, y: dir.y, z: dir.z },
          angleToGravityDeg: dir.angleTo(down) / D2R,
        };
      }),
    };
  },
  setJiggle(on, strengthPct) {
    if (on !== undefined && on !== jiggleOn) $('btnJiggle').click();
    if (strengthPct !== undefined) {
      $('jiggleStrength').value = strengthPct;
      $('jiggleStrength').dispatchEvent(new Event('input'));
    }
  },
  jiggleInfo(i = activeChar) {
    const ch = characters[i];
    if (!ch?.jiggle) return null;
    const j = ch.jiggle;
    return {
      kind: ch.kind, name: ch.name,
      breastBones: j.breast.map(e => e.bone.name),
      hairBones: j.hair.map(e => e.bone.name),
      clothBones: j.cloth.map(e => e.bone.name),
      fallback: j.fallback ? j.fallback.bone.name : null,
      pitchDeg: j.breast[0]?.deflectDeg || j.fallback?.deflectDeg || 0,
      rollDeg: 0, maxDeg: j.maxDeg,
    };
  },
  resetJiggleStats(i = activeChar) {
    const ch = characters[i];
    if (ch?.jiggle) ch.jiggle.maxDeg = 0;
  },
  addDefaultModel: () => loadDefaultModel('add'),
  get defaultModelSource() { return defaultModelSource; },
  breastInfo(i = activeChar) {
    const ch = characters[i];
    if (!ch) return null;
    const meshes = (ch.meshes || [])
      .filter(m => m.morphTargetDictionary?.Breasts_L !== undefined)
      .map(m => ({
        name: m.name,
        value: m.morphTargetInfluences[m.morphTargetDictionary.Breasts_L],
      }));
    return { kind: ch.kind, breastSize: ch.breastSize, meshes };
  },
  jointWorldPos(key) {
    const j = jointByKey(key);
    if (!j) return null;
    const v = j.obj.getWorldPosition(new THREE.Vector3());
    return { x: v.x, y: v.y, z: v.z };
  },
  addMannequin() {
    if (characters.length >= MAX_CHARS) {
      status(T('Sudah mentok 3 model. Hapus salah satu dulu kalau mau ganti.'));
      return false;
    }
    const { root, objs } = buildMannequin();
    const ch = registerChar(root, objs, 'Manekin ' + (characters.length + 1), null, [], 1.7, 'add');
    if (ch) applyPreset('santai');
    return !!ch;
  },
};

// Dev/test hook: ?sample=URL loads a model directly (used for automated checks)
const params = new URLSearchParams(location.search);
const sample = params.get('sample');
const devPreset = params.get('preset');
if (sample) {
  fetch(sample).then(r => r.blob()).then(b =>
    importFiles([new File([b], sample.split('/').pop())])
  ).then(() => { if (devPreset) applyPreset(devPreset); })
   .catch(e => status(tf('Sample gagal: {}', e.message)));
} else if (devPreset) {
  applyPreset(devPreset);
}
const devIk = params.get('ik');
if (devIk) {
  const waitIk = setInterval(() => {
    if (!joints.length) return;
    clearInterval(waitIk);
    const [key, coords] = devIk.split(':');
    const t = coords.split(',').map(Number);
    const ok = solveTwoBoneIK(IK_CHAINS[key], new THREE.Vector3(t[0] * sceneH / 1.7, t[1] * sceneH / 1.7, t[2] * sceneH / 1.7));
    status('IK ' + key + ': ' + ok);
  }, 400);
}
const devFinger = params.get('finger');
const devCam = params.get('cam');
const devSecond = params.get('second');
if (devFinger || devCam || devSecond || params.get('acc')) {
  const waitP4 = setInterval(async () => {
    if (!currentMesh) return;
    clearInterval(waitP4);
    try {
      if (devSecond) {
        importMode = 'add';
        const blob = await (await fetch(devSecond)).blob();
        await importFiles([new File([blob], devSecond.split('/').pop())]);
        activateChar(0);
      }
      const devAcc = params.get('acc');
      if (devAcc) {
        const blob = await (await fetch(devAcc)).blob();
        const entries = await collectEntries([new File([blob], devAcc.split('/').pop())]);
        await importAccessory(entries, 'R');
        $('accScale').value = 18;
        applyAccessorySliders();
      }
      if (devFinger) { fingerSide = 'both'; applyFingerPose(devFinger); }
      if (devCam) applyCamPreset(devCam);
    } catch (e) { status(tf('Dev p4 gagal: {}', e.message), 9000); }
  }, 400);
}
const devPose = params.get('pose');
const devMotion = params.get('motion');
const devMorph = params.get('morph');
if (devPose || devMotion || devMorph) {
  const waitModel = setInterval(async () => {
    if (!currentMesh) return;
    clearInterval(waitModel);
    try {
      if (devPose) await applyVpdBlob(await (await fetch(devPose)).blob(), devPose);
      if (devMorph) {
        const dict = morphDict();
        if (dict[devMorph] !== undefined) currentMesh.morphTargetInfluences[dict[devMorph]] = 1;
        status(tf('Morph: {} / total {}', devMorph, Object.keys(dict).length));
      }
      if (devMotion) {
        await applyVmdBlob(await (await fetch(devMotion)).blob(), devMotion);
        const seek = parseFloat(params.get('seek') || '0');
        if (seek > 0 && motion) {
          motion.action.time = seek;
          motion.helper.update(0);
          motion.playing = false;
        }
      }
    } catch (e) { status(tf('Dev hook gagal: {}', e.message), 9000); }
  }, 300);
}
