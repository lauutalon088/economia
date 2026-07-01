const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const fs = require("fs");

// Crear carpeta database si no existe
const databaseFolder = path.join(__dirname, "../database");

if (!fs.existsSync(databaseFolder)) {
    fs.mkdirSync(databaseFolder);
}

// Ruta de la base de datos
const dbPath = path.join(databaseFolder, "finanzas.db");

// Abrir o crear la base de datos
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error("Error al abrir la base de datos:", err.message);
    } else {
        console.log("Base de datos conectada.");
    }
});

// Crear tabla si no existe
db.serialize(() => {
    db.run(`
        CREATE TABLE IF NOT EXISTS movimientos (

        id INTEGER PRIMARY KEY AUTOINCREMENT,

        fecha TEXT NOT NULL,

        tipo TEXT NOT NULL,

        cuentaOrigen TEXT,

        cuentaDestino TEXT,

        monto REAL NOT NULL,

        motivo TEXT NOT NULL,

        cerrado INTEGER DEFAULT 0

        )
    `);
    db.all("PRAGMA table_info(movimientos)", [], (err, columnas) => {

    if (err) return;

    const existe = columnas.some(c => c.name === "cerrado");

    if (!existe) {

        db.run("ALTER TABLE movimientos ADD COLUMN cerrado INTEGER DEFAULT 0");

    }

    });
});

module.exports = db;