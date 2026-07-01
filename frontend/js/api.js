// Todas las rutas son RELATIVAS (sin "http://localhost:5000").
// Esto es clave para poder usar la app desde el celular: si pusiéramos
// "localhost", el celular buscaría el servidor en SU PROPIA memoria,
// no en la PC. Al usar rutas relativas, el navegador automáticamente
// las completa con la dirección que se usó para entrar (la IP de la PC).

const API = "/api/movimientos";

async function guardarMovimiento(datos){

    const respuesta = await fetch(API,{

        method:"POST",

        headers:{
            "Content-Type":"application/json"
        },

        body:JSON.stringify(datos)

    });

    return await respuesta.json();

}

async function obtenerResumen(){

    const r = await fetch(API + "/resumen");

    return await r.json();

}

async function obtenerMovimientos(){

    const r = await fetch(API);

    return await r.json();

}

async function eliminarMovimiento(id){

    const r = await fetch(API + "/" + id, {
        method: "DELETE"
    });

    return await r.json();

}

async function obtenerCierreMensual(mes, anio){

    const r = await fetch(API + "/cierre?mes=" + mes + "&anio=" + anio);

    return await r.json();

}
