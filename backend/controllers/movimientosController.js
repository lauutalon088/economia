const db = require("../database");

exports.obtenerMovimientos = (req,res)=>{

    db.all(

        "SELECT * FROM movimientos ORDER BY id DESC",

        [],

        (err,rows)=>{

            if(err){

                return res.status(500).json(err);

            }

            res.json(rows);

        }

    );

};

exports.obtenerResumen = (req, res) => {

    db.all("SELECT * FROM movimientos", [], (err, rows) => {

        if (err) {

            return res.status(500).json(err);

        }

        const saldos = { "Efectivo": 0, "Mercado Pago": 0, "Broker": 0 };

        rows.forEach(m => {

            switch (m.tipo) {

                case "Ingreso":

                    if (saldos.hasOwnProperty(m.cuentaOrigen))
                        saldos[m.cuentaOrigen] += m.monto;

                    break;

                case "Gasto":

                    if (saldos.hasOwnProperty(m.cuentaOrigen))
                        saldos[m.cuentaOrigen] -= m.monto;

                    break;

                case "Cambio":

                    if (saldos.hasOwnProperty(m.cuentaOrigen))
                        saldos[m.cuentaOrigen] -= m.monto;

                    if (saldos.hasOwnProperty(m.cuentaDestino))
                        saldos[m.cuentaDestino] += m.monto;

                    break;

            }

        });

        res.json({

            saldoTotal: saldos["Efectivo"] + saldos["Mercado Pago"] + saldos["Broker"],

            efectivo: saldos["Efectivo"],

            mercadoPago: saldos["Mercado Pago"],

            broker: saldos["Broker"]

        });

    });

};

exports.eliminarMovimiento = (req, res) => {

    const { id } = req.params;

    db.run(
        "DELETE FROM movimientos WHERE id = ?",
        [id],
        function (err) {

            if (err) {
                return res.status(500).json(err);
            }

            if (this.changes === 0) {
                return res.status(404).json({ mensaje: "Movimiento no encontrado." });
            }

            res.json({ mensaje: "Movimiento eliminado correctamente." });

        }
    );

};

exports.obtenerCierreMensual = (req, res) => {

    // Por defecto, mes y año actuales. Se pueden pasar por query (?mes=6&anio=2026)
    const ahora = new Date();
    const mes = req.query.mes ? parseInt(req.query.mes) : ahora.getMonth() + 1;
    const anio = req.query.anio ? parseInt(req.query.anio) : ahora.getFullYear();

    db.all("SELECT * FROM movimientos", [], (err, rows) => {

        if (err) {
            return res.status(500).json(err);
        }

        const delMes = rows.filter(m => {
            const f = new Date(m.fecha);
            return (f.getMonth() + 1) === mes && f.getFullYear() === anio;
        });

        let totalIngresos = 0;
        let totalGastos = 0;
        let totalBroker = 0;
        let cantidadMovimientos = delMes.length;

        const porMotivoIngreso = {};
        const porMotivoGasto = {};
        const porMotivoBroker = {};

        delMes.forEach(m => {

            if (m.tipo === "Ingreso") {
                totalIngresos += m.monto;
                porMotivoIngreso[m.motivo] = (porMotivoIngreso[m.motivo] || 0) + m.monto;
            }

            if (m.tipo === "Gasto") {
                totalGastos += m.monto;
                porMotivoGasto[m.motivo] = (porMotivoGasto[m.motivo] || 0) + m.monto;
            }

            // Movimientos de/hacia el Broker (inversiones) se registran como "Cambio"
            if (m.tipo === "Cambio" && (m.cuentaOrigen === "Broker" || m.cuentaDestino === "Broker")) {
                totalBroker += m.monto;
                porMotivoBroker[m.motivo] = (porMotivoBroker[m.motivo] || 0) + m.monto;
            }

        });

        res.json({
            mes,
            anio,
            cantidadMovimientos,
            totalIngresos,
            totalGastos,
            totalBroker,
            balance: totalIngresos - totalGastos,
            porMotivoIngreso,
            porMotivoGasto,
            porMotivoBroker
        });

    });

};

exports.crearMovimiento = (req,res)=>{

    const{

        fecha,

        tipo,

        cuentaOrigen,

        cuentaDestino,

        monto,

        motivo

    }=req.body;

    db.run(

        `

        INSERT INTO movimientos

        (

            fecha,

            tipo,

            cuentaOrigen,

            cuentaDestino,

            monto,

            motivo

        )

        VALUES(?,?,?,?,?,?)

        `,

        [

            fecha,

            tipo,

            cuentaOrigen,

            cuentaDestino,

            monto,

            motivo

        ],

        function(err){

            if(err){

                return res.status(500).json(err);

            }

            res.json({

                mensaje:"Movimiento guardado correctamente.",

                id:this.lastID

            });

        }

    );

};