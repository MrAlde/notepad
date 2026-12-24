/* NOTE KENZO V17 — STOCK sums final SO188 balances */
const editor = document.getElementById("editor");
const fileInput = document.getElementById("fileInput");
const fileNameEl = document.getElementById("fileName");
const saveStatus = document.getElementById("saveStatus");
const wordCount = document.getElementById("wordCount");
const charCount = document.getElementById("charCount");
const lineCol = document.getElementById("lineCol");
const toast = document.getElementById("toast");

const findbar = document.getElementById("findbar");
const findInput = document.getElementById("findInput");
const findCount = document.getElementById("findCount");

const fontSelect = document.getElementById("fontSelect");
const fontSizeLabel = document.getElementById("fontSizeLabel");
const wrapToggle = document.getElementById("wrapToggle");

const tabsContainer = document.getElementById("tabsContainer");
const newTabBtn = document.getElementById("newTabBtn");
const copyAllBtn = document.getElementById("copyAllBtn");

const libraryBtn = document.getElementById("libraryBtn");
const libraryDrawer = document.getElementById("libraryDrawer");
const drawerBackdrop = document.getElementById("drawerBackdrop");
const closeLibraryBtn = document.getElementById("closeLibraryBtn");
const libraryList = document.getElementById("libraryList");
const librarySearch = document.getElementById("librarySearch");
const librarySubtitle = document.getElementById("librarySubtitle");
const libraryNewBtn = document.getElementById("libraryNewBtn");

const cloudBtn = document.getElementById("cloudBtn");
const cloudModal = document.getElementById("cloudModal");
const closeCloudModal = document.getElementById("closeCloudModal");
const cloudConfigWarning = document.getElementById("cloudConfigWarning");
const authForm = document.getElementById("authForm");
const loggedInPanel = document.getElementById("loggedInPanel");
const authEmail = document.getElementById("authEmail");
const authPassword = document.getElementById("authPassword");
const signUpBtn = document.getElementById("signUpBtn");
const signInBtn = document.getElementById("signInBtn");
const forgotPasswordBtn = document.getElementById("forgotPasswordBtn");
const resetPasswordPanel = document.getElementById("resetPasswordPanel");
const newPassword = document.getElementById("newPassword");
const confirmNewPassword = document.getElementById("confirmNewPassword");
const changePasswordBtn = document.getElementById("changePasswordBtn");
const changePasswordPanel = document.getElementById("changePasswordPanel");
const currentAccountPassword = document.getElementById("currentAccountPassword");
const newAccountPassword = document.getElementById("newAccountPassword");
const confirmAccountPassword = document.getElementById("confirmAccountPassword");
const changePasswordStatus = document.getElementById("changePasswordStatus");
const saveAccountPasswordBtn = document.getElementById("saveAccountPasswordBtn");
const cancelChangePasswordBtn = document.getElementById("cancelChangePasswordBtn");
const resetPasswordStatus = document.getElementById("resetPasswordStatus");
const updatePasswordBtn = document.getElementById("updatePasswordBtn");
const signOutBtn = document.getElementById("signOutBtn");
const syncNowBtn = document.getElementById("syncNowBtn");
const accountEmail = document.getElementById("accountEmail");
const authStatus = document.getElementById("authStatus");
const cloudModalInfo = document.getElementById("cloudModalInfo");

const importSheetsBtn = document.getElementById("importSheetsBtn");
const sheetImportModal = document.getElementById("sheetImportModal");
const closeSheetImportBtn = document.getElementById("closeSheetImportBtn");
const cancelSheetImportBtn = document.getElementById("cancelSheetImportBtn");
const pasteSheetClipboardBtn = document.getElementById("pasteSheetClipboardBtn");
const sheetImportInput = document.getElementById("sheetImportInput");
const sheetImportPreview = document.getElementById("sheetImportPreview");
const sheetImportStatus = document.getElementById("sheetImportStatus");
const applySheetImportBtn = document.getElementById("applySheetImportBtn");

let sheetImportPlan = null;
const bwNxsImportBtn = document.getElementById("bwNxsImportBtn");
const bwNxsImportModal = document.getElementById("bwNxsImportModal");
const closeBwNxsImportBtn = document.getElementById("closeBwNxsImportBtn");
const cancelBwNxsImportBtn = document.getElementById("cancelBwNxsImportBtn");
const pasteBwNxsClipboardBtn = document.getElementById("pasteBwNxsClipboardBtn");
const bwNxsImportInput = document.getElementById("bwNxsImportInput");
const bwNxsImportPreview = document.getElementById("bwNxsImportPreview");
const bwNxsImportStatus = document.getElementById("bwNxsImportStatus");
const applyBwNxsImportBtn = document.getElementById("applyBwNxsImportBtn");
let bwNxsImportPlan = null;
const hbNxsImportBtn = document.getElementById("hbNxsImportBtn");
const hbNxsImportModal = document.getElementById("hbNxsImportModal");
const closeHbNxsImportBtn = document.getElementById("closeHbNxsImportBtn");
const cancelHbNxsImportBtn = document.getElementById("cancelHbNxsImportBtn");
const pasteHbNxsClipboardBtn = document.getElementById("pasteHbNxsClipboardBtn");
const hbNxsImportInput = document.getElementById("hbNxsImportInput");
const hbNxsImportPreview = document.getElementById("hbNxsImportPreview");
const hbNxsImportStatus = document.getElementById("hbNxsImportStatus");
const applyHbNxsImportBtn = document.getElementById("applyHbNxsImportBtn");
let hbNxsImportPlan = null;

const STORAGE = {
  notes: "note_kenzo_v13_notes",
  active: "note_kenzo_v13_active",
  migratedV12: "note_kenzo_v13_migrated_v12",
  font: "project22_font",
  size: "project22_font_size",
  wrap: "project22_wrap"
};

let notes = [];
let activeNoteId = null;
let fontSize = 16;
let autosaveTimer = null;
let cloudSaveTimer = null;
let findMatches = [];
let findIndex = -1;

let supabaseClient = null;
let currentUser = null;
let cloudBusy = false;
let passwordRecoveryMode = false;

function uid() {
  if (crypto?.randomUUID) return crypto.randomUUID();
  return "note_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 9);
}

function displayName(filename) {
  return (filename || "Untitled.txt").replace(/\.txt$/i, "");
}

function normalizeFileName(name) {
  let clean = (name || "Untitled").trim();
  if (!clean) clean = "Untitled";
  if (!clean.toLowerCase().endsWith(".txt")) clean += ".txt";
  return clean;
}

function untitledName() {
  const names = new Set(notes.map(n => displayName(n.filename).toLowerCase()));
  if (!names.has("untitled")) return "Untitled.txt";
  let i = 2;
  while (names.has(`untitled ${i}`)) i++;
  return `Untitled ${i}.txt`;
}

function nowIso() {
  return new Date().toISOString();
}

function getActiveNote() {
  return notes.find(n => n.id === activeNoteId) || null;
}

function getOpenNotes() {
  return notes.filter(n => n.open);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 1800);
}

function saveActiveEditorState() {
  const note = getActiveNote();
  if (!note) return;
  note.content = editor.value;
  note.updatedAt = nowIso();
}

function persistLocal() {
  localStorage.setItem(STORAGE.notes, JSON.stringify(notes));
  if (activeNoteId) localStorage.setItem(STORAGE.active, activeNoteId);
  else localStorage.removeItem(STORAGE.active);
}

function scheduleAutosave() {
  clearTimeout(autosaveTimer);
  autosaveTimer = setTimeout(() => {
    saveActiveEditorState();
    persistLocal();
    renderLibrary();
  }, 250);

  if (currentUser) {
    clearTimeout(cloudSaveTimer);
    cloudSaveTimer = setTimeout(() => syncActiveNoteToCloud(), 850);
  }
}

function newDocument() {
  saveActiveEditorState();

  const note = {
    id: uid(),
    cloudId: null,
    filename: untitledName(),
    content: "",
    savedSnapshot: "",
    open: true,
    createdAt: nowIso(),
    updatedAt: nowIso()
  };

  notes.push(note);
  activeNoteId = note.id;
  editor.value = "";
  persistLocal();
  renderTabs();
  renderLibrary();
  loadActiveNote();

  if (currentUser) syncNoteToCloud(note);
  showToast("Catatan baru dibuat");
}

function syncEditorTypography() {
  const content = editor.value || "";
  const isSo188 = /^\s*SO188(?:\s|$)/i.test(content);
  const isBwNxs = /^\s*BW\s+NXS(?:\s|$)/i.test(content);
  editor.classList.toggle("so188-aligned", isSo188);
  editor.classList.toggle("bw-nxs-aligned", isBwNxs);
}

function loadActiveNote() {
  let note = getActiveNote();

  if (!note) {
    const open = getOpenNotes();
    if (open.length) {
      activeNoteId = open[0].id;
      note = open[0];
    } else if (notes.length) {
      notes[0].open = true;
      activeNoteId = notes[0].id;
      note = notes[0];
    } else {
      // An empty library is a valid state. Never create a note automatically.
      activeNoteId = null;
      editor.value = "";
      editor.disabled = true;
      syncEditorTypography();
      fileNameEl.textContent = "Belum ada catatan";
      document.title = "NOTE KENZO";
      updateStats();
      saveStatus.innerHTML = '<span class="status-dot"></span> Belum ada catatan';
      persistLocal();
      if (findbar.classList.contains("show")) refreshFind();
      return;
    }
  }

  note.open = true;
  editor.disabled = false;
  editor.value = note.content || "";
  syncEditorTypography();
  fileNameEl.textContent = displayName(note.filename);
  document.title = "NOTE KENZO";
  updateStats();
  updateSaveStatus();
  persistLocal();
  if (findbar.classList.contains("show")) refreshFind();
  editor.focus();
}

function renderTabs() {
  tabsContainer.innerHTML = "";

  const openNotes = getOpenNotes();

  openNotes.forEach(note => {
    const el = document.createElement("div");
    el.className = "note-tab";
    if (note.id === activeNoteId) el.classList.add("active");
    if (note.content !== note.savedSnapshot) el.classList.add("dirty");

    const title = document.createElement("span");
    title.className = "tab-title";
    title.textContent = displayName(note.filename);
    title.title = "Double-click untuk ubah nama";

    title.addEventListener("dblclick", e => {
      e.stopPropagation();
      if (activeNoteId !== note.id) switchNote(note.id);
      beginRename(note, el, title);
    });

    const close = document.createElement("button");
    close.className = "tab-close";
    close.type = "button";
    close.textContent = "×";
    close.title = "Tutup tab (catatan tetap ada di Catatan Saya)";
    close.addEventListener("click", e => {
      e.stopPropagation();
      closeTab(note.id);
    });

    el.addEventListener("click", () => switchNote(note.id));
    el.append(title, close);
    tabsContainer.appendChild(el);
  });

  const activeEl = tabsContainer.querySelector(".note-tab.active");
  activeEl?.scrollIntoView({ block: "nearest", inline: "nearest" });
}

function switchNote(id) {
  if (id === activeNoteId) return;
  saveActiveEditorState();
  activeNoteId = id;
  const note = getActiveNote();
  if (note) note.open = true;
  loadActiveNote();
  persistLocal();
  renderTabs();
  renderLibrary();
}

function closeTab(id) {
  saveActiveEditorState();

  const note = notes.find(n => n.id === id);
  if (!note) return;
  note.open = false;
  note.updatedAt = nowIso();

  if (activeNoteId === id) {
    const open = getOpenNotes();
    activeNoteId = open.length ? open[0].id : null;
  }

  persistLocal();
  renderTabs();
  renderLibrary();

  // Closing the last open tab leaves the editor empty; it does not create a note.
  loadActiveNote();

  if (currentUser) syncNoteToCloud(note);
}

function beginRename(note, tabEl, titleEl) {
  tabEl.classList.add("renaming");

  const input = document.createElement("input");
  input.className = "tab-rename-input";
  input.value = displayName(note.filename);
  titleEl.replaceWith(input);

  requestAnimationFrame(() => {
    input.focus();
    input.select();
  });

  let done = false;
  const finish = save => {
    if (done) return;
    done = true;

    if (save) {
      const value = input.value.trim();
      if (value) {
        note.filename = normalizeFileName(value);
        note.updatedAt = nowIso();
        persistLocal();
        renderLibrary();
        fileNameEl.textContent = displayName(note.filename);
        if (currentUser) syncNoteToCloud(note);
      }
    }

    renderTabs();
  };

  input.addEventListener("keydown", e => {
    if (e.key === "Enter") {
      e.preventDefault();
      finish(true);
    } else if (e.key === "Escape") {
      e.preventDefault();
      finish(false);
    }
  });
  input.addEventListener("blur", () => finish(true));
  input.addEventListener("click", e => e.stopPropagation());
}

function renderLibrary() {
  const q = librarySearch.value.trim().toLowerCase();

  const filtered = [...notes]
    .sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""))
    .filter(n => !q || displayName(n.filename).toLowerCase().includes(q) || (n.content || "").toLowerCase().includes(q));

  libraryList.innerHTML = "";

  if (!filtered.length) {
    libraryList.innerHTML = '<div class="library-empty">Belum ada catatan.<br>Buat catatan baru untuk mulai.</div>';
    return;
  }

  filtered.forEach(note => {
    const row = document.createElement("div");
    row.className = "library-item";
    if (note.id === activeNoteId) row.classList.add("active");

    const icon = document.createElement("div");
    icon.className = "library-note-icon";
    icon.textContent = "N";

    const main = document.createElement("div");
    main.className = "library-item-main";

    const title = document.createElement("div");
    title.className = "library-item-title";
    title.textContent = displayName(note.filename);

    const meta = document.createElement("div");
    meta.className = "library-item-meta";
    const d = new Date(note.updatedAt || Date.now());
    meta.textContent = `${note.content?.length || 0} karakter • ${d.toLocaleString("id-ID")}`;

    main.append(title, meta);

    const del = document.createElement("button");
    del.className = "library-delete";
    del.type = "button";
    del.title = "Hapus permanen";
    del.textContent = "×";
    del.addEventListener("click", async e => {
      e.stopPropagation();
      await deleteNote(note.id);
    });

    row.addEventListener("click", () => {
      saveActiveEditorState();
      note.open = true;
      activeNoteId = note.id;
      persistLocal();
      renderTabs();
      renderLibrary();
      loadActiveNote();
      closeLibrary();
    });

    row.append(icon, main, del);
    libraryList.appendChild(row);
  });
}

async function deleteNote(id) {
  const note = notes.find(n => n.id === id);
  if (!note) return;

  const ok = confirm(`Hapus "${displayName(note.filename)}" secara permanen?`);
  if (!ok) return;

  if (currentUser && note.cloudId && supabaseClient) {
    const { error } = await supabaseClient
      .from("notes")
      .delete()
      .eq("id", note.cloudId);
    if (error) {
      showToast("Cloud gagal menghapus catatan");
      return;
    }
  }

  notes = notes.filter(n => n.id !== id);

  if (activeNoteId === id) {
    const open = getOpenNotes();
    activeNoteId = open[0]?.id || notes[0]?.id || null;
    if (activeNoteId) {
      const next = getActiveNote();
      next.open = true;
    }
  }

  persistLocal();
  renderTabs();
  renderLibrary();

  // Deleting the last note leaves an empty library until the user creates one.
  loadActiveNote();

  showToast("Catatan dihapus");
}

function openLibrary() {
  // Always open the notes library with a clean search field.
  librarySearch.value = "";
  renderLibrary();
  libraryDrawer.classList.add("show");
  drawerBackdrop.classList.add("show");
  libraryDrawer.setAttribute("aria-hidden", "false");
}

