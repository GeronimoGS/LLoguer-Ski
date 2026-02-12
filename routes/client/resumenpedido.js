const express = require('express');
const router = express.Router();
const reservasModel = require('../../models/reservasModel'); // <--- Sin la 's' al final
const transporter = require('../../config/mailer'); // Ajusta la ruta según donde lo creaste

// RUTA PARA MOSTRAR EL RESUMEN
router.post('/', (req, res) => {
    if (!req.session || !req.session.reserva) {
        return res.redirect('/client/alquiler');
    }

    const toArray = (val) => val ? (Array.isArray(val) ? val : [val]) : [];

    const { nombre_titular, apellido_titular, document_titular, email, telefono } = req.body;

    const nombres = toArray(req.body['nombre[]']);
    const documentos = toArray(req.body['documento_esquiador[]']);
    const tallas = toArray(req.body['talla[]']);
    const alturas = toArray(req.body['altura[]']);
    const pesos = toArray(req.body['peso[]']);
    const niveles = toArray(req.body['nivel[]']);
    const categorias = toArray(req.body['cat[]']);

    const { fecha_inicio, fecha_fin } = req.session.reserva;
    const dias = Math.max(1, Math.floor((new Date(fecha_fin) - new Date(fecha_inicio)) / (1000 * 60 * 60 * 24)) + 1);

    const preciosBase = { bronce: 28, plata: 30, oro: 35 };
    let totalGeneral = 0;

    const personasDetalle = nombres.map((nom, i) => {
        const idx = i + 1;
        const extraCasco = req.body[`casco_${idx}`] ? 6 : 0;
        const extraGarantia = req.body[`garantia_${idx}`] ? 2.5 : 0;
        const pBase = preciosBase[categorias[i]] || 0;
        const subtotal = (pBase + extraCasco + extraGarantia) * dias;
        totalGeneral += subtotal;

        return {
            nombre: nom,
            documento: documentos[i],
            talla: tallas[i],
            altura: alturas[i],
            peso: pesos[i],
            nivel: niveles[i],
            categoria: categorias[i].toUpperCase(),
            hasCasco: extraCasco > 0,
            hasGarantia: extraGarantia > 0,
            subtotal: subtotal.toFixed(2)
        };
    });

    // GUARDAMOS EN SESIÓN
    req.session.resumenData = {
        titular: { nombre: nombre_titular, apellido: apellido_titular, documento: document_titular, email, telefono },
        reserva: req.session.reserva,
        personas: personasDetalle,
        total: totalGeneral.toFixed(2),
        dias: dias
    };

    res.render('client/resumenpedido', {
        layout: 'admin/layout',
        reserva: req.session.reserva,
        dias,
        titular: req.session.resumenData.titular,
        personas: personasDetalle,
        total: req.session.resumenData.total
    });
});

// RUTA PARA INSERTAR EN BD AL CONFIRMAR
router.post('/confirmar-reserva', async (req, res) => {
    try {
        const data = req.session.resumenData;
        if (!data) return res.redirect('/client/alquiler');

        const id_contrato = await reservasModel.crearReservaCompleta(
            data.titular,
            data.reserva,
            data.personas,
            data.total
        );
        // 2. Preparar el cuerpo del Email (HTML)
        const detalleEsquiadores = data.personas.map(p => {
            // Creamos etiquetas visuales para los extras
            const cascoTxt = p.hasCasco ? '<span style="color: green;">✔ Casco</span>' : '<span style="color: #999;">No</span>';
            const garantiaTxt = p.hasGarantia ? '<span style="color: green;">✔ Garantía</span>' : '<span style="color: #999;">No</span>';

            return `
        <tr>
            <td style="border: 1px solid #ddd; padding: 8px;">
                <strong>${p.nombre}</strong><br>
                <small style="color: #666;">Doc: ${p.documento}</small>
            </td>
            <td style="border: 1px solid #ddd; padding: 8px;">${p.categoria}</td>
            <td style="border: 1px solid #ddd; padding: 8px; text-align: center;">${cascoTxt}</td>
            <td style="border: 1px solid #ddd; padding: 8px; text-align: center;">${garantiaTxt}</td>
            <td style="border: 1px solid #ddd; padding: 8px; text-align: right;">$${p.subtotal}</td>
        </tr>
    `;
        }).join('');
        const mailOptions = {
    from: '"Ski Rental - Confirmación" <tu_correo@gmail.com>',
    to: data.titular.email, 
    subject: `Reserva Confirmada #${id_contrato} - ${data.titular.nombre}`,
    html: `
        <div style="font-family: Arial, sans-serif; max-width: 650px; border: 1px solid #eee; padding: 20px;">
            <h2 style="color: #2c3e50; border-bottom: 2px solid #3498db; padding-bottom: 10px;">¡Reserva Confirmada!</h2>
            <p>Hola <strong>${data.titular.nombre}</strong>, aquí tienes el detalle de tu equipo reservado:</p>
            
            <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px; margin-bottom: 20px;">
                <p style="margin: 0;"><strong>Localizador:</strong> #${id_contrato}</p>
                <p style="margin: 0;"><strong>Fechas:</strong> del ${data.reserva.fecha_inicio} al ${data.reserva.fecha_fin} (${data.dias} días)</p>
            </div>

            <table style="width: 100%; border-collapse: collapse;">
                <thead>
                    <tr style="background-color: #2c3e50; color: white;">
                        <th style="padding: 10px; border: 1px solid #ddd;">Esquiador</th>
                        <th style="padding: 10px; border: 1px solid #ddd;">Categoría</th>
                        <th style="padding: 10px; border: 1px solid #ddd;">Casco</th>
                        <th style="padding: 10px; border: 1px solid #ddd;">Garantía</th>
                        <th style="padding: 10px; border: 1px solid #ddd;">Subtotal</th>
                    </tr>
                </thead>
                <tbody>
                    ${detalleEsquiadores}
                </tbody>
            </table>

            <div style="text-align: right; margin-top: 20px;">
                <h3 style="color: #e74c3c;">Total Final: $${data.total}</h3>
                <p style="font-size: 0.85em; color: #7f8c8d;">* El pago se realiza íntegramente en la tienda.</p>
            </div>
        </div>
    `
};
        // 3. Enviar Mail
        await transporter.sendMail(mailOptions);

        // 4. Limpiar sesión y renderizar éxito
        const nombreTitular = data.titular.nombre;
        delete req.session.reserva;
        delete req.session.resumenData;
        // Limpiar sesión
        delete req.session.reserva;
        delete req.session.resumenData;

        // Renderizar (Asegúrate de tener exito.hbs en views/client/)
        res.render('client/exito', {
            layout: 'admin/layout',
            id_contrato,
            nombre: data.titular.nombre
        });
    } catch (error) {
        console.error("ERROR AL GUARDAR:", error);
        res.status(500).send("Error al guardar la reserva: " + error.message);
    }
});

module.exports = router;

