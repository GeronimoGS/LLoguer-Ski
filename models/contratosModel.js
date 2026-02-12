var pool = require("./bd"); // Asegúrate de que este sea el nombre de tu archivo de conexión a BD

// Obtener todos los contratos para la lista principal
async function getContratos() {
    // Unimos contrato con cliente para tener el nombre completo
    var query = `SELECT contrato.*, cliente.nombre, cliente.apellido 
                FROM contrato 
                INNER JOIN cliente ON contrato.id_cliente = cliente.id_cliente 
                ORDER BY contrato.id DESC`;
    
    var rows = await pool.query(query);

    // Mapeamos los resultados para formatear las fechas de cada contrato
    const contratosFormateados = rows.map(contrato => {
        return {
            ...contrato,
            // Convertimos el objeto Date a string legible (DD/MM/YYYY)
            fecha_inicio: new Date(contrato.fecha_inicio).toLocaleDateString('es-ES'),
            fecha_fin: new Date(contrato.fecha_fin).toLocaleDateString('es-ES')
        };
    });

    return contratosFormateados;
}

// Obtener los datos básicos de UN contrato por su ID
async function getContratoById(id) {
    var query = `SELECT contrato.*, cliente.* FROM contrato 
                INNER JOIN cliente ON contrato.id_cliente = cliente.id_cliente 
                WHERE contrato.id = ?`;
    var rows = await pool.query(query, [id]);
    return rows[0];
}

// Obtener todos los equipos alquilados en ese contrato (detalle_contrato)
async function getDetallesByContratoId(id) {
    var query = "SELECT * FROM detalle_contrato WHERE id_contrato = ?";
    var rows = await pool.query(query, [id]);
    return rows;
}

// Obtener datos del contrato y del cliente
// En tu función getContratoById
async function getContratoById(id) {
    var query = `SELECT contrato.*, cliente.nombre, cliente.apellido 
                FROM contrato 
                INNER JOIN cliente ON contrato.id_cliente = cliente.id_cliente 
                WHERE contrato.id = ?`;
    var rows = await pool.query(query, [id]);
    
    if (rows.length > 0) {
        var contrato = rows[0];
        
        // Formateamos las fechas antes de devolver el objeto
        contrato.fecha_inicio = new Date(contrato.fecha_inicio).toLocaleDateString('es-ES');
        contrato.fecha_fin = new Date(contrato.fecha_fin).toLocaleDateString('es-ES');
        
        return contrato;
    }
    return null;
}

// Obtener los detalles técnicos de los equipos
async function getDetallesByContratoId(id) {
    var query = "SELECT * FROM detalle_contrato WHERE id_contrato = ?";
    var rows = await pool.query(query, [id]);
    return rows;
}

module.exports = { getContratos, getContratoById, getDetallesByContratoId };
