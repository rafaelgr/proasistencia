const documentosPagoDb = require(
    '../documentos_pago/documentos_pago_db_mysql'
);

// Herramientas disponibles para OpenAI

const herramientas = [

    {
        type: 'function',

        name: 'analizar_documento_pago',

        description: `
            Analiza un justificante bancario PDF adjuntado
            por el usuario, identifica la empresa,
            localiza las facturas y anticipos de proveedores
            y comprueba si se puede crear el documento de pago.

            Si un anticipo tiene una factura asociada,
            también identifica dicha factura.

            El importe de la factura asociada a un anticipo
            no debe sumarse nuevamente al importe del documento.

            Esta herramienta no modifica la base de datos.
        `,

        parameters: {
            type: 'object',
            properties: {},
            required: [],
            additionalProperties: false
        },

        strict: true
    }

];

module.exports.herramientas = herramientas;


// Ejecutar herramienta solicitada por OpenAI

module.exports.ejecutarHerramienta = async function (
    nombre,
    argumentos,
    contexto
) {

    switch (nombre) {

        case 'analizar_documento_pago':

            return await analizarDocumentoPago(contexto);

        default:

            throw new Error(
                'Herramienta no disponible: ' + nombre
            );
    }
};


// Analizar documento de pago

async function analizarDocumentoPago(contexto) {

    if (!contexto || !contexto.archivo) {

        return {
            correcto: false,
            mensaje: 'Debe adjuntar un justificante bancario PDF'
        };
    }

    const resultado =
        await documentosPagoDb.analizarDocumentoPago(
            contexto.archivo.buffer,
            contexto.archivo.nombre
        );

    // Guardar el resultado del análisis en el contexto
    // de la petición actual.
    contexto.analisisDocumentoPago = resultado;

    return {
        correcto: true,
        empresaId: resultado.empresaId,
        empresaNombre: resultado.empresaNombre,
        fechaDocumento: resultado.fechaDocumento,

        numeroOperaciones: resultado.numeroOperaciones,
        numeroFacturas: resultado.numeroFacturas,
        numeroAnticipos: resultado.numeroAnticipos,

        importeTotal: resultado.importeTotal,
        importeFacturas: resultado.importeFacturas,
        importeAnticipos: resultado.importeAnticipos,
        importeConciliado: resultado.importeConciliado,
        diferencia: resultado.diferencia,

        localizadas: resultado.localizadas,
        noLocalizadas: resultado.noLocalizadas,
        pendientesRevision: resultado.pendientesRevision,

        documentoDuplicado: resultado.documentoDuplicado,
        documentoPago: resultado.documentoPago,
        puedeCrear: resultado.puedeCrear,

        incidencias: resultado.incidencias || [],
        avisos: resultado.avisos || [],

        operaciones: (resultado.operaciones || []).map(op => ({

            tipoDocumento: op.tipoDocumento,
            beneficiario: op.beneficiario,

            numeroFactura: op.numeroFactura || null,
            fechaFactura: op.fechaFactura || null,

            numeroAnticipo: op.numeroAnticipo || null,
            fechaAnticipo: op.fechaAnticipo || null,

            importe: op.importe,
            estado: op.estado,

            factura: op.factura ? {
                facproveId: op.factura.facproveId,
                ref: op.factura.ref,
                numeroFacturaProveedor:
                    op.factura.numeroFacturaProveedor
            } : null,

            anticipo: op.anticipo ? {
                antproveId: op.anticipo.antproveId,
                numeroAnticipoProveedor:
                    op.anticipo.numeroAnticipoProveedor
            } : null,

            facturaAsociada: op.facturaAsociada ? {
                facproveId: op.facturaAsociada.facproveId,
                ref: op.facturaAsociada.ref,
                numeroFacturaProveedor:
                    op.facturaAsociada.numeroFacturaProveedor,
                contabilizada:
                    op.facturaAsociada.contabilizada
            } : null,

            incidencias: op.incidencias || [],
            avisos: op.avisos || []

        }))
    };
}