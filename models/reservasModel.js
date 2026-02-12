const pool = require('./bd'); // <--- Debe decir 'bd', no 'db', según tu imagen
// ... resto del código ...
async function crearReservaCompleta(titular, reserva, personas, total) {
    try {
        // 1. Insertar Cliente
        const sqlCliente = `
            INSERT INTO cliente (nombre, apellido, email, telefono) 
            VALUES (?, ?, ?, ?) 
            ON DUPLICATE KEY UPDATE id_cliente=LAST_INSERT_ID(id_cliente)`;
        
        const resCliente = await pool.query(sqlCliente, [
            titular.nombre, 
            titular.apellido, 
            titular.email, 
            titular.telefono
        ]);
        const id_cliente = resCliente.insertId;

        // 2. Insertar Contrato
        const sqlContrato = `
            INSERT INTO contrato (id_cliente, fecha_inicio, fecha_fin, total_contrato) 
            VALUES (?, ?, ?, ?)`;
        
        const resContrato = await pool.query(sqlContrato, [
            id_cliente, 
            reserva.fecha_inicio, 
            reserva.fecha_fin, 
            total
        ]);
        const id_contrato = resContrato.insertId;

        // 3. Insertar Detalles
        const sqlDetalle = `
            INSERT INTO detalle_contrato 
            (id_contrato, usuario, documento, talla, altura, peso, nivel, categoria, casco, garantia, precio_subtotal) 
            VALUES ?`;

        const valoresDetalle = personas.map(p => [
            id_contrato,
            p.nombre,
            p.documento,
            p.talla,
            p.altura,
            p.peso,
            p.nivel,
            p.categoria,
            p.hasCasco ? 1 : 0,
            p.hasGarantia ? 1 : 0,
            p.subtotal
        ]);

        // En mysql2 con promisify, para el INSERT múltiple (VALUES ?) el array debe ir dentro de otro array
        await pool.query(sqlDetalle, [valoresDetalle]);

        return id_contrato;
    } catch (error) {
        console.error("Error detallado en BD:", error);
        throw error;
    }
}

module.exports = { crearReservaCompleta };