function closeLibrary() {
  libraryDrawer.classList.remove("show");
  drawerBackdrop.classList.remove("show");
  libraryDrawer.setAttribute("aria-hidden", "true");
}

async function copyActiveTabContent() {
  const text = editor.value;
  if (!text) {
    showToast("Tidak ada isi untuk disalin");
    return;
  }

  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
    } else {
      const s = editor.selectionStart;
      const e = editor.selectionEnd;
      editor.focus();
      editor.select();
      document.execCommand("copy");
      editor.setSelectionRange(s, e);
    }

    copyAllBtn.classList.add("copied");
    copyAllBtn.querySelector(".copy-label").textContent = "Tersalin";
    showToast("Semua isi berhasil disalin");
    setTimeout(() => {
      copyAllBtn.classList.remove("copied");
      copyAllBtn.querySelector(".copy-label").textContent = "Salin";
    }, 1300);
  } catch {
    showToast("Gagal menyalin");
  }
}

function updateStats() {
  const text = editor.value;
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  wordCount.textContent = `${words} ${words === 1 ? "word" : "words"}`;
  charCount.textContent = `${text.length} ${text.length === 1 ? "character" : "characters"}`;

  const pos = editor.selectionStart;
  const before = text.slice(0, pos);
  const lines = before.split("\n");
  lineCol.textContent = `Ln ${lines.length}, Col ${lines[lines.length - 1].length + 1}`;
}

function updateSaveStatus() {
  const note = getActiveNote();
  if (!note) return;

  const dirty = editor.value !== note.savedSnapshot;
  const cloudText = currentUser ? " • Cloud" : "";
  saveStatus.innerHTML = `<span class="status-dot ${dirty ? "unsaved" : ""}"></span> ${dirty ? "Autosave" : "Tersimpan"}${cloudText}`;
}

function openFile() {
  fileInput.value = "";
  fileInput.click();
}

fileInput.addEventListener("change", async () => {
  const file = fileInput.files?.[0];
  if (!file) return;

  try {
    const text = await file.text();
    const note = {
      id: uid(),
      cloudId: null,
      filename: normalizeFileName(file.name),
      content: text,
      savedSnapshot: text,
      open: true,
      createdAt: nowIso(),
      updatedAt: nowIso()
    };
    saveActiveEditorState();
    notes.push(note);
    activeNoteId = note.id;
    persistLocal();
    renderTabs();
    renderLibrary();
    loadActiveNote();
    if (currentUser) syncNoteToCloud(note);
    showToast(`Membuka ${displayName(file.name)}`);
  } catch {
    showToast("File gagal dibuka");
  }
});

function downloadText(filename) {
  const note = getActiveNote();
  if (!note) return;

  const finalName = normalizeFileName(filename);
  const blob = new Blob([editor.value], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = finalName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);

  note.filename = finalName;
  note.content = editor.value;
  note.savedSnapshot = editor.value;
  note.updatedAt = nowIso();

  persistLocal();
  renderTabs();
  renderLibrary();
  fileNameEl.textContent = displayName(note.filename);
  updateSaveStatus();
  if (currentUser) syncNoteToCloud(note);
  showToast(`${displayName(finalName)} disimpan`);
}

function saveFile() {
  const note = getActiveNote();
  if (!note) return;
  downloadText(note.filename);
}

function saveAs() {
  const note = getActiveNote();
  if (!note) return;
  const name = prompt("Nama file:", displayName(note.filename));
  if (name === null) return;
  downloadText(name);
}

function openFind() {
  findbar.classList.add("show");
  findInput.focus();
  findInput.select();
  refreshFind();
}

function closeFind() {
  findbar.classList.remove("show");
  findMatches = [];
  findIndex = -1;
  editor.focus();
}

function refreshFind() {
  const q = findInput.value;
  findMatches = [];
  findIndex = -1;

  if (!q) {
    findCount.textContent = "0 hasil";
    return;
  }

  const text = editor.value.toLowerCase();
  const needle = q.toLowerCase();
  let start = 0;

  while (true) {
    const idx = text.indexOf(needle, start);
    if (idx === -1) break;
    findMatches.push(idx);
    start = idx + Math.max(needle.length, 1);
  }

  findCount.textContent = `${findMatches.length} hasil`;
  if (findMatches.length) {
    findIndex = 0;
    selectCurrentFind();
  }
}

function selectCurrentFind() {
  if (!findMatches.length) return;
  const start = findMatches[findIndex];
  editor.focus();
  editor.setSelectionRange(start, start + findInput.value.length);
  findCount.textContent = `${findIndex + 1}/${findMatches.length}`;
}

function moveFind(dir) {
  if (!findMatches.length) {
    refreshFind();
    return;
  }
  findIndex = (findIndex + dir + findMatches.length) % findMatches.length;
  selectCurrentFind();
}

function setFont(type) {
  const map = {
    system: '"Segoe UI", Arial, sans-serif',
    consolas: 'Consolas, "Courier New", monospace',
    mono: '"Courier New", monospace',
    serif: 'Georgia, "Times New Roman", serif'
  };
  document.documentElement.style.setProperty("--editor-font", map[type] || map.system);
  fontSelect.value = type;
  localStorage.setItem(STORAGE.font, type);
}

function setFontSize(size) {
  fontSize = Math.min(32, Math.max(10, size));
  document.documentElement.style.setProperty("--editor-size", `${fontSize}px`);
  fontSizeLabel.textContent = `${fontSize}px`;
  localStorage.setItem(STORAGE.size, String(fontSize));
}

function setWrap(enabled) {
  editor.wrap = enabled ? "soft" : "off";
  editor.style.whiteSpace = enabled ? "pre-wrap" : "pre";
  editor.style.overflowX = enabled ? "hidden" : "auto";
  wrapToggle.checked = enabled;
  localStorage.setItem(STORAGE.wrap, String(enabled));
}

function toggleFocus() {
  document.body.classList.toggle("focus");
  editor.focus();
}

function execEdit(command) {
  editor.focus();
  document.execCommand(command);
  saveActiveEditorState();
  updateStats();
  updateSaveStatus();
  scheduleAutosave();
  renderTabs();
}

function closeMenus() {
  document.querySelectorAll(".menu.open").forEach(menu => menu.classList.remove("open"));
}

/* ===== SUPABASE ===== */
function initSupabase() {
  const cfg = window.NOTE_KENZO_CONFIG || {};
  const configured = Boolean(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY);

  cloudConfigWarning.hidden = configured;
  if (!configured) {
    cloudModalInfo.textContent = "Supabase belum dikonfigurasi. Aplikasi tetap bisa dipakai secara lokal.";
    librarySubtitle.textContent = "Tersimpan di browser";
    return;
  }

  if (!window.supabase?.createClient) {
    cloudModalInfo.textContent = "Library Supabase gagal dimuat.";
    return;
  }

  supabaseClient = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);

  supabaseClient.auth.getSession().then(({ data }) => {
    handleSession(data.session);
  });

  supabaseClient.auth.onAuthStateChange((event, session) => {
    if (event === "PASSWORD_RECOVERY") {
      showPasswordRecovery(session);
      return;
    }

    handleSession(session);
  });
}

async function handleSession(session) {
  currentUser = session?.user || null;

  if (passwordRecoveryMode) {
    if (session?.user) currentUser = session.user;
    return;
  }

  resetPasswordPanel.hidden = true;
  if (!currentUser) changePasswordPanel.hidden = true;
  authForm.hidden = Boolean(currentUser);
  loggedInPanel.hidden = !currentUser;

  if (currentUser) {
    accountEmail.textContent = currentUser.email || "-";
    cloudBtn.classList.add("connected");
    librarySubtitle.textContent = "Cloud Sync aktif";
    cloudModalInfo.textContent = "Catatan tersinkron dengan akun ini.";
    updateSaveStatus();
    await syncAll();
  } else {
    cloudBtn.classList.remove("connected", "syncing");
    librarySubtitle.textContent = "Tersimpan di browser";
    cloudModalInfo.textContent = "Login agar catatan bisa dibuka dari PC lain.";
    updateSaveStatus();
  }
}

function noteToCloudRow(note) {
  return {
    user_id: currentUser.id,
    client_id: note.id,
    title: note.filename,
    content: note.content || "",
    is_open: Boolean(note.open),
    updated_at: note.updatedAt || nowIso()
  };
}

async function syncNoteToCloud(note) {
  if (!supabaseClient || !currentUser || !note) return;

  try {
    cloudBtn.classList.add("syncing");
    const row = noteToCloudRow(note);

    const { data, error } = await supabaseClient
      .from("notes")
      .upsert(row, { onConflict: "user_id,client_id" })
      .select("id,client_id")
      .single();

    if (error) throw error;

    note.cloudId = data?.id || note.cloudId;
    persistLocal();
  } catch (err) {
    console.error(err);
    showToast("Cloud sync gagal");
  } finally {
    cloudBtn.classList.remove("syncing");
  }
}

async function syncActiveNoteToCloud() {
  saveActiveEditorState();
  const note = getActiveNote();
  if (!note) return;
  persistLocal();
  await syncNoteToCloud(note);
}

async function syncAll() {
  if (!supabaseClient || !currentUser || cloudBusy) return;

  cloudBusy = true;
  cloudBtn.classList.add("syncing");

  try {
    saveActiveEditorState();
    persistLocal();

    // 1) Upload local notes.
    if (notes.length) {
      const rows = notes.map(noteToCloudRow);
      const { error: upsertError } = await supabaseClient
        .from("notes")
        .upsert(rows, { onConflict: "user_id,client_id" });

      if (upsertError) throw upsertError;
    }

    // 2) Fetch complete cloud library.
    const { data, error } = await supabaseClient
      .from("notes")
      .select("id,client_id,title,content,is_open,created_at,updated_at")
      .order("updated_at", { ascending: false });

    if (error) throw error;

    const localMap = new Map(notes.map(n => [n.id, n]));

    for (const row of data || []) {
      const local = localMap.get(row.client_id);

      if (!local) {
        notes.push({
          id: row.client_id,
          cloudId: row.id,
          filename: normalizeFileName(row.title || "Untitled"),
          content: row.content || "",
          savedSnapshot: row.content || "",
          open: Boolean(row.is_open),
          createdAt: row.created_at || nowIso(),
          updatedAt: row.updated_at || nowIso()
        });
      } else {
        local.cloudId = row.id;

        // Most recently updated copy wins.
        const cloudTime = Date.parse(row.updated_at || 0);
        const localTime = Date.parse(local.updatedAt || 0);

        if (cloudTime > localTime) {
          local.filename = normalizeFileName(row.title || local.filename);
          local.content = row.content || "";
          local.savedSnapshot = row.content || "";
          local.open = Boolean(row.is_open);
          local.updatedAt = row.updated_at || local.updatedAt;
        }
      }
    }

    if (!activeNoteId || !notes.some(n => n.id === activeNoteId)) {
      const open = getOpenNotes();
      activeNoteId = open[0]?.id || notes[0]?.id || null;
    }

    persistLocal();
    renderTabs();
    renderLibrary();
    // Also refresh the empty state when the cloud account has no notes.
    loadActiveNote();

    showToast("Cloud sinkron");
  } catch (err) {
    console.error(err);
    showToast("Cloud sync gagal. Cek setup Supabase.");
  } finally {
    cloudBusy = false;
    cloudBtn.classList.remove("syncing");
  }
}


function setAuthStatus(message = "", type = "info") {
  if (!authStatus) return;
  authStatus.textContent = message;
  authStatus.className = `auth-status ${message ? type : ""}`;
}

function setAuthBusy(busy, mode = "") {
  signUpBtn.disabled = busy;
  signInBtn.disabled = busy;

  if (!busy) {
    signUpBtn.textContent = "Daftar";
    signInBtn.textContent = "Masuk";
    return;
  }

  if (mode === "signup") signUpBtn.textContent = "Memproses…";
  if (mode === "signin") signInBtn.textContent = "Memproses…";
}

function setResetPasswordStatus(message = "", type = "info") {
  if (!resetPasswordStatus) return;
  resetPasswordStatus.textContent = message;
  resetPasswordStatus.className = `auth-status ${message ? type : ""}`;
}


function setChangePasswordStatus(message = "", type = "info") {
  if (!changePasswordStatus) return;
  changePasswordStatus.textContent = message;
  changePasswordStatus.className = `auth-status ${message ? type : ""}`;
}

function openChangePassword() {
  if (!currentUser) return;
  currentAccountPassword.value = "";
  newAccountPassword.value = "";
  confirmAccountPassword.value = "";
  setChangePasswordStatus("");
  loggedInPanel.hidden = true;
  changePasswordPanel.hidden = false;
  setTimeout(() => currentAccountPassword.focus(), 60);
}

function closeChangePassword() {
  currentAccountPassword.value = "";
  newAccountPassword.value = "";
  confirmAccountPassword.value = "";
  setChangePasswordStatus("");
  changePasswordPanel.hidden = true;
  loggedInPanel.hidden = !currentUser;
}

async function saveAccountPassword() {
  setChangePasswordStatus("");

  if (!supabaseClient || !currentUser) {
    setChangePasswordStatus("Sesi login tidak ditemukan. Silakan login kembali.", "error");
    return;
  }

  const currentPassword = currentAccountPassword.value;
  const password = newAccountPassword.value;
  const confirmPassword = confirmAccountPassword.value;

  if (!currentPassword) {
    setChangePasswordStatus("Masukkan password lama terlebih dahulu.", "error");
    currentAccountPassword.focus();
    return;
  }
  if (password.length < 6) {
    setChangePasswordStatus("Password baru minimal 6 karakter.", "error");
    newAccountPassword.focus();
    return;
  }
  if (password !== confirmPassword) {
    setChangePasswordStatus("Konfirmasi password baru belum sama.", "error");
    confirmAccountPassword.focus();
    return;
  }
  if (password === currentPassword) {
    setChangePasswordStatus("Password baru harus berbeda dari password lama.", "error");
    newAccountPassword.focus();
    return;
  }

  saveAccountPasswordBtn.disabled = true;
  saveAccountPasswordBtn.textContent = "Menyimpan…";
  setChangePasswordStatus("Memverifikasi password lama dan menyimpan password baru…", "info");

  try {
    const { error } = await supabaseClient.auth.updateUser({
      password,
      current_password: currentPassword
    });

    if (error) {
      setChangePasswordStatus(error.message || "Password gagal diubah. Periksa password lama lalu coba lagi.", "error");
      return;
    }

    currentAccountPassword.value = "";
    newAccountPassword.value = "";
    confirmAccountPassword.value = "";
    setChangePasswordStatus("Password berhasil diubah. Gunakan password baru saat login berikutnya.", "success");
    showToast("Password akun berhasil diubah");
  } catch (err) {
    console.error(err);
    setChangePasswordStatus("Terjadi kesalahan saat mengubah password. Coba lagi.", "error");
  } finally {
    saveAccountPasswordBtn.disabled = false;
    saveAccountPasswordBtn.textContent = "Simpan Password Baru";
  }
}


async function sendPasswordReset() {
  setAuthStatus("");

  if (!supabaseClient) {
    setAuthStatus("Supabase belum siap. Refresh halaman lalu coba lagi.", "error");
    return;
  }

  const email = authEmail.value.trim();

  if (!email) {
    setAuthStatus("Masukkan email akun terlebih dahulu.", "error");
    authEmail.focus();
    return;
  }

  forgotPasswordBtn.disabled = true;
  forgotPasswordBtn.textContent = "Mengirim…";
  setAuthStatus("Mengirim link reset password…", "info");

  try {
    const redirectTo = "https://mralde.github.io/notepad/";
    const { error } = await supabaseClient.auth.resetPasswordForEmail(email, { redirectTo });

    if (error) {
      setAuthStatus(error.message, "error");
      return;
    }

    setAuthStatus("Link reset sudah dikirim. Cek email lalu buka link tersebut.", "success");
  } catch (err) {
    console.error(err);
    setAuthStatus("Gagal mengirim email reset. Coba lagi.", "error");
  } finally {
    forgotPasswordBtn.disabled = false;
    forgotPasswordBtn.textContent = "Lupa Password?";
  }
}

