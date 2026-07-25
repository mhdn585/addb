const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const sqlite3 = require('sqlite3').verbose();

function getDbDir() {
  return path.join(app.getPath('userData'), 'databases');
}
let mainWindow = null;

function ensureDbDir() {
  const dir = getDbDir();
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    backgroundColor: '#1e1e1e',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  });

  mainWindow.setMenuBarVisibility(false);
  mainWindow.loadFile(path.join(__dirname, 'src', 'index.html'));
}

app.disableHardwareAcceleration();

app.whenReady().then(() => {
  ensureDbDir();
  createWindow();
  registerIpcHandlers();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

function dbPath(name) {
  const safe = path.basename(name);
  if (!safe.endsWith('.sqlite') && !safe.endsWith('.db')) {
    return path.join(getDbDir(), safe + '.sqlite');
  }
  return path.join(getDbDir(), safe);
}

function openDb(name) {
  return new Promise((resolve, reject) => {
    const db = new sqlite3.Database(dbPath(name), (err) => {
      if (err) reject(err);
      else resolve(db);
    });
  });
}

function run(db, sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
}

function all(db, sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

function closeDb(db) {
  return new Promise((resolve) => db.close(() => resolve()));
}

const VALID_TYPES = ['INTEGER', 'REAL', 'TEXT', 'BOOLEAN', 'LIBRE'];

const SQLITE_TYPE = {
  INTEGER: 'INTEGER',
  REAL: 'REAL',
  TEXT: 'TEXT',
  BOOLEAN: 'INTEGER',
  LIBRE: 'BLOB'
};

function validateValue(value, declaredType) {
  if (declaredType === 'LIBRE') return { ok: true, stored: value };
  if (value === null || value === undefined || value === '') {
    return { ok: true, stored: null };
  }
  if (declaredType === 'INTEGER') {
    if (!/^-?\d+$/.test(String(value).trim())) {
      return { ok: false, error: 'Se esperaba un numero entero.' };
    }
    return { ok: true, stored: parseInt(String(value).trim(), 10) };
  }
  if (declaredType === 'REAL') {
    if (!/^-?\d+(\.\d+)?$/.test(String(value).trim())) {
      return { ok: false, error: 'Se esperaba un numero flotante.' };
    }
    return { ok: true, stored: parseFloat(String(value).trim()) };
  }
  if (declaredType === 'TEXT') {
    return { ok: true, stored: String(value) };
  }
  if (declaredType === 'BOOLEAN') {
    const v = String(value).trim().toLowerCase();
    if (v === 'true' || v === '1' || v === 'verdadero') return { ok: true, stored: 1 };
    if (v === 'false' || v === '0' || v === 'falso') return { ok: true, stored: 0 };
    return { ok: false, error: 'Se esperaba true o false.' };
  }
  return { ok: false, error: 'Tipo no reconocido.' };
}

async function getMeta(db, tableName) {
  const rows = await all(db, 'SELECT col_name, col_type FROM _meta WHERE table_name = ?', [tableName]);
  return rows;
}

async function ensureMetaTable(db) {
  await run(db, `CREATE TABLE IF NOT EXISTS _meta (
    table_name TEXT NOT NULL,
    col_name TEXT NOT NULL,
    col_order INTEGER NOT NULL,
    col_type TEXT NOT NULL,
    PRIMARY KEY (table_name, col_name)
  )`);
}

function escapeIdent(name) {
  return '"' + String(name).replace(/"/g, '""') + '"';
}

async function registerRowMeta(db, tableName, columns) {
  await ensureMetaTable(db);
  await run(db, 'DELETE FROM _meta WHERE table_name = ?', [tableName]);
  for (let i = 0; i < columns.length; i++) {
    await run(db, 'INSERT INTO _meta (table_name, col_name, col_order, col_type) VALUES (?, ?, ?, ?)',
      [tableName, columns[i].name, i, columns[i].type]);
  }
}

async function validateRow(db, tableName, rowData) {
  const meta = await getMeta(db, tableName);
  const result = {};
  for (const m of meta) {
    const val = rowData[m.col_name];
    const v = validateValue(val, m.col_type);
    if (!v.ok) {
      throw new Error(`Columna "${m.col_name}": ${v.error}`);
    }
    result[m.col_name] = v.stored;
  }
  return result;
}

function registerIpcHandlers() {
  ipcMain.handle('db:list', async () => {
    ensureDbDir();
    const dir = getDbDir();
    const files = fs.readdirSync(dir).filter(f => f.endsWith('.sqlite') || f.endsWith('.db'));
    return files.map(f => {
      const full = path.join(dir, f);
      const stat = fs.statSync(full);
      return { name: f, size: stat.size, mtime: stat.mtime };
    });
  });

  ipcMain.handle('db:create', async (evt, name) => {
    if (!name || !/^[a-zA-Z0-9_\-]+$/.test(name)) {
      throw new Error('Nombre de base de datos invalido. Use letras, numeros, guion o guion bajo.');
    }
    const p = dbPath(name);
    if (fs.existsSync(p)) throw new Error('Ya existe una base de datos con ese nombre.');
    const db = await openDb(name);
    await ensureMetaTable(db);
    await closeDb(db);
    return { ok: true, name };
  });

  ipcMain.handle('db:delete', async (evt, name) => {
    const p = dbPath(name);
    if (!fs.existsSync(p)) throw new Error('La base de datos no existe.');
    fs.unlinkSync(p);
    return { ok: true };
  });

  ipcMain.handle('table:list', async (evt, dbName) => {
    const db = await openDb(dbName);
    try {
      const rows = await all(db, "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name != '_meta' ORDER BY name");
      const result = [];
      for (const r of rows) {
        const info = await all(db, `PRAGMA table_info(${escapeIdent(r.name)})`);
        const meta = await all(db, 'SELECT col_name, col_type, col_order FROM _meta WHERE table_name = ? ORDER BY col_order', [r.name]);
        const countRow = await all(db, `SELECT COUNT(*) as c FROM ${escapeIdent(r.name)}`);
        result.push({
          name: r.name,
          columns: info.map(c => c.name),
          types: meta,
          rowCount: countRow[0].c
        });
      }
      return result;
    } finally {
      await closeDb(db);
    }
  });

  ipcMain.handle('table:create', async (evt, dbName, tableName, columns) => {
    if (!tableName || !/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(tableName)) {
      throw new Error('Nombre de tabla invalido. Debe iniciar con letra o guion bajo y contener solo letras, numeros y guion bajo.');
    }
    if (!Array.isArray(columns) || columns.length === 0) {
      throw new Error('Debe definir al menos una columna.');
    }
    for (const c of columns) {
      if (!c.name || !/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(c.name)) {
        throw new Error(`Nombre de columna invalido: "${c.name}".`);
      }
      if (!VALID_TYPES.includes(c.type)) {
        throw new Error(`Tipo invalido para la columna "${c.name}": ${c.type}.`);
      }
    }

    const db = await openDb(dbName);
    try {
      const exists = await all(db, "SELECT name FROM sqlite_master WHERE type='table' AND name=?", [tableName]);
      if (exists.length > 0) throw new Error('Ya existe una tabla con ese nombre.');

      const defs = columns.map(c => `${escapeIdent(c.name)} ${SQLITE_TYPE[c.type]}`).join(', ');
      const sql = `CREATE TABLE ${escapeIdent(tableName)} (id INTEGER PRIMARY KEY AUTOINCREMENT, ${defs})`;
      await run(db, sql);
      await ensureMetaTable(db);
      await registerRowMeta(db, tableName, columns);
      return { ok: true };
    } finally {
      await closeDb(db);
    }
  });

  ipcMain.handle('table:drop', async (evt, dbName, tableName) => {
    const db = await openDb(dbName);
    try {
      await run(db, `DROP TABLE IF EXISTS ${escapeIdent(tableName)}`);
      await run(db, 'DELETE FROM _meta WHERE table_name = ?', [tableName]);
      return { ok: true };
    } finally {
      await closeDb(db);
    }
  });

  ipcMain.handle('record:select', async (evt, dbName, tableName) => {
    const db = await openDb(dbName);
    try {
      const meta = await getMeta(db, tableName);
      const cols = meta.map(m => escapeIdent(m.col_name)).join(', ');
      const rows = await all(db, `SELECT id, ${cols} FROM ${escapeIdent(tableName)} ORDER BY id`);
      return { columns: meta.map(m => ({ name: m.col_name, type: m.col_type })), rows };
    } finally {
      await closeDb(db);
    }
  });

  ipcMain.handle('record:insert', async (evt, dbName, tableName, rowData) => {
    const db = await openDb(dbName);
    try {
      const validated = await validateRow(db, tableName, rowData);
      const cols = Object.keys(validated).map(escapeIdent).join(', ');
      const placeholders = Object.keys(validated).map(() => '?').join(', ');
      const vals = Object.keys(validated).map(k => validated[k]);
      const res = await run(db, `INSERT INTO ${escapeIdent(tableName)} (${cols}) VALUES (${placeholders})`, vals);
      return { ok: true, id: res.lastID };
    } finally {
      await closeDb(db);
    }
  });

  ipcMain.handle('record:update', async (evt, dbName, tableName, id, rowData) => {
    const db = await openDb(dbName);
    try {
      const validated = await validateRow(db, tableName, rowData);
      const sets = Object.keys(validated).map(k => `${escapeIdent(k)} = ?`).join(', ');
      const vals = Object.keys(validated).map(k => validated[k]);
      vals.push(id);
      await run(db, `UPDATE ${escapeIdent(tableName)} SET ${sets} WHERE id = ?`, vals);
      return { ok: true };
    } finally {
      await closeDb(db);
    }
  });

  ipcMain.handle('record:delete', async (evt, dbName, tableName, id) => {
    const db = await openDb(dbName);
    try {
      await run(db, `DELETE FROM ${escapeIdent(tableName)} WHERE id = ?`, [id]);
      return { ok: true };
    } finally {
      await closeDb(db);
    }
  });

  ipcMain.handle('db:dir', async () => {
    ensureDbDir();
    return getDbDir();
  });
}
