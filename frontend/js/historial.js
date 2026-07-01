async function cargarHistorial() {

    const movimientos = await obtenerMovimientos();

    const tbody = document.querySelector("#tablaHistorial tbody");
    tbody.innerHTML = "";

    if (movimientos.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" class="text-center text-muted">No hay movimientos cargados.</td></tr>`;
        return;
    }

    movimientos.forEach(m => {
        tbody.innerHTML += `
        <tr id="fila-${m.id}">
        <td>${new Date(m.fecha).toLocaleDateString()}</td>
        <td>${m.tipo}</td>
        <td>${m.cuentaOrigen || "-"}</td>
        <td>${m.cuentaDestino || "-"}</td>
        <td>$${m.monto.toLocaleString()}</td>
        <td>${m.motivo}</td>
        <td>
            <button class="btn btn-sm btn-outline-danger" onclick="borrarMovimiento(${m.id})">
                <i class="bi bi-trash"></i>
            </button>
        </td>
        </tr>
        `;
    });

}

async function borrarMovimiento(id) {

    const confirmar = confirm("¿Seguro que querés eliminar este movimiento? Esta acción no se puede deshacer.");

    if (!confirmar) {
        return;
    }

    await eliminarMovimiento(id);

    cargarHistorial();

}

cargarHistorial();