function showPasswordRecovery(session) {
  passwordRecoveryMode = true;
  currentUser = session?.user || currentUser;

  authForm.hidden = true;
  loggedInPanel.hidden = true;
  changePasswordPanel.hidden = true;
  resetPasswordPanel.hidden = false;

  cloudModalInfo.textContent = "Masukkan password baru untuk akun NOTE KENZO.";
  setResetPasswordStatus("");
  cloudModal.classList.add("show");
  cloudModal.setAttribute("aria-hidden", "false");

  setTimeout(() => newPassword.focus(), 80);
}

async function updateRecoveredPassword() {
  setResetPasswordStatus("");

  if (!supabaseClient) {
    setResetPasswordStatus("Supabase belum siap.", "error");
    return;
  }

  const password = newPassword.value;
  const confirmPassword = confirmNewPassword.value;

  if (password.length < 6) {
    setResetPasswordStatus("Password baru minimal 6 karakter.", "error");
    return;
  }

  if (password !== confirmPassword) {
    setResetPasswordStatus("Kedua password belum sama.", "error");
    return;
  }

  updatePasswordBtn.disabled = true;
  updatePasswordBtn.textContent = "Menyimpan…";
  setResetPasswordStatus("Mengubah password…", "info");

  try {
    const { error } = await supabaseClient.auth.updateUser({ password });

    if (error) {
      setResetPasswordStatus(error.message, "error");
      return;
    }

    passwordRecoveryMode = false;
    newPassword.value = "";
    confirmNewPassword.value = "";
    resetPasswordPanel.hidden = true;

    const { data } = await supabaseClient.auth.getSession();
    await handleSession(data.session);
    setAuthStatus("Password berhasil diubah.", "success");
    showToast("Password berhasil diubah");
  } catch (err) {
    console.error(err);
    setResetPasswordStatus("Gagal mengubah password. Buka ulang link reset dari email.", "error");
  } finally {
    updatePasswordBtn.disabled = false;
    updatePasswordBtn.textContent = "Simpan Password Baru";
  }
}

async function signIn() {
  setAuthStatus("");

  if (!supabaseClient) {
    setAuthStatus("Supabase belum siap. Cek config.js lalu refresh halaman.", "error");
    return;
  }

  const email = authEmail.value.trim();
  const password = authPassword.value;

  if (!email || !password) {
    setAuthStatus("Isi email dan password terlebih dahulu.", "error");
    return;
  }

  setAuthBusy(true, "signin");
  setAuthStatus("Sedang masuk…", "info");

  try {
    const { error } = await supabaseClient.auth.signInWithPassword({ email, password });

    if (error) {
      setAuthStatus(error.message, "error");
      return;
    }

    setAuthStatus("Berhasil masuk.", "success");
  } catch (err) {
    console.error(err);
    setAuthStatus("Gagal terhubung ke Supabase. Periksa koneksi internet.", "error");
  } finally {
    setAuthBusy(false);
  }
}

async function signUp() {
  setAuthStatus("");

  if (!supabaseClient) {
    setAuthStatus("Supabase belum siap. Cek config.js lalu refresh halaman.", "error");
    return;
  }

  const email = authEmail.value.trim();
  const password = authPassword.value;

  if (!email) {
    setAuthStatus("Masukkan alamat email.", "error");
    return;
  }

  if (password.length < 6) {
    setAuthStatus("Password minimal 6 karakter.", "error");
    return;
  }

  setAuthBusy(true, "signup");
  setAuthStatus("Sedang membuat akun…", "info");

  try {
    const { data, error } = await supabaseClient.auth.signUp({ email, password });

    if (error) {
      setAuthStatus(error.message, "error");
      return;
    }

    if (data?.session) {
      setAuthStatus("Akun berhasil dibuat dan sudah masuk.", "success");
    } else {
      setAuthStatus("Akun berhasil dibuat. Cek email untuk verifikasi, lalu klik Masuk.", "success");
    }
  } catch (err) {
    console.error(err);
    setAuthStatus("Gagal terhubung ke Supabase. Periksa koneksi internet.", "error");
  } finally {
    setAuthBusy(false);
  }
}

async function signOut() {
  if (!supabaseClient) return;
  await supabaseClient.auth.signOut();
  closeCloud();
}

function openCloud() {
  if (!passwordRecoveryMode) setAuthStatus("");
  cloudModal.classList.add("show");
  cloudModal.setAttribute("aria-hidden", "false");
}

function closeCloud() {
  cloudModal.classList.remove("show");
  cloudModal.setAttribute("aria-hidden", "true");
}

/* ===== GOOGLE SHEETS IMPORT ===== */
function normalizeSheetLabel(value) {
  return String(value || "")
    .replace(/^\uFEFF/, "")
    .replace(/\u00a0/g, " ")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
}

