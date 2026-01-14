const express = require('express');
const router = express.Router();
const { poolPromise } = require('../db');

// GET: Obtener todas las variedades para el dropdown
router.get('/', async (req, res) => {
    try {
        const pool = await poolPromise;
        
        if (!pool) {
            return res.status(503).json({ 
                error: 'Base de datos no disponible' 
            });
        }

        const result = await pool.request()
            .query('SELECT DISTINCT variedad FROM variedades ORDER BY variedad');

        res.json({
            success: true,
            data: result.recordset
        });

    } catch (err) {
        console.error('Error al obtener variedades:', err);
        res.status(500).json({ 
            success: false,
            error: 'Error al obtener variedades',
            message: err.message 
        });
    }
});

// GET: Obtener una variedad específica por nombre
router.get('/:nombre', async (req, res) => {
    try {
        const pool = await poolPromise;
        
        if (!pool) {
            return res.status(503).json({ 
                error: 'Base de datos no disponible' 
            });
        }

        const result = await pool.request()
            .input('nombre', req.params.nombre)
            .query('SELECT * FROM variedades WHERE variedad = @nombre');

        if (result.recordset.length === 0) {
            return res.status(404).json({ 
                success: false,
                message: 'Variedad no encontrada' 
            });
        }

        res.json({
            success: true,
            data: result.recordset[0]
        });

    } catch (err) {
        console.error('Error al obtener variedad:', err);
        res.status(500).json({ 
            success: false,
            error: 'Error al obtener variedad',
            message: err.message 
        });
    }
});

module.exports = router;