const express = require("express");
const path = require("path");
const os = require("os");

const app = express();

const PORT = process.env.PORT || 5000;
// Busca la IP local (de la red WiFi) para mostrarla al iniciar
function obtenerIPLocal() {
    const interfaces = os.networkInterfaces();
    for (const nombre in interfaces) {
        for (const datos of interfaces[nombre]) {
            if (datos.family === "IPv4" && !datos.internal) {
                return datos.address;
            }
        }
    }
    return "127.0.0.1";
}

const db = require("./database");

const movimientosRoutes = require("./routes/movimientos");

// Archivos públicos
app.use(express.static(path.join(__dirname, "../frontend")));

app.use(express.json());

app.use("/api/movimientos", movimientosRoutes);

// Página principal
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "../frontend", "index.html"));
});

// Iniciar servidor (0.0.0.0 = escucha en toda la red, no solo en la PC)
app.listen(PORT, "0.0.0.0", () => {
    const ip = obtenerIPLocal();
    console.log(`Servidor iniciado.`);
    console.log(`- En esta PC:        http://localhost:${PORT}`);
    console.log(`- Desde el celular:  http://${ip}:${PORT}  (debe estar en la misma WiFi)`);
});