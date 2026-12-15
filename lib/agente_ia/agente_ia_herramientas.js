const documentosPagoDb = require(
    '../documentos_pago/documentos_pago_db_mysql'
);

const proveedoresIA = require('./herramientas/proveedores');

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
    },
    {
        type: 'function',

        name: 'analizar_documento_proveedor',

        description: `
            Analiza un documento PDF adjuntado por el usuario
            para extraer los datos necesarios para dar de alta
            un proveedor.

            El documento puede ser una ficha de proveedor,
            una factura, un certificado bancario, un documento
            fiscal u otro documento con datos del proveedor.

            Extrae los datos fiscales, dirección, teléfonos,
            correos electrónicos y datos bancarios disponibles.

            Utiliza esta herramienta cuando el usuario solicite
            dar de alta un proveedor o cumplimentar su ficha
            a partir de un documento.

            Esta herramienta no crea el proveedor ni modifica
            la base de datos.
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
    contexto,
    usuarioId = null,
    llamarOpenAI = null
) {

    switch (nombre) {

        case 'analizar_documento_pago':

            return await analizarDocumentoPago(contexto);

        case 'analizar_documento_proveedor':

            return await analizarDocumentoProveedor(
                contexto,
                usuarioId,
                llamarOpenAI
            );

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

// Analizar documento de proveedor

async function analizarDocumentoProveedor(
    contexto,
    usuarioId,
    llamarOpenAI
) {

    if (!contexto || !contexto.archivo) {

        return {
            correcto: false,
            mensaje: 'Debe adjuntar un documento PDF del proveedor'
        };

    }

    if (typeof llamarOpenAI !== 'function') {

        throw new Error(
            'Servicio OpenAI no disponible para la herramienta'
        );

    }

    // Ejecutar herramienta especializada

    const resultado =
        await proveedoresIA.analizarDocumentoProveedor(
            contexto,
            usuarioId,
            llamarOpenAI
        );

    // Guardar el resultado completo en el contexto
    // de la petición actual.

    contexto.analisisDocumentoProveedor = resultado;

    // Devolver a OpenAI únicamente el resultado
    // necesario para elaborar su respuesta.

    return {

        correcto: resultado.correcto,

        numeroCampos: resultado.numeroCampos,

        mensaje: resultado.correcto
            ? 'Se han extraído los datos del proveedor correctamente.'
            : 'No se han encontrado datos del proveedor en el documento.'

    };

}