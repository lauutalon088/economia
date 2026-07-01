function actualizarFormulario() {

    const tipoSeleccionado = tipo.value;

    const grupoDestino = document.getElementById("grupoDestino");

    if (tipoSeleccionado === "Cambio") {

        grupoDestino.style.display = "block";

    } else {

        grupoDestino.style.display = "none";

    }

}
tipo.addEventListener("change", actualizarFormulario);
async function cargarMovimientos(){

    const respuesta=await fetch("/api/movimientos");

    const movimientos=await respuesta.json();

    const tbody=document.querySelector("#tablaMovimientos tbody");

    tbody.innerHTML="";

    movimientos.forEach(m=>{

        tbody.innerHTML+=`

        <tr>

        <td>${new Date(m.fecha).toLocaleDateString()}</td>

        <td>${m.tipo}</td>

        <td>${m.cuentaOrigen}</td>

        <td>${m.cuentaDestino}</td>

        <td>$${m.monto.toLocaleString()}</td>

        <td>${m.motivo}</td>

        </tr>

        `;

    });

}

document
.getElementById("formMovimiento")
.addEventListener("submit",async e=>{

    e.preventDefault();

    const datos = {

        fecha: new Date().toISOString(),

        tipo: tipo.value,

        cuentaOrigen: cuentaOrigen.value,

        cuentaDestino: "",

        monto: Number(monto.value),

        motivo: motivo.value

    };

    if (datos.tipo === "Cambio") {

        datos.cuentaDestino = cuentaDestino.value;

    }

    const r=await guardarMovimiento(datos);

    alert(r.mensaje);

    document.getElementById("formMovimiento").reset();

    bootstrap.Modal.getInstance(
        document.getElementById("modalMovimiento")
    ).hide();

    cargarMovimientos();

});

async function actualizarDashboard(){

    const resumen = await obtenerResumen();

    saldoTotal.innerHTML="$"+resumen.saldoTotal.toLocaleString();

    saldoEfectivo.innerHTML="$"+resumen.efectivo.toLocaleString();

    saldoMP.innerHTML="$"+resumen.mercadoPago.toLocaleString();

    saldoBroker.innerHTML="$"+resumen.broker.toLocaleString();

}

async function abrirCierreMensual() {

    const ahora = new Date();
    const mes = ahora.getMonth() + 1;
    const anio = ahora.getFullYear();

    const datos = await obtenerCierreMensual(mes, anio);

    const nombresMes = [
        "Enero","Febrero","Marzo","Abril","Mayo","Junio",
        "Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"
    ];

    document.getElementById("tituloCierre").innerHTML =
        "Cierre de " + nombresMes[datos.mes - 1] + " " + datos.anio;

    document.getElementById("cierreIngresos").innerHTML =
        "$" + datos.totalIngresos.toLocaleString();

    document.getElementById("cierreGastos").innerHTML =
        "$" + datos.totalGastos.toLocaleString();

    document.getElementById("cierreBalance").innerHTML =
        "$" + datos.balance.toLocaleString();

    document.getElementById("cierreCantidad").innerHTML =
        datos.cantidadMovimientos + " movimientos registrados este mes.";

    llenarListaMotivos("listaIngresosMotivo", datos.porMotivoIngreso, "Sin ingresos este mes.");
    llenarListaMotivos("listaGastosMotivo", datos.porMotivoGasto, "Sin gastos este mes.");
    llenarListaMotivos("listaBrokerMotivo", datos.porMotivoBroker, "Sin movimientos de broker este mes.");

}

function llenarListaMotivos(idLista, objetoMotivos, mensajeVacio) {

    const lista = document.getElementById(idLista);
    lista.innerHTML = "";

    const motivos = Object.keys(objetoMotivos);

    if (motivos.length === 0) {
        lista.innerHTML = `<li class="list-group-item text-muted">${mensajeVacio}</li>`;
        return;
    }

    motivos.forEach(motivo => {
        lista.innerHTML += `
        <li class="list-group-item d-flex justify-content-between">
        <span>${motivo}</span>
        <strong>$${objetoMotivos[motivo].toLocaleString()}</strong>
        </li>
        `;
    });

}

cargarMovimientos();

actualizarFormulario();

actualizarDashboard();