function cleanSheetCell(value) {
  return String(value ?? "")
    .replace(/&#x20;/gi, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/<[^>]*>/g, "")
    .replace(/\*\*/g, "")
    .trim();
}

function parseSheetAmountInfo(value) {
  const raw = cleanSheetCell(value);
  if (!raw) return { kind: "blank", value: null, raw: "" };
  if (/^[-—–−]+$/.test(raw)) return { kind: "dash", value: 0, raw: "-" };

  const negative = /^\s*-/.test(raw) || /^\(.*\)$/.test(raw);
  const digits = raw.replace(/[^\d]/g, "");
  if (!digits) return { kind: "invalid", value: null, raw };
  const amount = Number(digits);
  if (!Number.isSafeInteger(amount)) return { kind: "invalid", value: null, raw };
  return { kind: "number", value: negative ? -amount : amount, raw };
}

function isUsableSheetAmount(info) {
  return !!info && (info.kind === "number" || info.kind === "dash");
}

function getBonusSheetField(label) {
  const normalized = normalizeSheetLabel(label);
  if (normalized.startsWith("BNEW100")) return "bonusNew100";
  if (normalized.startsWith("BDP20")) return "bonusDp20";
  if (normalized.startsWith("BRUNGKAT")) return "bonusRungkat";
  if (normalized.startsWith("BMINGGUANTO")) return "bonusMingguanTo";
  if (normalized.startsWith("BMINGGUANCB")) return "bonusMingguanCb";
  if (normalized.startsWith("BMINGGUANREFF")) return "bonusMingguanReff";
  if (normalized.startsWith("TARIKREFF")) return "bonusTarikReff";
  return null;
}

function formatSheetAmount(value) {
  return Number(value).toLocaleString("en-US");
}

function formatSheetValue(info, includePlus = false) {
  if (!info || info.kind === "blank" || info.kind === "invalid") return "—";
  if (info.kind === "dash") return "-";
  if (includePlus) {
    return (info.value < 0 ? "- " : "+ ") + formatSheetAmount(Math.abs(info.value));
  }
  return formatSheetAmount(info.value);
}

function parseSheetDate(value) {
  const raw = cleanSheetCell(value);
  const match = raw.match(/\b(\d{1,2})[-/ ]([A-Za-z]{3,9})[-/ ](\d{2,4})\b/);
  if (!match) return null;

  const monthNames = {
    JAN: "JANUARI", JANUARY: "JANUARI",
    FEB: "FEBRUARI", FEBRUARY: "FEBRUARI",
    MAR: "MARET", MARCH: "MARET",
    APR: "APRIL", APRIL: "APRIL",
    MAY: "MEI",
    JUN: "JUNI", JUNE: "JUNI",
    JUL: "JULI", JULY: "JULI",
    AUG: "AGUSTUS", AUGUST: "AGUSTUS",
    SEP: "SEPTEMBER", SEPT: "SEPTEMBER", SEPTEMBER: "SEPTEMBER",
    OCT: "OKTOBER", OCTOBER: "OKTOBER",
    NOV: "NOVEMBER", NOVEMBER: "NOVEMBER",
    DEC: "DESEMBER", DECEMBER: "DESEMBER"
  };

  const month = monthNames[match[2].toUpperCase()];
  return month ? Number(match[1]) + " " + month : null;
}

function parseSheetImport(raw) {
  const aliases = new Map([
    ["BR", "br"],
    ["PT", "pt"],
    ["HP", "hp"],
    ["OR", "or"],
    ["SMC5NSTANDI", "qrisAndi"],
    ["MINERAPAY", "qrisMinera"],
    ["OASIS", "oasis"],
    ["OASISWD", "oasisWd"],
    ["QRIS", "totalQris"],
    ["TQRIS", "totalQris"],
    ["STOCK", "stock"],
    ["REGIS", "regis"],
    ["NEWDP", "newDp"],
    ["TRSD", "trsD"],
    ["TRSW", "trsW"],
    ["TTRS", "ttrs"],
    ["PA", "pa"],
    ["TT", "tt"],
    ["LP", "lp"],
    ["D", "debit"],
    ["W", "withdraw"],
    ["SLSH", "selisih"],
    ["CROSS", "cross"],
    ["BIAYATTXBANK", "feeTtxBank"],
    ["BIAYAADMBANK", "feeAdmBank"],
    ["BIAYASMSBANK", "feeSmsBank"],
    ["BIAYATTXQRISANDI", "feeTtxQrisAndi"],
    ["BIAYATTXQRISMINERA", "feeTtxQrisMinera"],
    ["BIAYAFEEQRISOASIS", "feeQrisOasis"],
    ["BIAYAFEERQISMINERA", "feeQrisMinera"],
    ["BIAYAFEQRISMINERA", "feeQrisMinera"],
    ["SETORRH", "setorRh"],
    ["SETORKASUSDT", "setorKasUsdt"],
    ["SETORKASFNC", "setorKasFnc"],
    ["SETORKEKASFNC", "setorKeKasFnc"],
    ["SETORKEUSDT", "setorKeUsdt"],
    ["SETORKERH", "setorKeRh"],
    ["CSSALAHKERJA", "csSalahKerja"],
    ["BIAYATTXMINERA", "feeTtxMinera"],
    ["BIAYATTXANDI", "feeTtxAndi"],
    ["BIAYATTXWDNXSPAY", "feeTtxWdNxsPay"],
    ["BIAYATTXOASIS", "feeTtxOasis"],
    ["BIAYATTXWDOASIS", "feeTtxWdOasis"],
    ["BIAYATTXDPNXSPAY", "feeTtxDpNxsPay"],
    ["FEEQRISMINERA", "feeQrisMinera"],
    ["FEEQRISOASIS", "feeQrisOasis"],
    ["FEENXSPAY", "feeNxsPay"],
    ["FEEQRISANDI", "feeQrisAndi"],
    ["BIAYATOPUPNXSPAY", "feeTopUpNxsPay"],
    ["REKOFF", "rekOff"],
    ["PENDINGBANK", "pendingBank"],
    ["STARTBALANCE", "startBalance"],
    ["INJECTDRKASFNC", "injectDrKasFnc"],
    ["3D", "threeD"],
    ["BUNGA", "bunga"]
  ]);

  // Cost totals are shown in the summary block before the per-bank detail blocks.
  // Keep the first occurrence so later per-bank breakdowns are not double-counted.
  const summaryOnlyFields = new Set([
    "feeTtxBank", "feeAdmBank", "feeSmsBank", "feeTtxQrisAndi",
    "feeTtxQrisMinera", "feeQrisOasis", "feeQrisMinera", "totalQris",
    "setorRh", "setorKasUsdt", "setorKasFnc", "injectDrKasFnc",
    "setorKeKasFnc", "setorKeUsdt", "setorKeRh", "csSalahKerja",
    "feeTtxMinera", "feeTtxAndi", "feeTtxWdNxsPay", "feeTtxOasis",
    "feeTtxWdOasis", "feeTtxDpNxsPay", "feeNxsPay", "feeQrisAndi",
    "feeTopUpNxsPay", "rekOff", "pendingBank", "startBalance",
    "threeD", "bunga", "bonusNew100", "bonusDp20", "bonusRungkat",
    "bonusMingguanTo", "bonusMingguanCb", "bonusMingguanReff",
    "bonusTarikReff"
  ]);

  const expenseFieldTargets = new Map([
    ["setorKasFnc", "SETOR KAS FNC"],
    ["setorKeKasFnc", "SETOR KE KAS FNC"],
    ["setorKeUsdt", "SETOR KE USDT"],
    ["setorKeRh", "SETOR KE RH"],
    ["csSalahKerja", "CS SALAH KERJA"],
    ["feeAdmBank", "BIAYA ADM BANK"],
    ["feeSmsBank", "BIAYA SMS BANK"],
    ["feeTtxBank", "BIAYA TTX BANK"],
    ["feeTtxMinera", "BIAYA TTX MINERA"],
    ["feeTtxAndi", "BIAYA TTX ANDI"],
    ["feeTtxQrisAndi", "BIAYA TTX QRIS ANDI"],
    ["feeTtxQrisMinera", "BIAYA TTX QRIS MINERA"],
    ["feeTtxWdNxsPay", "BIAYA TTX WD NXSPAY"],
    ["feeTtxOasis", "BIAYA TTX OASIS"],
    ["feeTtxWdOasis", "BIAYA TTX WD OASIS"],
    ["feeTtxDpNxsPay", "BIAYA TTX DP NXSPAY"],
    ["feeQrisMinera", "FEE QRIS MINERA"],
    ["feeQrisOasis", "BIAYA FEE QRIS OASIS"],
    ["feeNxsPay", "FEE NXSPAY"],
    ["feeQrisAndi", "FEE QRIS ANDI"],
    ["feeTopUpNxsPay", "BIAYA TOP UP NXSPAY"],
    ["rekOff", "REK OFF"]
  ]);
  const managedIncomeLabels = ["PENDING BANK", "INJECT DR KAS FNC", "3D", "START BALANCE"];

  const values = {};
  const occurrences = {};
  const bonusCounts = {};
  const seen = new Set();
  const conflicts = [];
  let date = null;

  const lines = String(raw || "").replace(/\r/g, "").split("\n");
  for (const line of lines) {
    if (!line.trim()) continue;

    let cells;
    if (line.includes("\t")) {
      cells = line.split("\t");
    } else if (line.includes("|")) {
      cells = line.split("|").slice(1, -1);
    } else {
      const match = line.trim().match(/^(.+?)\s*(?:[:：]|\s{2,})\s*(.*?)$/);
      cells = match ? [match[1], match[2]] : [line.trim()];
    }

    const cleanedCells = cells.map(cleanSheetCell);
    if (!date) {
      for (const cell of cleanedCells) {
        date = parseSheetDate(cell);
        if (date) break;
      }
    }

    const firstIndex = cleanedCells.findIndex(cell => cell !== "");
    if (firstIndex < 0) continue;

    const label = cleanedCells[firstIndex];
    const field = aliases.get(normalizeSheetLabel(label)) || getBonusSheetField(label);
    if (!field) continue;

    // Bonus values are in the cell immediately to the right of the label (AS -> AT).
    // Do not read an unrelated populated cell farther to the right on the copied row.
    const amountCell = field.startsWith("bonus")
      ? (cleanedCells[firstIndex + 1] || "")
      : (cleanedCells.slice(firstIndex + 1).reverse().find(cell => cell !== "") || "");

    if (field.startsWith("bonus")) {
      const idMatch = label.match(/\/\s*(\d+)\s*ID\b/i);
      if (idMatch && bonusCounts[field] === undefined) {
        bonusCounts[field] = Number(idMatch[1]);
      }
    }

    const parsed = parseSheetAmountInfo(amountCell);
    if (!occurrences[field]) occurrences[field] = [];
    occurrences[field].push(parsed);

    if (!seen.has(field)) {
      values[field] = parsed;
      seen.add(field);
      continue;
    }

    if (summaryOnlyFields.has(field)) {
      if (
        (values[field]?.kind === "blank" || values[field]?.kind === "invalid") &&
        parsed.kind !== "blank"
      ) {
        values[field] = parsed;
      }
      continue;
    }
    if (parsed.kind === "blank") continue;

    const previous = values[field];
    if (previous?.kind === "blank" || previous?.kind === "invalid") {
      values[field] = parsed;
    } else if (
      isUsableSheetAmount(previous) &&
      isUsableSheetAmount(parsed) &&
      (previous.value !== parsed.value || previous.kind !== parsed.kind)
    ) {
      conflicts.push(label);
    }
  }

  // INJECT DR KAS FNC can appear once in the summary and again in each bank detail.
  // Prefer a populated summary total; if it is blank or "-", sum the bank-detail values.
  const injectOccurrences = occurrences.injectDrKasFnc || [];
  const summaryInject = injectOccurrences[0] || { kind: "blank", value: null, raw: "" };
  const detailInjects = injectOccurrences.slice(1).filter(info => info.kind === "number" || info.kind === "dash");
  const detailInjectNumbers = detailInjects.filter(info => info.kind === "number");
  const detailInjectTotal = detailInjectNumbers.reduce((sum, info) => sum + info.value, 0);
  let injectIncome = null;

  if (summaryInject.kind === "number") {
    injectIncome = summaryInject;
    if (detailInjectNumbers.length && detailInjectTotal !== summaryInject.value) {
      conflicts.push("INJECT DR KAS FNC (total summary berbeda dari rincian bank)");
    }
  } else if (detailInjectNumbers.length) {
    injectIncome = {
      kind: "number",
      value: detailInjectTotal,
      raw: "jumlah INJECT DR KAS FNC dari rincian bank"
    };
  } else if (summaryInject.kind === "dash" || detailInjects.some(info => info.kind === "dash")) {
    injectIncome = { kind: "dash", value: 0, raw: "-" };
  }

  const expenseSnapshot = Array.from(expenseFieldTargets.keys())
    .some(key => Array.isArray(occurrences[key]) && occurrences[key].length > 0);
  const incomeSnapshot = ["pendingBank", "injectDrKasFnc", "threeD", "startBalance"]
    .some(key => Array.isArray(occurrences[key]) && occurrences[key].length > 0);

  const expenseRows = [];
  const invalidExpenseRows = [];
  for (const [key, target] of expenseFieldTargets) {
    const value = values[key] || {kind:"blank",value:null,raw:""};
    if (value.kind === "number" && value.value !== 0) expenseRows.push({target,value});
    else if (value.kind === "invalid") invalidExpenseRows.push(target);
  }

  const incomeRows = [];
  const invalidIncomeRows = [];
  const incomeSources = [
    ["PENDING BANK", values.pendingBank],
    ["INJECT DR KAS FNC", injectIncome],
    ["3D", values.threeD],
    ["START BALANCE", values.startBalance]
  ];
  for (const [target, value] of incomeSources) {
    if (value?.kind === "number" && value.value !== 0) incomeRows.push({target,value});
    else if (value?.kind === "invalid") invalidIncomeRows.push(target);
  }

  const valid = key => isUsableSheetAmount(values[key]);
  const missingCore = [
    ["BR", "br"], ["PT", "pt"], ["HP", "hp"], ["OR", "or"],
    ["QRIS ANDI", "qrisAndi"], ["QRIS MINERA", "qrisMinera"],
    ["OASIS", "oasis"], ["OASIS WD", "oasisWd"]
  ].filter(([, key]) => !valid(key)).map(([label]) => label);

  const hasAllQrisDetails = ["qrisAndi", "qrisMinera", "oasis", "oasisWd"].every(valid);
  const detailTotal = hasAllQrisDetails
    ? values.qrisAndi.value + values.qrisMinera.value + values.oasis.value + values.oasisWd.value
    : null;

  let qrisOasis = null;
  if (valid("oasis") && valid("oasisWd")) {
    const bothDash = values.oasis.kind === "dash" && values.oasisWd.kind === "dash";
    qrisOasis = bothDash
      ? { kind: "dash", value: 0, raw: "-" }
      : { kind: "number", value: values.oasis.value + values.oasisWd.value, raw: "OASIS + OASIS WD" };
  }

  const updates = [];
  const addUpdate = (target, key, source, options = {}) => {
    if (valid(key)) {
      updates.push({
        target,
        value: values[key],
        source,
        section: options.section || "main",
        includePlus: !!options.includePlus
      });
    }
  };

  addUpdate("BR", "br", "BR");
  addUpdate("PT", "pt", "PT");
  addUpdate("HP", "hp", "HP");
  addUpdate("OR", "or", "OR");
  addUpdate("QRIS ANDI", "qrisAndi", "SMC5 NST - ANDI");
  addUpdate("QRIS MINERA", "qrisMinera", "MINERAPAY");
  if (qrisOasis) updates.push({ target: "QRIS OASIS", value: qrisOasis, source: "OASIS + OASIS WD", section: "main" });

  addUpdate("R", "regis", "REGIS", { section: "transactions" });
  addUpdate("D", "newDp", "NEW DP", { section: "transactions" });
  addUpdate("DP", "trsD", "TRS D", { section: "transactions" });
  addUpdate("WD", "trsW", "TRS W", { section: "transactions" });
  addUpdate("TRX", "ttrs", "T. TRS", { section: "transactions" });
  addUpdate("PA", "pa", "PA", { section: "transactions" });

  addUpdate("TT", "tt", "TT", { includePlus: true });
  addUpdate("LP", "lp", "LP", { includePlus: true });
  addUpdate("D", "debit", "D", { section: "amounts" });
  addUpdate("W", "withdraw", "W", { section: "amounts" });
  addUpdate("SELISIH", "selisih", "SLSH");
  addUpdate("CROSS", "cross", "CROSS");

  const bonusDefinitions = [
    { key: "bonusNew100", target: "B. NEW 100% / ID", displayLabel: "B. NEW 100%" },
    { key: "bonusDp20", target: "B. DP 20% / ID", displayLabel: "B. DP 20%" },
    { key: "bonusRungkat", target: "B. RUNGKAT / ID", displayLabel: "B. RUNGKAT" },
    { key: "bonusMingguanTo", target: "B. MINGGUAN TO / ID", displayLabel: "B. MINGGUAN TO" },
    { key: "bonusMingguanCb", target: "B. MINGGUAN CB / ID", displayLabel: "B. MINGGUAN CB" },
    { key: "bonusMingguanReff", target: "B. MINGGUAN REFF / ID", displayLabel: "B. MINGGUAN REFF" },
    { key: "bonusTarikReff", target: "TARIK REFF / ID", displayLabel: "TARIK REFF" }
  ];

  const hasBonusSnapshot = bonusDefinitions.some(bonus =>
    Array.isArray(occurrences[bonus.key]) && occurrences[bonus.key].length > 0
  );

  // A copied bonus section represents one complete day's snapshot.
  // If a category is absent or blank, clear its previous ID count and amount.
  for (const bonus of bonusDefinitions) {
    if (!hasBonusSnapshot) continue;
    const bonusValue = values[bonus.key] || { kind: "blank", value: null, raw: "" };
    updates.push({
      target: bonus.target,
      displayLabel: bonus.displayLabel,
      count: Number.isSafeInteger(bonusCounts[bonus.key]) ? bonusCounts[bonus.key] : null,
      value: bonusValue,
      source: "Google Sheets",
      section: "bonus"
    });
  }

  return {
    values,
    updates,
    expenseSnapshot,
    expenseRows,
    invalidExpenseRows,
    managedExpenseLabels: Array.from(new Set([...expenseFieldTargets.values(), "FEE QRIS OASIS"])),
    incomeSnapshot,
    incomeRows,
    invalidIncomeRows,
    managedIncomeLabels,
    conflicts,
    date,
    missingCore,
    hasAllQrisDetails,
    detailTotal,
    totalQris: valid("totalQris") ? values.totalQris : null,
    stockFromSheet: valid("stock") ? values.stock : null,
    injectIncome,
    injectSeen: injectOccurrences.length > 0
  };
}

function buildSheetImportResult(noteText, plan) {
  const lines = String(noteText || "").split(/\r?\n/);
  const errors = [];
  const warnings = [];
  const applied = [];
  const sectionTotals = {};

  function lineMatch(line) {
    return String(line || "").match(/^(\s*)([^:]+?)(\s*:\s*)(.*)$/);
  }

  function findLabelIndexes(label, startIndex = 0, endIndex = lines.length) {
    const target = normalizeSheetLabel(label);
    const indexes = [];
    for (let i = Math.max(0, startIndex); i < Math.min(lines.length, endIndex); i++) {
      const match = lineMatch(lines[i]);
      if (match && normalizeSheetLabel(match[2]) === target) indexes.push(i);
    }
    return indexes;
  }

  function findHeadingIndex(label) {
    const target = normalizeSheetLabel(label);
    return lines.findIndex(line => {
      const trimmed = String(line || "").trim();
      return trimmed && normalizeSheetLabel(trimmed.replace(/:.*$/, "")) === target;
    });
  }

  function replaceAtIndex(index, label, value, includePlus = false) {
    if (index < 0 || index >= lines.length) {
      errors.push("Baris " + label + " tidak ditemukan di catatan.");
      return false;
    }
    const match = lineMatch(lines[index]);
    if (!match) {
      errors.push("Format baris " + label + " tidak sesuai.");
      return false;
    }
    lines[index] = match[1] + match[2] + match[3] + formatSheetValue(value, includePlus);
    applied.push(label);
    return true;
  }

  function replaceUnique(label, value, startIndex = 0, endIndex = lines.length, includePlus = false) {
    const indexes = findLabelIndexes(label, startIndex, endIndex);
    if (indexes.length !== 1) {
      errors.push(indexes.length
        ? label + " muncul lebih dari sekali pada bagian yang seharusnya unik."
        : "Baris " + label + " tidak ditemukan di catatan.");
      return false;
    }
    return replaceAtIndex(indexes[0], label, value, includePlus);
  }

  function bonusBaseKey(line) {
    const beforeValue = String(line || "").split(":")[0].trim();
    const slashIndex = beforeValue.lastIndexOf("/");
    if (slashIndex >= 0) {
      const suffix = beforeValue.slice(slashIndex + 1).trim();
      if (/^\d+\s*ID$/i.test(suffix)) {
        return normalizeSheetLabel(beforeValue.slice(0, slashIndex + 1) + "ID");
      }
    }
    return normalizeSheetLabel(beforeValue);
  }

  function replaceBonus(item) {
    const targetKey = normalizeSheetLabel(item.target);
    const indexes = [];
    for (let i = 0; i < lines.length; i++) {
      if (bonusBaseKey(lines[i]) === targetKey) indexes.push(i);
    }

    if (indexes.length !== 1) {
      errors.push(indexes.length
        ? item.target + " muncul lebih dari sekali di catatan."
        : "Baris " + item.target + " tidak ditemukan di catatan.");
      return false;
    }

    const countText = Number.isSafeInteger(item.count) ? item.count + " ID" : "ID";
    const bonusLabel = item.displayLabel + " / " + countText;
    lines[indexes[0]] = item.value?.kind === "blank"
      ? bonusLabel
      : bonusLabel + " : " + formatSheetValue(item.value);
    applied.push(item.target);
    return true;
  }

  function ensureBonusRow(label) {
    const targetKey = normalizeSheetLabel(label);
    if (lines.some(line => bonusBaseKey(line) === targetKey)) return;

    const anchorKey = normalizeSheetLabel("B. MINGGUAN REFF / ID");
    const anchorIndex = lines.findIndex(line => bonusBaseKey(line) === anchorKey);
    if (anchorIndex >= 0) {
      lines.splice(anchorIndex + 1, 0, label);
      applied.push(label + " (baris baru)");
      return;
    }

    warnings.push("Baris " + label + " tidak dapat ditambahkan otomatis karena bagian bonus tidak ditemukan.");
  }

  function sectionRange(header) {
    const startIndex = findHeadingIndex(header);
    if (startIndex < 0) return null;
    const totalIndex = findLabelIndexes("TOTAL", startIndex + 1)[0];
    if (!Number.isInteger(totalIndex)) return null;
    return { start: startIndex, end: totalIndex, total: totalIndex };
  }

  // Update the report date when the source contains a readable date.
  if (plan.date) {
    const dateIndex = lines.findIndex(line => /^\s*TGL\s+/i.test(line));
    if (dateIndex >= 0) {
      lines[dateIndex] = lines[dateIndex].replace(/^(\s*TGL\s+).*$/i, "$1" + plan.date);
      applied.push("TGL");
    } else {
      warnings.push("Baris TGL tidak ditemukan; tanggal tidak diubah.");
    }
  }

  ensureBonusRow("TARIK REFF / ID");

  const transactionStart = findLabelIndexes("R")[0];
  const transactionEnd = findLabelIndexes("TT")[0] ?? lines.length;
  const amountStart = findLabelIndexes("LP")[0] + 1;
  const amountEnd = findLabelIndexes("SELISIH")[0] ?? lines.length;
  const expenseRange = sectionRange("UANG KELUAR");
  const incomeRange = sectionRange("UANG MASUK");

  for (const item of plan.updates) {
    if (item.section === "transactions") {
      replaceUnique(item.target, item.value, transactionStart, transactionEnd);
    } else if (item.section === "amounts") {
      replaceUnique(item.target, item.value, amountStart, amountEnd);
    } else if (item.section === "expenses") {
      if (!expenseRange) {
        errors.push("Bagian UANG KELUAR atau TOTAL-nya tidak ditemukan.");
      } else {
        const indexes = findLabelIndexes(item.target, expenseRange.start + 1, expenseRange.end);
        if (indexes.length === 1) {
          replaceAtIndex(indexes[0], item.target, item.value);
        } else if (indexes.length > 1) {
          errors.push(item.target + " muncul lebih dari sekali di UANG KELUAR.");
        } else {
          warnings.push(item.target + " ada di Google Sheets tetapi belum ada di template SO188.");
        }
      }
    } else if (item.section === "bonus") {
      replaceBonus(item);
    } else if (item.section === "income") {
      const range = sectionRange("UANG MASUK");
      if (!range) {
        errors.push("Bagian UANG MASUK atau baris TOTAL-nya tidak ditemukan.");
      } else {
        const indexes = findLabelIndexes(item.target, range.start + 1, range.end);
        if (indexes.length === 1) {
          replaceAtIndex(indexes[0], item.target, item.value);
        } else if (indexes.length > 1) {
          errors.push(item.target + " muncul lebih dari sekali di UANG MASUK.");
        } else {
          lines.splice(range.total, 0, "INJECT DR KAS FNC : " + formatSheetValue(item.value));
          applied.push(item.target);
        }
      }
    } else {
      replaceUnique(item.target, item.value, 0, lines.length, item.includePlus);
    }
  }

  function rebuildManagedCashflowSection(header, managedLabels, rows) {
    const range = sectionRange(header);
    if (!range) {
      errors.push("Bagian " + header + " atau baris TOTAL-nya tidak ditemukan.");
      return;
    }
    const managedKeys = new Set((managedLabels || []).map(normalizeSheetLabel));
    for (let i = range.total - 1; i > range.start; i--) {
      const match = lineMatch(lines[i]);
      if (match && managedKeys.has(normalizeSheetLabel(match[2]))) {
        lines.splice(i, 1);
      }
    }
    let rebuilt = sectionRange(header);
    for (const item of (rows || [])) {
      lines.splice(rebuilt.total, 0,
        item.target + " : " + formatSheetValue(item.value));
      applied.push(item.target);
      rebuilt = sectionRange(header);
    }
  }

  for (const label of (plan.invalidExpenseRows || [])) {
    errors.push("Nominal " + label + " tidak valid pada sumber Google Sheets.");
  }
  for (const label of (plan.invalidIncomeRows || [])) {
    errors.push("Nominal " + label + " tidak valid pada sumber Google Sheets.");
  }
  if (plan.expenseSnapshot) {
    rebuildManagedCashflowSection("UANG KELUAR", plan.managedExpenseLabels, plan.expenseRows);
  }
  if (plan.incomeSnapshot) {
    rebuildManagedCashflowSection("UANG MASUK", plan.managedIncomeLabels, plan.incomeRows);
  }

  // STOCK is calculated from the final balances in SO188, never copied from Sheets.
  const componentLabels = ["BR", "PT", "HP", "OR", "QRIS ANDI", "QRIS MINERA", "QRIS OASIS"];
  let calculatedStock = 0;
  const breakdown = [];

  for (const label of componentLabels) {
    const indexes = findLabelIndexes(label);
    if (indexes.length !== 1) {
      errors.push(indexes.length
        ? label + " muncul lebih dari sekali di catatan."
        : "Baris " + label + " tidak ditemukan di catatan.");
      continue;
    }

    const match = lineMatch(lines[indexes[0]]);
    const parsed = parseSheetAmountInfo(match ? match[4] : "");
    if (parsed.kind === "dash") {
      breakdown.push({ label, value: 0 });
    } else if (parsed.kind === "number") {
      calculatedStock += parsed.value;
      breakdown.push({ label, value: parsed.value });
    } else {
      errors.push("Nominal " + label + " belum valid: " + (parsed.raw || "(kosong)") + ".");
    }
  }

  if (breakdown.length === componentLabels.length) {
    calculatedStock = breakdown.reduce((sum, item) => sum + item.value, 0);
    if (Number.isSafeInteger(plan.stockFromSheet?.value) && plan.stockFromSheet.value !== calculatedStock) {
      errors.push("STOCK hasil hitung " + formatSheetAmount(calculatedStock) +
        " berbeda dari STOCK Google Sheets " + formatSheetAmount(plan.stockFromSheet.value) + ".");
    }
    replaceUnique("STOCK", { kind: "number", value: calculatedStock });
  }

  if (
    plan.hasAllQrisDetails &&
    plan.totalQris &&
    plan.totalQris.kind === "number" &&
    plan.detailTotal !== plan.totalQris.value
  ) {
    errors.push("Rincian QRIS " + formatSheetAmount(plan.detailTotal) +
      " tidak sama dengan total QRIS di Google Sheets " + formatSheetAmount(plan.totalQris.value) + ".");
  }

  function recalculateSectionTotal(header) {
    const range = sectionRange(header);
    if (!range) {
      errors.push("Bagian " + header + " atau baris TOTAL-nya tidak ditemukan.");
      return;
    }

    let sum = 0;
    for (let i = range.start + 1; i < range.end; i++) {
      const match = lineMatch(lines[i]);
      if (!match) continue;
      if (normalizeSheetLabel(match[2]) === "TOTAL") continue;

      const parsed = parseSheetAmountInfo(match[4]);
      if (parsed.kind === "number") sum += parsed.value;
      else if (parsed.kind === "dash" || parsed.kind === "blank") continue;
      else errors.push("Nominal pada bagian " + header + " tidak valid: " + parsed.raw + ".");
    }

    replaceAtIndex(range.total, "TOTAL", { kind: "number", value: sum });
    sectionTotals[normalizeSheetLabel(header)] = sum;
  }

  recalculateSectionTotal("UANG KELUAR");
  recalculateSectionTotal("UANG MASUK");

  function sortSectionByAmount(header) {
    const range = sectionRange(header);
    if (!range) return;

    const rows = lines.slice(range.start + 1, range.total).map((line, index) => {
      const match = lineMatch(line);
      const parsed = match ? parseSheetAmountInfo(match[4]) : { kind: "blank" };
      return {
        line,
        index,
        isNumber: parsed.kind === "number",
        amount: parsed.kind === "number" ? parsed.value : Number.NEGATIVE_INFINITY
      };
    });

    // Largest numeric amount first; dashes, blanks, and non-amount rows stay at the bottom.
    // Original order is retained when amounts are equal.
    rows.sort((a, b) =>
      Number(b.isNumber) - Number(a.isNumber) ||
      b.amount - a.amount ||
      a.index - b.index
    );

    lines.splice(
      range.start + 1,
      range.total - range.start - 1,
      ...rows.map(row => row.line)
    );
  }

  sortSectionByAmount("UANG KELUAR");
  sortSectionByAmount("UANG MASUK");

  function alignRange(startIndex, endIndex) {
    if (!Number.isInteger(startIndex) || !Number.isInteger(endIndex)) return;
    const rows = [];
    for (let i = Math.max(0, startIndex); i < Math.min(lines.length, endIndex); i++) {
      const match = lineMatch(lines[i]);
      if (match) rows.push({ index: i, label: match[2].trim(), value: match[4].trim() });
    }
    if (!rows.length) return;
    const width = Math.max(...rows.map(row => row.label.length));
    for (const row of rows) {
      lines[row.index] = row.label.padEnd(width) + " : " + row.value;
    }
  }

  function alignBonusRange(startIndex, endIndex) {
    if (!Number.isInteger(startIndex) || !Number.isInteger(endIndex)) return;
    const rows = [];
    for (let i = Math.max(0, startIndex); i < Math.min(lines.length, endIndex); i++) {
      const trimmed = String(lines[i] || "").trim();
      if (!/^(?:B\.|TARIK\s+REFF\b)/i.test(trimmed)) continue;
      const match = lineMatch(trimmed);
      rows.push({
        index: i,
        label: match ? match[2].trim() : trimmed,
        value: match ? match[4].trim() : null
      });
    }
    if (!rows.length) return;
    const width = Math.max(...rows.map(row => row.label.length));
    for (const row of rows) {
      lines[row.index] = row.value === null
        ? row.label
        : row.label.padEnd(width) + " : " + row.value;
    }
  }

  // Align colons independently in each logical SO188 block.
  const stockIndex = findLabelIndexes("STOCK")[0];
  const transactionIndex = findLabelIndexes("R")[0];
  const bonusStart = lines.findIndex((line, index) =>
    index > transactionIndex && /^(?:\s*B\.|\s*TARIK\s+REFF\b)/i.test(line)
  );
  const ttIndex = findLabelIndexes("TT")[0];
  const lpIndex = findLabelIndexes("LP")[0];
  const selisihIndex = findLabelIndexes("SELISIH")[0];
  const expenseRangeForAlignment = sectionRange("UANG KELUAR");
  const incomeRangeForAlignment = sectionRange("UANG MASUK");
  const uangKeluarIndex = findHeadingIndex("UANG KELUAR");

  alignRange(stockIndex, transactionIndex);
  alignRange(transactionIndex, bonusStart >= 0 ? bonusStart : ttIndex);
  if (bonusStart >= 0 && ttIndex > bonusStart) alignBonusRange(bonusStart, ttIndex);
  alignRange(ttIndex, lpIndex + 1);
  alignRange(lpIndex + 1, selisihIndex);
  alignRange(selisihIndex, uangKeluarIndex);

  if (expenseRangeForAlignment) {
    alignRange(expenseRangeForAlignment.start + 1, expenseRangeForAlignment.total + 1);
  }
  if (incomeRangeForAlignment) {
    alignRange(incomeRangeForAlignment.start + 1, incomeRangeForAlignment.total + 1);
  }

  return {
    lines,
    errors,
    warnings,
    applied,
    calculatedStock: errors.length ? null : calculatedStock,
    breakdown,
    sectionTotals
  };
}

function setSheetImportStatus(message = "", type = "info") {
  sheetImportStatus.textContent = message;
  sheetImportStatus.className = "auth-status " + (message ? type : "");
}

function openSheetImport() {
  sheetImportPlan = null;
  sheetImportInput.value = "";
  sheetImportPreview.innerHTML = '<div class="sheet-preview-empty">Tempel hasil salinan Google Sheets untuk melihat preview SO188.</div>';
  applySheetImportBtn.disabled = true;

  const isSo188 = /\bSO188\b/i.test(editor.value);
  setSheetImportStatus(
    isSo188
      ? "Tab SO188 terdeteksi. Salin seluruh tabel hasil Google Sheets, lalu tempel satu kali."
      : "Buka tab SO188 terlebih dahulu agar data tidak masuk ke catatan yang salah.",
    isSo188 ? "success" : "error"
  );

  sheetImportModal.classList.add("show");
  sheetImportModal.setAttribute("aria-hidden", "false");
  sheetImportInput.focus();
}

function closeSheetImport() {
  sheetImportModal.classList.remove("show");
  sheetImportModal.setAttribute("aria-hidden", "true");
}

function renderSheetImportPreview() {
  const raw = sheetImportInput.value.trim();
  sheetImportPreview.replaceChildren();
  sheetImportPlan = null;
  applySheetImportBtn.disabled = true;

  if (!raw) {
    const empty = document.createElement("div");
    empty.className = "sheet-preview-empty";
    empty.textContent = "Preview akan muncul setelah data ditempel.";
    sheetImportPreview.appendChild(empty);
    setSheetImportStatus("");
    return;
  }

  const plan = parseSheetImport(raw);
  sheetImportPlan = plan;

  const isSo188 = /\bSO188\b/i.test(editor.value);
  const result = buildSheetImportResult(editor.value, plan);

  const heading = document.createElement("div");
  heading.className = "sheet-preview-heading";
  heading.textContent = "Hasil yang akan diperbarui di SO188";
  sheetImportPreview.appendChild(heading);

  const previewItems = plan.updates.map(item => ({
    label: item.section === "bonus"
      ? item.displayLabel + " / " + (Number.isSafeInteger(item.count) ? item.count + " ID" : "ID")
      : item.target,
    value: item.section === "bonus" && item.value?.kind === "blank"
      ? { kind: "text", text: "Kosong — hapus nilai lama" }
      : item.value,
    source: item.source
  }));

  if (Number.isSafeInteger(result.calculatedStock)) {
    previewItems.push({
      label: "STOCK",
      value: { kind: "number", value: result.calculatedStock },
      source: "Hitung otomatis dari 7 saldo akhir"
    });
  }

  for (const [header, label] of [["UANG KELUAR", "TOTAL UANG KELUAR"], ["UANG MASUK", "TOTAL UANG MASUK"]]) {
    const total = result.sectionTotals[normalizeSheetLabel(header)];
    if (Number.isSafeInteger(total)) {
      previewItems.push({ label, value: { kind: "number", value: total }, source: "Jumlah baris pada bagian " + header });
    }
  }

  if (plan.date) {
    previewItems.unshift({ label: "TANGGAL", value: { kind: "text", text: plan.date }, source: "Tanggal Google Sheets" });
  }

  if (!previewItems.length) {
    const empty = document.createElement("div");
    empty.className = "sheet-preview-empty";
    empty.textContent = "Belum ada hasil yang cocok. Pastikan seluruh tabel Google Sheets ikut disalin.";
    sheetImportPreview.appendChild(empty);
  }

  for (const item of previewItems) {
    const row = document.createElement("div");
    row.className = "sheet-preview-row";

    const name = document.createElement("span");
    name.textContent = item.label;

    const amount = document.createElement("strong");
    amount.textContent = item.value?.kind === "text" ? item.value.text : formatSheetValue(item.value, false);

    const source = document.createElement("small");
    source.textContent = item.source;

    row.append(name, amount, source);
    sheetImportPreview.appendChild(row);
  }

  if (plan.missingCore.length) {
    const warning = document.createElement("div");
    warning.className = "sheet-preview-warning";
    warning.textContent = "Data saldo wajib belum terbaca: " + plan.missingCore.join(", ") +
      ". Salin ulang seluruh tabel, termasuk baris yang berisi tanda '-'.";
    sheetImportPreview.appendChild(warning);
  }

  if (plan.hasAllQrisDetails && plan.totalQris?.kind === "number") {
    const check = document.createElement("div");
    check.className = plan.detailTotal === plan.totalQris.value ? "sheet-preview-check" : "sheet-preview-warning";
    check.textContent = "Cek QRIS: rincian " + formatSheetAmount(plan.detailTotal) +
      " | total Sheets " + formatSheetAmount(plan.totalQris.value) +
      (plan.detailTotal === plan.totalQris.value ? " — cocok." : " — TIDAK COCOK.");
    sheetImportPreview.appendChild(check);
  }

  if (plan.stockFromSheet?.kind === "number" && Number.isSafeInteger(result.calculatedStock)) {
    const check = document.createElement("div");
    check.className = plan.stockFromSheet.value === result.calculatedStock ? "sheet-preview-check" : "sheet-preview-warning";
    check.textContent = "Cek STOCK: hitung otomatis " + formatSheetAmount(result.calculatedStock) +
      " | Google Sheets " + formatSheetAmount(plan.stockFromSheet.value) +
      (plan.stockFromSheet.value === result.calculatedStock ? " — cocok." : " — TIDAK COCOK.");
    sheetImportPreview.appendChild(check);
  }

  if (result.errors.length) {
    const warning = document.createElement("div");
    warning.className = "sheet-preview-warning";
    warning.textContent = "Import belum aman diterapkan: " + result.errors.join(" ");
    sheetImportPreview.appendChild(warning);
  }

  if (result.warnings.length) {
    const warning = document.createElement("div");
    warning.className = "sheet-preview-warning";
    warning.textContent = result.warnings.join(" ");
    sheetImportPreview.appendChild(warning);
  }

  if (plan.conflicts.length) {
    const warning = document.createElement("div");
    warning.className = "sheet-preview-warning";
    warning.textContent = "Ada label sumber dengan nominal berbeda/duplikat: " + plan.conflicts.join(", ") + ". Periksa salinan sebelum menerapkan.";
    sheetImportPreview.appendChild(warning);
  }

  const statusParts = [];
  statusParts.push(plan.updates.length + " hasil sumber siap dipetakan.");
  if (!isSo188) statusParts.push("Tab SO188 belum aktif.");
  if (plan.missingCore.length) statusParts.push("Data saldo wajib belum lengkap.");
  if (result.errors.length) statusParts.push("Perlu periksa ketidaksesuaian.");
  if (!result.errors.length && !plan.missingCore.length) statusParts.push("Preview siap diterapkan.");
  setSheetImportStatus(statusParts.join(" "), isSo188 && !result.errors.length && !plan.missingCore.length && !plan.conflicts.length ? "success" : "error");

  applySheetImportBtn.disabled = !isSo188 ||
    !plan.updates.length ||
    plan.missingCore.length > 0 ||
    plan.conflicts.length > 0 ||
    result.errors.length > 0;
}

async function readSheetClipboard() {
  if (!navigator.clipboard || !navigator.clipboard.readText) {
    setSheetImportStatus("Browser tidak mengizinkan baca clipboard. Klik kotak data lalu tekan Ctrl + V.", "error");
    sheetImportInput.focus();
    return;
  }

  try {
    const clipboardText = await navigator.clipboard.readText();
    if (!clipboardText.trim()) {
      setSheetImportStatus("Clipboard kosong. Salin tabel Google Sheets dahulu, lalu tekan Ctrl + V.", "error");
      sheetImportInput.focus();
      return;
    }

    sheetImportInput.value = clipboardText;
    renderSheetImportPreview();
    setSheetImportStatus("Clipboard berhasil dibaca. Periksa preview sebelum menerapkan.", "success");
  } catch (error) {
    console.warn("Clipboard read blocked:", error);
    setSheetImportStatus("Akses clipboard ditolak browser. Klik kotak data lalu tekan Ctrl + V.", "error");
    sheetImportInput.focus();
  }
}

function applySheetImport() {
  if (!sheetImportPlan) renderSheetImportPreview();
  const plan = sheetImportPlan;

  if (!plan || !plan.updates.length || applySheetImportBtn.disabled) {
    setSheetImportStatus("Belum ada data yang aman untuk diterapkan. Periksa preview.", "error");
    return;
  }

  if (!/\bSO188\b/i.test(editor.value)) {
    setSheetImportStatus("Buka tab SO188 terlebih dahulu.", "error");
    return;
  }

  const result = buildSheetImportResult(editor.value, plan);
  if (result.errors.length) {
    setSheetImportStatus("Import dibatalkan agar saldo tidak salah: " + result.errors.join(" "), "error");
    return;
  }

  editor.value = result.lines.join("\n");
  editor.dispatchEvent(new Event("input", { bubbles: true }));
  closeSheetImport();

  showToast("Import SO188 berhasil. STOCK: " + formatSheetAmount(result.calculatedStock));
}

/* ===== BW NXS IMPORT (separate from SO188) ===== */
function collectDailyCashflowRows(rows, start, end, getValue, errors, sourceLabel) {
  const incomeLabels = new Map([
    ["PENDINGBANK", "PENDING BANK"],
    ["INJECTDRKASFNC", "INJECT DR KAS FNC"],
    ["3D", "3D"],
    ["STARTBALANCE", "START BALANCE"]
  ]);
  const ignoredLabels = new Set([
    "DRMDR", "DRBRI", "DRBNI", "DRQRISEWALLET", "2D",
    "TOTAL", "TTLDP", "TTLWD", "SELISIH", "CROSS"
  ]);
  const expenseRows = [];
  const incomeRows = [];

  for (let i = Math.max(0, start); i < Math.min(rows.length, end); i++) {
    const row = rows[i];
    if (!row || !row.norm || ignoredLabels.has(row.norm)) continue;
    const incomeLabel = incomeLabels.get(row.norm);
    const value = getValue(row);
    if (value.kind === "invalid") {
      errors.push("Nominal " + (incomeLabel || row.label) +
        " tidak valid pada " + sourceLabel + ".");
      continue;
    }
    if (value.kind !== "number" || value.value === 0) continue;
    if (incomeLabel) incomeRows.push({label:incomeLabel,value:value.value});
    else expenseRows.push({label:row.label.trim(),value:value.value});
  }

  expenseRows.sort((a,b) => b.value - a.value);
  incomeRows.sort((a,b) => b.value - a.value);
  return {expenseRows,incomeRows};
}

function parseBwNxsImport(raw) {
  const rows = [];
  let date = null;
  const lines = String(raw || "").replace(/\r/g, "").split("\n");

  function parseBwDate(value) {
    const text = cleanSheetCell(value);
    const match = text.match(/\b(\d{1,2})[-/ ]([A-Za-z]{3,9})[-/ ](\d{2,4})\b/);
    if (!match) return null;
    const months = {
      JAN:"Jan", JANUARY:"Jan", FEB:"Feb", FEBRUARY:"Feb",
      MAR:"Mar", MARCH:"Mar", APR:"Apr", APRIL:"Apr",
      MAY:"May", JUN:"Jun", JUNE:"Jun", JUL:"Jul", JULY:"Jul",
      AUG:"Aug", AUGUST:"Aug", SEP:"Sep", SEPT:"Sep", SEPTEMBER:"Sep",
      OCT:"Oct", OCTOBER:"Oct", NOV:"Nov", NOVEMBER:"Nov",
      DEC:"Dec", DECEMBER:"Dec"
    };
    const month = months[match[2].toUpperCase()];
    if (!month) return null;
    const year = match[3].length === 2 ? "20" + match[3] : match[3];
    return Number(match[1]) + " " + month + " " + year;
  }

  for (const line of lines) {
    if (!line.trim()) continue;
    let cells;
    if (line.includes("\t")) {
      cells = line.split("\t");
    } else if (line.includes("|")) {
      cells = line.split("|").slice(1, -1);
    } else {
      const match = line.trim().match(/^(.+?)\s*:\s*(.*?)$/);
      cells = match ? [match[1] + " : " + match[2], ""] : [line.trim()];
    }

    const cleaned = cells.map(cleanSheetCell);
    if (!date) {
      for (const cell of cleaned) {
        date = parseBwDate(cell);
        if (date) break;
      }
    }

    const firstIndex = cleaned.findIndex(cell => cell !== "");
    if (firstIndex < 0) continue;

    const rawLabel = cleaned[firstIndex];
    const colonIndex = rawLabel.indexOf(":");
    const label = (colonIndex >= 0 ? rawLabel.slice(0, colonIndex) : rawLabel).trim();
    const inline = colonIndex >= 0 ? rawLabel.slice(colonIndex + 1).trim() : "";
    const adjacentValue = cleaned[firstIndex + 1] || "";
    const valueRaw = adjacentValue || (/\bID\b/i.test(inline) ? "" : inline);

    rows.push({ label, norm:normalizeSheetLabel(label), inline, valueRaw });
  }

  const findIndex = (label, start = 0, end = rows.length) => {
    const target = normalizeSheetLabel(label);
    for (let i = Math.max(0, start); i < Math.min(rows.length, end); i++) {
      if (rows[i].norm === target) return i;
    }
    return -1;
  };
  const getRow = (label, start = 0, end = rows.length) => {
    const index = findIndex(label, start, end);
    return index < 0 ? null : rows[index];
  };
  const getValue = row => parseSheetAmountInfo(row ? row.valueRaw : "");

  const errors = [];
  const warnings = [];
  if (!date) errors.push("Tanggal tidak terbaca dari Google Sheets.");

  const stockIndex = findIndex("STOCK");
  if (stockIndex < 0) errors.push("Baris STOCK tidak ditemukan.");

  const balanceDefs = [
    ["BR", "BR"], ["PT", "PT"], ["HP", "HP"], ["OR", "OR"],
    ["QRIS ANDI", "QRIS ANDI"], ["QRIS OASIS", "QRIS OASIS"],
    ["QRIS MINERAPAY", "QRIS MINERAPAY"], ["NEXUSPAY", "NEXUSPAY"]
  ];
  const balances = {};
  for (const [key] of balanceDefs) {
    const row = getRow(key, 0, stockIndex >= 0 ? stockIndex + 1 : rows.length);
    const value = getValue(row);
    balances[key] = value;
    if (!row || !isUsableSheetAmount(value)) {
      errors.push("Saldo " + key + " tidak terbaca atau tidak valid.");
    }
  }

  // E WALLET is not printed in BW NXS, but it is included in the source STOCK balance.
  const eWalletRow = getRow("E WALLET", 0, stockIndex >= 0 ? stockIndex + 1 : rows.length);
  const eWalletValue = getValue(eWalletRow);
  if (!eWalletRow || !isUsableSheetAmount(eWalletValue)) {
    errors.push("Saldo E WALLET untuk pemeriksaan STOCK tidak terbaca atau tidak valid.");
  }

  const sheetStock = getValue(getRow("STOCK"));
  let calculatedStock = 0;
  const allStockPartsValid =
    balanceDefs.every(([key]) => isUsableSheetAmount(balances[key])) &&
    isUsableSheetAmount(eWalletValue);
  if (allStockPartsValid) {
    calculatedStock = balanceDefs.reduce((sum, [key]) =>
      sum + (balances[key].kind === "number" ? balances[key].value : 0), 0) +
      (eWalletValue.kind === "number" ? eWalletValue.value : 0);

    if (!sheetStock || sheetStock.kind !== "number") {
      errors.push("Nominal STOCK Google Sheets tidak terbaca.");
    } else if (sheetStock.value !== calculatedStock) {
      errors.push("STOCK hasil penjumlahan saldo (termasuk E WALLET) " +
        formatSheetAmount(calculatedStock) + " berbeda dari STOCK Google Sheets " +
        formatSheetAmount(sheetStock.value) + ".");
    }
  }

  const bonusLabels = [
    "BNS NEW MEMBER 100% SLOT", "BNS 20%", "BNS RUNGKAD CRM 50%",
    "BNS NEW MEMBER TELE 100%", "KUPON MINGGUAN", "TO", "CB", "REFF"
  ];
  const bonusStartCandidates = bonusLabels
    .map(label => findIndex(label, stockIndex >= 0 ? stockIndex + 1 : 0))
    .filter(index => index >= 0);
  const bonusStart = bonusStartCandidates.length ? Math.min(...bonusStartCandidates) : -1;
  const expenseStart = findIndex("SETOR KE KAS FNC", bonusStart >= 0 ? bonusStart : 0);
  const bonusEnd = expenseStart >= 0 ? expenseStart : rows.length;

  const transactionStart = stockIndex >= 0 ? stockIndex + 1 : 0;
  const transactionEnd = bonusStart >= 0 ? bonusStart : rows.length;
  const transactionDefs = [
    ["R", false], ["D", false], ["DP", false], ["WD", false],
    ["TTL TRS", false], ["PA", false], ["TT", true], ["LP", true]
  ];
  const transactions = {};
  for (const [label] of transactionDefs) {
    const row = getRow(label, transactionStart, transactionEnd);
    const value = getValue(row);
    transactions[label] = value;
    if (!row || !isUsableSheetAmount(value)) {
      errors.push("Baris transaksi " + label + " tidak terbaca atau tidak valid.");
    }
  }

  const bonuses = [];
  for (const label of bonusLabels) {
    const row = getRow(label, bonusStart >= 0 ? bonusStart : 0, bonusEnd);
    if (!row) {
      errors.push("Baris bonus " + label + " tidak ditemukan.");
      bonuses.push({label,value:{kind:"blank",value:null,raw:""},count:null});
      continue;
    }
    const countMatch = row.inline.match(/\b(\d+)\s*ID\b/i);
    const count = countMatch ? Number(countMatch[1]) : null;
    const value = getValue(row);
    if (value.kind === "invalid") errors.push("Nominal bonus " + label + " tidak valid.");
    bonuses.push({label,value,count});
  }

  const expenseEnd = findIndex("TTL DP", expenseStart >= 0 ? expenseStart : 0);
  const cashflow = collectDailyCashflowRows(
    rows,
    expenseStart >= 0 ? expenseStart : 0,
    expenseEnd >= 0 ? expenseEnd : rows.length,
    getValue,
    errors,
    "ringkasan BW NXS"
  );
  const expenseRows = cashflow.expenseRows;
  const incomeRows = cashflow.incomeRows;
  const injectItem = incomeRows.find(item => item.label === "INJECT DR KAS FNC");
  const injectValue = injectItem
    ? {kind:"number",value:injectItem.value,raw:String(injectItem.value)}
    : {kind:"blank",value:null,raw:""};

  const postExpenseStart = expenseEnd >= 0 ? expenseEnd : 0;
  const postExpenseValues = {};
  for (const label of ["TTL DP","TTL WD","SELISIH","CROSS"]) {
    const row = getRow(label, postExpenseStart);
    const value = getValue(row);
    postExpenseValues[label] = value;
    if (!row || !isUsableSheetAmount(value)) {
      errors.push("Baris " + label + " tidak terbaca atau tidak valid.");
    }
  }

  const formatValue = (value, signed = false) => {
    if (!value || value.kind === "blank" || value.kind === "invalid") return "";
    if (value.kind === "dash") return "-";
    if (signed) return (value.value < 0 ? "- " : "+ ") + formatSheetAmount(Math.abs(value.value));
    return formatSheetAmount(value.value);
  };
  const formatBlankDash = value => value?.kind === "dash" ? "" : formatValue(value);
  const formatLine = (label, value) => value ? label + " : " + value : label + " :";
  const formatBonus = item => {
    const amount = formatValue(item.value);
    const count = Number.isSafeInteger(item.count) ? item.count + " ID" : "";
    if (!amount && !count) return item.label + " :";
    if (!amount && count) return item.label + " : / " + count;
    return item.label + " : " + amount + (count ? " / " + count : "");
  };

  const totalExpenses = expenseRows.reduce((sum,item) => sum + item.value,0);

  const totalIncome = incomeRows.reduce((sum,item) => sum + item.value,0);

  // Keep exactly one space before and after each colon, like Happybet.
  // Do not pad labels to align columns; this keeps BW NXS compact and consistent.
  function alignBwBlock(block) {
    return block.map(line => {
      const match = String(line).match(/^(.*?)\s*:\s*(.*)$/);
      return match
        ? match[1].trim() + " : " + match[2].trim()
        : line;
    });
  }

  const stockBlock = alignBwBlock([
    formatLine("STOCK", sheetStock.kind === "number" ? formatSheetAmount(sheetStock.value) : ""),
    ...balanceDefs.map(([key,label]) => formatLine(label,formatValue(balances[key])))
  ]);
  const transactionBlock = alignBwBlock(
    transactionDefs.slice(0,6).map(([label]) => formatLine(label,formatValue(transactions[label])))
  );
  const ttLpBlock = alignBwBlock([
    formatLine("TT",formatValue(transactions.TT,true)),
    formatLine("LP",formatValue(transactions.LP,true))
  ]);
  const bonusBlock = alignBwBlock(bonuses.map(formatBonus));
  const ttlBlock = alignBwBlock([
    formatLine("TTL DP",formatValue(postExpenseValues["TTL DP"])),
    formatLine("TTL WD",formatValue(postExpenseValues["TTL WD"]))
  ]);
  const differenceBlock = alignBwBlock([
    formatLine("SELISIH",formatBlankDash(postExpenseValues.SELISIH)),
    formatLine("CROSS",formatBlankDash(postExpenseValues.CROSS))
  ]);
  const expenseBlock = alignBwBlock([
    ...expenseRows.map(item => formatLine(item.label,formatSheetAmount(item.value))),
    formatLine("TOTAL",formatSheetAmount(totalExpenses))
  ]);
  const incomeBlock = alignBwBlock([
    ...incomeRows.map(item => formatLine(item.label,formatSheetAmount(item.value))),
    formatLine("TOTAL",formatSheetAmount(totalIncome))
  ]);

  const output = [
    "BW NXS",
    date || "",
    "----------",
    ...stockBlock,
    "",
    ...transactionBlock,
    "",
    ...ttLpBlock,
    "",
    ...bonusBlock,
    "",
    ...ttlBlock,
    "",
    ...differenceBlock,
    "",
    "UANG KELUAR :",
    ...expenseBlock.slice(0, expenseRows.length),
    "",
    expenseBlock[expenseBlock.length - 1],
    "",
    "UANG MASUK :",
    ...incomeBlock.slice(0, incomeRows.length),
    "",
    incomeBlock[incomeBlock.length - 1]
  ];
  return {
    date, output:output.join("\n"), errors, warnings:[],
    balances, calculatedStock, sheetStock, transactions, bonuses,
    expenseRows, totalExpenses, injectValue, totalIncome
  };
}

function isBwNxsActiveNote() {
  return /^\s*BW\s+NXS\b/i.test(editor.value || "");
}

function setBwNxsImportStatus(message = "", type = "info") {
  if (!bwNxsImportStatus) return;
  bwNxsImportStatus.textContent = message;
  bwNxsImportStatus.className = "auth-status " + (message ? type : "");
}

function openBwNxsImport() {
  bwNxsImportInput.value = "";
  renderBwNxsImportPreview();
  setBwNxsImportStatus(
    isBwNxsActiveNote()
      ? "Tempel seluruh tabel Google Sheets untuk membuat hasil BW NXS."
      : "Buka catatan BW NXS terlebih dahulu. Baris pertama catatan harus bertuliskan BW NXS.",
    isBwNxsActiveNote() ? "success" : "error"
  );
  bwNxsImportModal.classList.add("show");
  bwNxsImportModal.setAttribute("aria-hidden","false");
  bwNxsImportInput.focus();
}

function closeBwNxsImport() {
  bwNxsImportModal.classList.remove("show");
  bwNxsImportModal.setAttribute("aria-hidden","true");
}

function renderBwNxsImportPreview() {
  const raw = bwNxsImportInput.value.trim();
  bwNxsImportPreview.replaceChildren();
  bwNxsImportPlan = null;
  applyBwNxsImportBtn.disabled = true;

  if (!raw) {
    const empty = document.createElement("div");
    empty.className = "sheet-preview-empty";
    empty.textContent = "Preview hasil BW NXS akan muncul setelah data ditempel.";
    bwNxsImportPreview.appendChild(empty);
    return;
  }

  const plan = parseBwNxsImport(raw);
  bwNxsImportPlan = plan;
  const output = document.createElement("pre");
  output.className = "bw-nxs-preview-output";
  output.textContent = plan.output;
  bwNxsImportPreview.appendChild(output);

  if (plan.errors.length) {
    const warning = document.createElement("div");
    warning.className = "sheet-preview-warning";
    warning.textContent = "Import belum aman diterapkan: " + plan.errors.join(" ");
    bwNxsImportPreview.appendChild(warning);
  }

  const isBwNxs = isBwNxsActiveNote();
  if (!isBwNxs) {
    const warning = document.createElement("div");
    warning.className = "sheet-preview-warning";
    warning.textContent = "Buka catatan BW NXS terlebih dahulu. Hasil tidak akan diterapkan ke tab lain.";
    bwNxsImportPreview.appendChild(warning);
  }

  setBwNxsImportStatus(
    plan.errors.length
      ? "Periksa data sumber. Import belum bisa diterapkan."
      : (isBwNxs ? "Preview siap. Periksa hasil sebelum menerapkan." : "Tab BW NXS belum aktif."),
    plan.errors.length || !isBwNxs ? "error" : "success"
  );
  applyBwNxsImportBtn.disabled = !isBwNxs || plan.errors.length > 0;
}

async function readBwNxsClipboard() {
  if (!navigator.clipboard || !navigator.clipboard.readText) {
    setBwNxsImportStatus("Browser tidak mengizinkan baca clipboard. Klik kotak data lalu tekan Ctrl + V.","error");
    bwNxsImportInput.focus();
    return;
  }
  try {
    const clipboardText = await navigator.clipboard.readText();
    if (!clipboardText.trim()) {
      setBwNxsImportStatus("Clipboard kosong. Salin tabel Google Sheets dahulu, lalu tekan Ctrl + V.","error");
      bwNxsImportInput.focus();
      return;
    }
    bwNxsImportInput.value = clipboardText;
    renderBwNxsImportPreview();
    setBwNxsImportStatus("Clipboard berhasil dibaca. Periksa preview sebelum menerapkan.","success");
  } catch (error) {
    console.warn("Clipboard read blocked:",error);
    setBwNxsImportStatus("Akses clipboard ditolak browser. Klik kotak data lalu tekan Ctrl + V.","error");
    bwNxsImportInput.focus();
  }
}

function applyBwNxsImport() {
  if (!bwNxsImportPlan) renderBwNxsImportPreview();
  const plan = bwNxsImportPlan;
  if (!plan || plan.errors.length || applyBwNxsImportBtn.disabled) {
    setBwNxsImportStatus("Belum ada data BW NXS yang aman untuk diterapkan. Periksa preview.","error");
    return;
  }
  if (!isBwNxsActiveNote()) {
    setBwNxsImportStatus("Buka catatan BW NXS terlebih dahulu. Tab lain tidak diubah.","error");
    return;
  }
  editor.value = plan.output;
  editor.dispatchEvent(new Event("input",{bubbles:true}));
  closeBwNxsImport();
  showToast("Import BW NXS berhasil");
}


/* ===== HB NXS IMPORT (separate from SO188 and BW NXS) ===== */
function parseHbNxsImport(raw) {
  const rows = [];
  let date = null;
  const lines = String(raw || "").replace(/\r/g, "").split("\n");

  function parseHbDate(value) {
    const text = cleanSheetCell(value);
    const match = text.match(/\b(\d{1,2})[-/ ]([A-Za-z]{3,9})[-/ ](\d{2,4})\b/);
    if (!match) return null;
    const months = {
      JAN:"Jan", JANUARY:"Jan", FEB:"Feb", FEBRUARY:"Feb",
      MAR:"Mar", MARCH:"Mar", APR:"Apr", APRIL:"Apr",
      MAY:"May", JUN:"Jun", JUNE:"Jun", JUL:"Jul", JULY:"Jul",
      AUG:"Aug", AUGUST:"Aug", SEP:"Sep", SEPTEMBER:"Sep",
      OCT:"Oct", OCTOBER:"Oct", NOV:"Nov", NOVEMBER:"Nov",
      DEC:"Dec", DECEMBER:"Dec"
    };
    const month = months[match[2].toUpperCase()];
    if (!month) return null;
    const year = match[3].length === 2 ? "20" + match[3] : match[3];
    return Number(match[1]) + " " + month + " " + year;
  }

  for (const line of lines) {
    if (!line.trim()) continue;
    let cells;
    if (line.includes("\t")) cells = line.split("\t");
    else if (line.includes("|")) cells = line.split("|").slice(1,-1);
    else {
      const match = line.trim().match(/^(.+?)\s*:\s*(.*?)$/);
      cells = match ? [match[1] + " : " + match[2], ""] : [line.trim()];
    }

    const cleaned = cells.map(cleanSheetCell);
    if (!date) {
      for (const cell of cleaned) {
        date = parseHbDate(cell);
        if (date) break;
      }
    }

    const first = cleaned.findIndex(cell => cell !== "");
    if (first < 0) continue;
    const rawLabel = cleaned[first];
    const colon = rawLabel.indexOf(":");
    const label = (colon >= 0 ? rawLabel.slice(0,colon) : rawLabel).trim();
    const inline = colon >= 0 ? rawLabel.slice(colon+1).trim() : "";
    const adjacentValue = cleaned[first + 1] || "";
    const valueRaw = adjacentValue || (/\bID\b/i.test(inline) ? "" : inline);
    rows.push({label,norm:normalizeSheetLabel(label),inline,valueRaw});
  }

  const findIndex = (label,start=0,end=rows.length) => {
    const target = normalizeSheetLabel(label);
    for (let i=Math.max(0,start);i<Math.min(rows.length,end);i++) {
      if (rows[i].norm === target) return i;
    }
    return -1;
  };
  const getRow = (label,start=0,end=rows.length) => {
    const i=findIndex(label,start,end);
    return i<0?null:rows[i];
  };
  const getValue = row => parseSheetAmountInfo(row ? row.valueRaw : "");
  const errors=[];
  if (!date) errors.push("Tanggal tidak terbaca dari Google Sheets.");

  const stockIndex=findIndex("STOCK");
  if (stockIndex<0) errors.push("Baris STOCK tidak ditemukan.");

  const balanceDefs=[
    ["BR","BR"],["PT","PT"],["HP","HP"],["OR","OR"],
    ["QRIS ANDI","QRIS ANDI"],["QRIS OASIS","QRIS OASIS"],
    ["QRIS MINERAPAY","QRIS MINERAPAY"],["NEXUSPAY","NEXUSPAY"]
  ];
  const balances={};
  const balanceStart=stockIndex>=0?Math.max(0,stockIndex-9):0;
  for (const [key] of balanceDefs) {
    const row=getRow(key,balanceStart,stockIndex>=0?stockIndex:rows.length);
    const value=getValue(row);
    balances[key]=value;
    if (!row || !isUsableSheetAmount(value)) errors.push("Saldo "+key+" tidak terbaca atau tidak valid.");
  }

  const eWalletRow=getRow("E WALLET",balanceStart,stockIndex>=0?stockIndex:rows.length);
  const eWalletValue=getValue(eWalletRow);
  if (!eWalletRow || !isUsableSheetAmount(eWalletValue)) {
    errors.push("Saldo E WALLET untuk pemeriksaan STOCK tidak terbaca atau tidak valid.");
  }

  const sheetStock=getValue(getRow("STOCK"));
  let calculatedStock=0;
  const stockPartsValid=balanceDefs.every(([key])=>isUsableSheetAmount(balances[key])) && isUsableSheetAmount(eWalletValue);
  if (stockPartsValid) {
    calculatedStock=balanceDefs.reduce((sum,[key])=>sum+(balances[key].kind==="number"?balances[key].value:0),0)
      +(eWalletValue.kind==="number"?eWalletValue.value:0);
    if (!sheetStock || sheetStock.kind!=="number") errors.push("Nominal STOCK Google Sheets tidak terbaca.");
    else if (sheetStock.value!==calculatedStock) {
      errors.push("Jumlah saldo bank/provider "+formatSheetAmount(calculatedStock)+
        " berbeda dari STOCK Google Sheets "+formatSheetAmount(sheetStock.value)+".");
    }
  }

  const ttIndex=findIndex("TT",stockIndex>=0?stockIndex+1:0);
  const bonusStart=findIndex("BNS NEW MEMBER TELE 50%",ttIndex>=0?ttIndex:0);
  if (ttIndex<0) errors.push("Baris TT tidak ditemukan.");
  if (bonusStart<0) errors.push("Bagian bonus HB NXS tidak ditemukan.");

  const transactionDefs=["TT","LP","R","D","DP","WD","TTL TRS","PA"];
  const transactions={};
  const transactionEnd=bonusStart>=0?bonusStart:rows.length;
  for (const key of transactionDefs) {
    const row=getRow(key,ttIndex>=0?ttIndex:0,transactionEnd);
    const value=getValue(row);
    transactions[key]=value;
    if (!row || !isUsableSheetAmount(value)) errors.push("Baris transaksi "+key+" tidak terbaca atau tidak valid.");
  }

  const bonusLabels=[
    "BNS NEW MEMBER 100% SLOT",
    "BNS 20%",
    "BNS NEW MEMBER TELE 50%",
    "BNS RUNGKAD TELE 100%",
    "KUPON MINGGUAN",
    "TO",
    "CB",
    "REFF"
  ];
  const bonusEnd=findIndex("WD ACC LWT TGL",bonusStart>=0?bonusStart:0);
  const bonuses=[];
  for (const label of bonusLabels) {
    const row=getRow(label,bonusStart>=0?bonusStart:0,bonusEnd>=0?bonusEnd:rows.length);
    if (!row) {
      errors.push("Baris bonus "+label+" tidak ditemukan.");
      bonuses.push({label,value:{kind:"blank",value:null,raw:""},count:""});
      continue;
    }
    const countMatch=row.inline.match(/([\d.]+)\s*ID\b/i);
    const count=countMatch?countMatch[1]+" ID":"";
    const value=getValue(row);
    if (value.kind==="invalid") errors.push("Nominal bonus "+label+" tidak valid.");
    bonuses.push({label,value,count});
  }

  // TARIK KREDIT PASSIVE MEMBER is optional: on some dates the label
  // may be present without an ID count or amount, or the row may be absent.
  const passiveIndex=findIndex("TARIK KREDIT PASSIVE MEMBER",bonusStart>=0?bonusStart:0);
  const passiveRow=passiveIndex>=0?rows[passiveIndex]:null;
  const passiveValue=getValue(passiveRow);
  const passiveCountMatch=passiveRow?.inline.match(/([\d.]+)\s*ID\b/i);
  const passiveCount=passiveCountMatch?passiveCountMatch[1]+" ID":"";
  if (passiveValue.kind==="invalid") {
    errors.push("Nominal TARIK KREDIT PASSIVE MEMBER tidak valid.");
  }

  const expenseStart=findIndex("SETOR KE KAS FNC",passiveIndex>=0?passiveIndex+1:(bonusStart>=0?bonusStart:0));
  const expenseEnd=findIndex("TTL DP",expenseStart>=0?expenseStart:0);
  if (expenseStart<0) errors.push("Bagian transaksi pengeluaran/pemasukan tidak ditemukan.");
  if (expenseEnd<0) errors.push("Baris TTL DP tidak ditemukan.");

  const cashflow = collectDailyCashflowRows(
    rows,
    expenseStart >= 0 ? expenseStart : 0,
    expenseEnd >= 0 ? expenseEnd : rows.length,
    getValue,
    errors,
    "ringkasan HB NXS"
  );
  const expenseRows = cashflow.expenseRows;
  const incomeRows = cashflow.incomeRows;

  const ttlDpIndex=expenseEnd;
  const ttlWdIndex=findIndex("TTL WD",ttlDpIndex>=0?ttlDpIndex+1:0);
  const selisihIndex=findIndex("SELISIH",ttlWdIndex>=0?ttlWdIndex+1:0);
  const crossIndex=findIndex("CROSS",selisihIndex>=0?selisihIndex+1:0);
  const ttlDpValue=getValue(ttlDpIndex>=0?rows[ttlDpIndex]:null);
  const ttlWdValue=getValue(ttlWdIndex>=0?rows[ttlWdIndex]:null);
  const selisihValue=getValue(selisihIndex>=0?rows[selisihIndex]:null);
  const crossValue=getValue(crossIndex>=0?rows[crossIndex]:null);
  if (ttlDpIndex<0 || !isUsableSheetAmount(ttlDpValue)) errors.push("Nominal TTL DP tidak terbaca.");
  if (ttlWdIndex<0 || !isUsableSheetAmount(ttlWdValue)) errors.push("Nominal TTL WD tidak terbaca.");
  if (selisihIndex<0 || !isUsableSheetAmount(selisihValue)) errors.push("Baris SELISIH tidak terbaca.");
  if (crossIndex<0 || !isUsableSheetAmount(crossValue)) errors.push("Baris CROSS tidak terbaca.");

  const fmt=(value,signed=false)=>{
    if (!value || value.kind==="blank" || value.kind==="invalid") return "";
    if (value.kind==="dash") return "-";
    if (signed) return (value.value<0?"- ":"+ ")+formatSheetAmount(Math.abs(value.value));
    return formatSheetAmount(value.value);
  };
  const line=(label,value)=>label+" :"+(value!==""?" "+value:"");
  const formatBonus=item=>{
    const amount=fmt(item.value);
    if (amount && item.count) return line(item.label,amount+" / "+item.count);
    if (amount) return line(item.label,amount);
    if (item.count) return line(item.label,item.count);
    return line(item.label,"");
  };

  let passiveLine="";
  if (passiveRow && (passiveCount || passiveValue.kind==="number" || passiveValue.kind==="dash")) {
    const passiveParts=[];
    if (passiveCount) passiveParts.push(passiveCount);
    if (passiveValue.kind==="number") passiveParts.push(formatSheetAmount(passiveValue.value));
    else if (passiveValue.kind==="dash") passiveParts.push("-");
    passiveLine=line("TARIK KREDIT PASSIVE MEMBER",passiveParts.join(" / "));
  }

  const totalExpenses=expenseRows.reduce((sum,item)=>sum+item.value,0);
  const totalIncome=incomeRows.reduce((sum,item)=>sum+item.value,0);

  const output=[
    "HB NXS",
    date||"",
    "-----------",
    line("STOCK",sheetStock.kind==="number"?formatSheetAmount(sheetStock.value):""),
    ...balanceDefs.map(([key,label])=>line(label,fmt(balances[key]))),
    "",
    ...["R","D","DP","WD","TTL TRS","PA"].map(key=>line(key,fmt(transactions[key]))),
    "",
    line("TT",fmt(transactions.TT,true)),
    line("LP",fmt(transactions.LP,true)),
    "",
    ...bonuses.map(formatBonus),
    ...(passiveLine ? [passiveLine] : []),
    "",
    line("TTL DP",fmt(ttlDpValue)),
    line("TTL WD",fmt(ttlWdValue)),
    "",
    line("SELISIH",fmt(selisihValue)),
    line("CROSS",fmt(crossValue)),
    "",
    "UANG KELUAR :",
    ...expenseRows.map(item=>line(item.label,formatSheetAmount(item.value))),
    "",
    line("TOTAL",formatSheetAmount(totalExpenses)),
    "",
    "UANG MASUK :",
    ...incomeRows.map(item=>line(item.label,formatSheetAmount(item.value))),
    "",
    line("TOTAL",formatSheetAmount(totalIncome))
  ];

  return {
    date,output:output.join("\n"),errors,balances,calculatedStock,sheetStock,
    transactions,bonuses,passiveCount,passiveValue,expenseRows,incomeRows,
    totalExpenses,totalIncome
  };
}

function isHbNxsActiveNote() {
  return /^\s*HB\s+NXS\b/i.test(editor.value || "");
}

function setHbNxsImportStatus(message = "", type = "info") {
  if (!hbNxsImportStatus) return;
  hbNxsImportStatus.textContent = message;
  hbNxsImportStatus.className = "auth-status " + (message ? type : "");
}

function openHbNxsImport() {
  hbNxsImportInput.value = "";
  renderHbNxsImportPreview();
  setHbNxsImportStatus(
    isHbNxsActiveNote()
      ? "Tempel seluruh tabel Google Sheets untuk membuat hasil HB NXS."
      : "Buka catatan HB NXS terlebih dahulu. Baris pertama catatan harus bertuliskan HB NXS.",
    isHbNxsActiveNote() ? "success" : "error"
  );
  hbNxsImportModal.classList.add("show");
  hbNxsImportModal.setAttribute("aria-hidden","false");
  hbNxsImportInput.focus();
}

function closeHbNxsImport() {
  hbNxsImportModal.classList.remove("show");
  hbNxsImportModal.setAttribute("aria-hidden","true");
}

function renderHbNxsImportPreview() {
  const raw=hbNxsImportInput.value.trim();
  hbNxsImportPreview.replaceChildren();
  hbNxsImportPlan=null;
  applyHbNxsImportBtn.disabled=true;

  if (!raw) {
    const empty=document.createElement("div");
    empty.className="sheet-preview-empty";
    empty.textContent="Preview hasil HB NXS akan muncul setelah data ditempel.";
    hbNxsImportPreview.appendChild(empty);
    return;
  }

  const plan=parseHbNxsImport(raw);
  hbNxsImportPlan=plan;
  const output=document.createElement("pre");
  output.className="bw-nxs-preview-output";
  output.textContent=plan.output;
  hbNxsImportPreview.appendChild(output);

  if (plan.errors.length) {
    const warning=document.createElement("div");
    warning.className="sheet-preview-warning";
    warning.textContent="Import belum aman diterapkan: "+plan.errors.join(" ");
    hbNxsImportPreview.appendChild(warning);
  }

  const isHbNxs=isHbNxsActiveNote();
  if (!isHbNxs) {
    const warning=document.createElement("div");
    warning.className="sheet-preview-warning";
    warning.textContent="Buka catatan HB NXS terlebih dahulu. Hasil tidak akan diterapkan ke tab lain.";
    hbNxsImportPreview.appendChild(warning);
  }

  setHbNxsImportStatus(
    plan.errors.length
      ? "Periksa data sumber. Import belum bisa diterapkan."
      : (isHbNxs ? "Preview siap. Periksa hasil sebelum menerapkan." : "Tab HB NXS belum aktif."),
    plan.errors.length || !isHbNxs ? "error" : "success"
  );
  applyHbNxsImportBtn.disabled=!isHbNxs || plan.errors.length>0;
}

async function readHbNxsClipboard() {
  if (!navigator.clipboard || !navigator.clipboard.readText) {
    setHbNxsImportStatus("Browser tidak mengizinkan baca clipboard. Klik kotak data lalu tekan Ctrl + V.","error");
    hbNxsImportInput.focus();
    return;
  }
  try {
    const clipboardText=await navigator.clipboard.readText();
    if (!clipboardText.trim()) {
      setHbNxsImportStatus("Clipboard kosong. Salin tabel Google Sheets dahulu, lalu tekan Ctrl + V.","error");
      hbNxsImportInput.focus();
      return;
    }
    hbNxsImportInput.value=clipboardText;
    renderHbNxsImportPreview();
    setHbNxsImportStatus("Clipboard berhasil dibaca. Periksa preview sebelum menerapkan.","success");
  } catch (error) {
    console.warn("Clipboard read blocked:",error);
    setHbNxsImportStatus("Akses clipboard ditolak browser. Klik kotak data lalu tekan Ctrl + V.","error");
    hbNxsImportInput.focus();
  }
}

function applyHbNxsImport() {
  if (!hbNxsImportPlan) renderHbNxsImportPreview();
  const plan=hbNxsImportPlan;
  if (!plan || plan.errors.length || applyHbNxsImportBtn.disabled) {
    setHbNxsImportStatus("Belum ada data HB NXS yang aman untuk diterapkan. Periksa preview.","error");
    return;
  }
  if (!isHbNxsActiveNote()) {
    setHbNxsImportStatus("Buka catatan HB NXS terlebih dahulu. Tab lain tidak diubah.","error");
    return;
  }
  editor.value=plan.output;
  editor.dispatchEvent(new Event("input",{bubbles:true}));
  closeHbNxsImport();
  showToast("Import HB NXS berhasil");
}

/* ===== EVENTS ===== */
document.querySelectorAll(".menu-btn").forEach(btn => {
  btn.addEventListener("click", e => {
    e.stopPropagation();
    const parent = btn.closest(".menu");
    const wasOpen = parent.classList.contains("open");
    closeMenus();
    if (!wasOpen) parent.classList.add("open");
  });
});

document.querySelectorAll(".dropdown").forEach(d => d.addEventListener("click", e => e.stopPropagation()));
document.addEventListener("click", closeMenus);

editor.addEventListener("input", () => {
  syncEditorTypography();
  saveActiveEditorState();
  updateStats();
  updateSaveStatus();
  scheduleAutosave();
  renderTabs();
  if (findbar.classList.contains("show")) refreshFind();
});

editor.addEventListener("click", updateStats);
editor.addEventListener("keyup", updateStats);
editor.addEventListener("select", updateStats);

newTabBtn.addEventListener("click", newDocument);
document.getElementById("newBtn").addEventListener("click", newDocument);
document.getElementById("toolbarNew").addEventListener("click", newDocument);

document.getElementById("openBtn").addEventListener("click", openFile);
document.getElementById("toolbarOpen").addEventListener("click", openFile);

document.getElementById("saveBtn").addEventListener("click", saveFile);
document.getElementById("toolbarSave").addEventListener("click", saveFile);
document.getElementById("saveAsBtn").addEventListener("click", saveAs);

document.getElementById("undoBtn").addEventListener("click", () => execEdit("undo"));
document.getElementById("toolbarUndo").addEventListener("click", () => execEdit("undo"));
document.getElementById("redoBtn").addEventListener("click", () => execEdit("redo"));
document.getElementById("toolbarRedo").addEventListener("click", () => execEdit("redo"));

document.getElementById("selectAllBtn").addEventListener("click", () => {
  editor.focus();
  editor.select();
});

document.getElementById("findMenuBtn").addEventListener("click", openFind);
document.getElementById("toolbarFind").addEventListener("click", openFind);
document.getElementById("closeFind").addEventListener("click", closeFind);
document.getElementById("findPrev").addEventListener("click", () => moveFind(-1));
document.getElementById("findNext").addEventListener("click", () => moveFind(1));
findInput.addEventListener("input", refreshFind);
findInput.addEventListener("keydown", e => {
  if (e.key === "Enter") {
    e.preventDefault();
    moveFind(e.shiftKey ? -1 : 1);
  } else if (e.key === "Escape") closeFind();
});

fontSelect.addEventListener("change", () => setFont(fontSelect.value));
document.getElementById("fontMinus").addEventListener("click", () => setFontSize(fontSize - 1));
document.getElementById("fontPlus").addEventListener("click", () => setFontSize(fontSize + 1));
document.getElementById("resetZoomBtn").addEventListener("click", () => setFontSize(16));
wrapToggle.addEventListener("change", () => setWrap(wrapToggle.checked));
document.getElementById("focusBtn").addEventListener("click", toggleFocus);

copyAllBtn.addEventListener("click", copyActiveTabContent);

importSheetsBtn.addEventListener("click", openSheetImport);
closeSheetImportBtn.addEventListener("click", closeSheetImport);
cancelSheetImportBtn.addEventListener("click", closeSheetImport);
sheetImportModal.addEventListener("click", e => {
  if (e.target === sheetImportModal) closeSheetImport();
});
sheetImportInput.addEventListener("input", renderSheetImportPreview);
pasteSheetClipboardBtn.addEventListener("click", readSheetClipboard);
applySheetImportBtn.addEventListener("click", applySheetImport);
bwNxsImportBtn.addEventListener("click",openBwNxsImport);
closeBwNxsImportBtn.addEventListener("click",closeBwNxsImport);
cancelBwNxsImportBtn.addEventListener("click",closeBwNxsImport);
bwNxsImportModal.addEventListener("click",e => {
  if (e.target === bwNxsImportModal) closeBwNxsImport();
});
bwNxsImportInput.addEventListener("input",renderBwNxsImportPreview);
pasteBwNxsClipboardBtn.addEventListener("click",readBwNxsClipboard);
applyBwNxsImportBtn.addEventListener("click",applyBwNxsImport);
hbNxsImportBtn.addEventListener("click",openHbNxsImport);
closeHbNxsImportBtn.addEventListener("click",closeHbNxsImport);
cancelHbNxsImportBtn.addEventListener("click",closeHbNxsImport);
hbNxsImportModal.addEventListener("click",e => {
  if (e.target === hbNxsImportModal) closeHbNxsImport();
});
hbNxsImportInput.addEventListener("input",renderHbNxsImportPreview);
pasteHbNxsClipboardBtn.addEventListener("click",readHbNxsClipboard);
applyHbNxsImportBtn.addEventListener("click",applyHbNxsImport);

libraryBtn.addEventListener("click", openLibrary);
closeLibraryBtn.addEventListener("click", closeLibrary);
drawerBackdrop.addEventListener("click", closeLibrary);
librarySearch.addEventListener("input", renderLibrary);
libraryNewBtn.addEventListener("click", () => {
  newDocument();
  closeLibrary();
});

cloudBtn.addEventListener("click", openCloud);
closeCloudModal.addEventListener("click", closeCloud);
cloudModal.addEventListener("click", e => {
  if (e.target === cloudModal) closeCloud();
});
signInBtn.addEventListener("click", signIn);
forgotPasswordBtn.addEventListener("click", sendPasswordReset);
updatePasswordBtn.addEventListener("click", updateRecoveredPassword);
changePasswordBtn.addEventListener("click", openChangePassword);
cancelChangePasswordBtn.addEventListener("click", closeChangePassword);
saveAccountPasswordBtn.addEventListener("click", saveAccountPassword);
confirmAccountPassword.addEventListener("keydown", e => {
  if (e.key === "Enter") {
    e.preventDefault();
    saveAccountPassword();
  }
});
confirmNewPassword.addEventListener("keydown", e => {
  if (e.key === "Enter") {
    e.preventDefault();
    updateRecoveredPassword();
  }
});
authPassword.addEventListener("keydown", e => {
  if (e.key === "Enter") {
    e.preventDefault();
    signIn();
  }
});
signUpBtn.addEventListener("click", signUp);
signOutBtn.addEventListener("click", signOut);
syncNowBtn.addEventListener("click", syncAll);

document.addEventListener("keydown", e => {
  const ctrl = e.ctrlKey || e.metaKey;

  if (ctrl && e.key.toLowerCase() === "n") {
    e.preventDefault();
    newDocument();
  }
  if (ctrl && e.key.toLowerCase() === "o") {
    e.preventDefault();
    openFile();
  }
  if (ctrl && e.key.toLowerCase() === "s") {
    e.preventDefault();
    if (e.shiftKey) saveAs();
    else saveFile();
  }
  if (ctrl && e.key.toLowerCase() === "f") {
    e.preventDefault();
    openFind();
  }
  if (ctrl && e.shiftKey && e.key.toLowerCase() === "c") {
    e.preventDefault();
    copyActiveTabContent();
  }
  if (ctrl && e.key.toLowerCase() === "w") {
    e.preventDefault();
    if (activeNoteId) closeTab(activeNoteId);
  }
  if (ctrl && e.key === "Tab") {
    e.preventDefault();
    const open = getOpenNotes();
    if (open.length > 1) {
      const i = open.findIndex(n => n.id === activeNoteId);
      const next = e.shiftKey
        ? (i - 1 + open.length) % open.length
        : (i + 1) % open.length;
      switchNote(open[next].id);
    }
  }
  if (e.key === "F11") {
    e.preventDefault();
    toggleFocus();
  }
  if (e.key === "Escape") {
    if (libraryDrawer.classList.contains("show")) closeLibrary();
    if (cloudModal.classList.contains("show")) closeCloud();
    if (sheetImportModal.classList.contains("show")) closeSheetImport();
    if (bwNxsImportModal.classList.contains("show")) closeBwNxsImport();
    if (hbNxsImportModal.classList.contains("show")) closeHbNxsImport();
  }
});

window.addEventListener("beforeunload", () => {
  saveActiveEditorState();
  persistLocal();
});

/* ===== MIGRATION / INIT ===== */
function migrateOldTabsOnce() {
  if (localStorage.getItem(STORAGE.migratedV12)) return;

  const keys = ["project22_v7_tabs"];
  for (const key of keys) {
    const raw = localStorage.getItem(key);
    if (!raw) continue;

    try {
      const old = JSON.parse(raw);
      if (Array.isArray(old) && old.length && !notes.length) {
        notes = old.map(t => ({
          id: t.id || uid(),
          cloudId: null,
          filename: normalizeFileName(t.filename || "Untitled"),
          content: t.content || "",
          savedSnapshot: typeof t.savedSnapshot === "string" ? t.savedSnapshot : (t.content || ""),
          open: true,
          createdAt: nowIso(),
          updatedAt: nowIso()
        }));
      }
    } catch {}
  }

  localStorage.setItem(STORAGE.migratedV12, "1");
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE.notes);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) notes = parsed;
    }
  } catch {}

  migrateOldTabsOnce();

  // Do not seed a blank "Untitled" note on startup.
  // Cloud notes are fetched by initSupabase() after the local state is loaded.
  const storedActive = localStorage.getItem(STORAGE.active);
  activeNoteId = notes.some(n => n.id === storedActive)
    ? storedActive
    : (getOpenNotes()[0]?.id || notes[0]?.id || null);

  const font = localStorage.getItem(STORAGE.font) || "system";
  const size = parseInt(localStorage.getItem(STORAGE.size) || "16", 10);
  const wrap = localStorage.getItem(STORAGE.wrap);

  document.body.classList.add("dark");
  document.getElementById("themeIcon").textContent = "☾";
  setFont(font);
  setFontSize(Number.isFinite(size) ? size : 16);
  setWrap(wrap === null ? true : wrap === "true");

  persistLocal();
  renderTabs();
  renderLibrary();
  loadActiveNote();
  initSupabase();
}

loadState();
