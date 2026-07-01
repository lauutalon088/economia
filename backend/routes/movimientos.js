const express = require("express");

const router = express.Router();

const movimientosController = require("../controllers/movimientosController");

router.get("/resumen", movimientosController.obtenerResumen);

router.get("/cierre", movimientosController.obtenerCierreMensual);

router.get("/", movimientosController.obtenerMovimientos);

router.post("/", movimientosController.crearMovimiento);

router.delete("/:id", movimientosController.eliminarMovimiento);

module.exports = router;