var pool = require('./bd');

// Busca todos los clientes ordenados por apellido
async function getClientes() {
    var query = "SELECT * FROM cliente ORDER BY apellido ASC";
    var rows = await pool.query(query);
    return rows;
}

// Buscar un cliente específico
async function getClienteById(id) {
    var query = "SELECT * FROM cliente WHERE id_cliente = ?";
    var rows = await pool.query(query, [id]);
    return rows[0];
}

// Actualizar los datos de un cliente
async function updateClienteById(obj, id) {
    try {
        var query = "UPDATE cliente SET ? WHERE id_cliente = ?";
        var rows = await pool.query(query, [obj, id]);
        return rows;
    } catch (error) {
        throw error;
    }
}

module.exports = { getClientes, getClienteById, updateClienteById }; 