var usuarioIA = null;
var archivosIA = [];
var procesandoIA = false;
var confirmacionIA = null;

$(document).ready(function () {

    inicializarVentanaIA();

});

function inicializarVentanaIA() {

    try {

        usuarioIA = recuperarUsuario();

    } catch (err) {

        window.close();
        return;

    }

    if (!usuarioIA ||
        usuarioIA.accesoIA !== true ||
        !usuarioIA.tokenIA) {

        alert('No dispone de autorización para utilizar el asistente IA.');
        window.close();
        return;

    }

    // Cerrar ventana
    $('#btnCerrarAgente').on('click', function () {
        window.close();
    });

    // Seleccionar archivo
    $('#btnAdjuntarArchivo').on('click', function () {
        $('#iaArchivo').click();
    });

    // Archivo seleccionado
    $('#iaArchivo').on('change', function () {

        seleccionarArchivosIA(this.files);

    });

    // Eliminar archivo
    $('#btnEliminarArchivo').on('click', function () {

        eliminarArchivoIA();

    });

    // Nueva conversación
    $('#btnNuevaConversacion').on('click', function () {

        if (procesandoIA) return;

        if (confirm('¿Desea iniciar una nueva conversación?')) {
            window.location.reload();
        }

    });

    // Enviar mensaje
    $('#btnEnviarMensaje').on('click', function () {
        enviarMensajeIA();
    });

    // Enviar con Enter
    // Shift + Enter permite introducir saltos de línea
    $('#iaMensaje').on('keydown', function (e) {

        if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {

            e.preventDefault();

            enviarMensajeIA();
        }
    });

    $('#iaMensaje').focus();
}


function seleccionarArchivosIA(archivos) {
    if (procesandoIA || confirmacionIA) return;
    var avisos = [];
    Array.from(archivos).forEach(function (archivo) {
        if (!/\.pdf$/i.test(archivo.name) || !archivo.size || archivo.size > 10 * 1024 * 1024) {
            avisos.push(archivo.name + ': debe ser un PDF de hasta 10 MB.');
            return;
        }
        if (archivosIA.some(function (a) {
            return a.name === archivo.name && a.size === archivo.size && a.lastModified === archivo.lastModified;
        })) {
            avisos.push(archivo.name + ': ya está seleccionado un archivo con los mismos datos.');
            return;
        }
        archivosIA.push(archivo);
    });
    $('#iaArchivo').val('');
    mostrarArchivosIA();
    if (avisos.length) alert(avisos.join('\n'));
}

function mostrarArchivosIA() {
    var lista = $('#iaNombreArchivo').empty();
    archivosIA.forEach(function (archivo, i) {
        var fila = $('<div>').addClass('ia-adjunto-fila');
        fila.append($('<span>').text(archivo.name));
        fila.append($('<button>').attr({ type: 'button', title: 'Eliminar PDF' })
            .addClass('btn btn-default btn-xs ia-quitar-pdf')
            .append($('<i>').addClass('fa fa-times'))
            .on('click', function () {
                if (procesandoIA || confirmacionIA) return;
                archivosIA.splice(i, 1);
                mostrarArchivosIA();
            }));
        lista.append(fila);
    });
    $('#iaArchivoAdjunto').toggle(archivosIA.length > 0);
}

function eliminarArchivoIA() {
    archivosIA = [];
    $('#iaArchivo').val('');
    mostrarArchivosIA();
}

function solicitarAnalisisIA(mensaje, archivo) {
    var opciones = {
        type: 'POST', url: myconfig.apiUrl + '/api/agente_ia/mensaje',
        dataType: 'json', headers: { Authorization: 'Bearer ' + usuarioIA.tokenIA },
        timeout: 180000
    };
    if (archivo) {
        var formData = new FormData();
        formData.append('mensaje', mensaje);
        formData.append('archivo', archivo);
        opciones.data = formData;
        opciones.processData = false;
        opciones.contentType = false;
    } else {
        opciones.contentType = 'application/json';
        opciones.data = JSON.stringify({ mensaje: mensaje });
    }
    return $.ajax(opciones);
}

function progresoIA(texto) {
    $('#iaProcesando').empty().append($('<i>').addClass('fa fa-spinner fa-spin')).append(document.createTextNode(' ' + texto));
}

async function enviarMensajeIA() {
    if (procesandoIA || confirmacionIA) return;
    var mensaje = $('#iaMensaje').val().trim();
    if (!mensaje) { $('#iaMensaje').focus(); return; }
    if (!comprobarSesionIA()) return;
    var archivos = archivosIA.slice();
    agregarMensajeIA(mensaje, 'usuario', archivos.map(function (a) { return a.name; }).join('\n'));
    $('#iaMensaje').val('');
    cambiarEstadoProcesandoIA(true);
    var documentos = [], hashes = new Set(), analizados = 0;
    try {
        if (!archivos.length) {
            var respuesta = await solicitarAnalisisIA(mensaje, null);
            agregarMensajeIA(respuesta && respuesta.respuesta || 'No se ha recibido respuesta.', 'asistente');
            return;
        }
        for (var i = 0; i < archivos.length; i++) {
            if (!comprobarSesionIA()) break;
            var archivo = archivos[i];
            progresoIA('Analizando PDF ' + (i + 1) + ' de ' + archivos.length + ': ' + archivo.name);
            try {
                var resultado = await solicitarAnalisisIA(mensaje, archivo);
                analizados++;
                if (resultado && resultado.requiereConfirmacion && resultado.accion === 'CREAR_DOCUMENTO_PAGO' && resultado.datosConfirmacion) {
                    var datos = resultado.datosConfirmacion;
                    if (datos.hashPdf && hashes.has(datos.hashPdf)) {
                        agregarMensajeIA(archivo.name + ': PDF repetido dentro de esta selección.', 'asistente');
                        continue;
                    }
                    if (datos.hashPdf) hashes.add(datos.hashPdf);
                    documentos.push({ datos: datos, archivo: archivo, seleccionado: true });
                } else {
                    agregarMensajeIA(archivo.name + '\n' + (resultado && resultado.respuesta || 'No se ha recibido respuesta.'), 'asistente');
                }
            } catch (err) {
                agregarMensajeIA('Error al analizar ' + archivo.name, 'asistente');
                gestionarErrorIA(err);
                if (err.status === 401 || err.status === 403) break;
            }
        }
        agregarMensajeIA('PDF analizados: ' + analizados + ' de ' + archivos.length + '. Disponibles para crear: ' + documentos.length + '.', 'asistente');
        if (documentos.length) {
            confirmacionIA = { documentos: documentos };
            mostrarConfirmacionIA();
        } else eliminarArchivoIA();
    } catch (err) {
        confirmacionIA = null;
        gestionarErrorIA(err);
    } finally {
        cambiarEstadoProcesandoIA(false);
        $('#iaMensaje').focus();
    }
}

function agregarMensajeIA(mensaje, tipo, nombreArchivo) {

    // Eliminar mensaje inicial de bienvenida
    $('.ia-bienvenida').remove();

    var contenedor = $('<div>')
        .addClass('ia-mensaje')
        .addClass(
            tipo === 'usuario'
                ? 'ia-mensaje-usuario'
                : 'ia-mensaje-asistente'
        );

    var cabecera = $('<div>').css({
        fontWeight: '600',
        marginBottom: '6px'
    });

    cabecera.text(
        tipo === 'usuario'
            ? usuarioIA.nombre
            : 'Asistente IA'
    );

    contenedor.append(cabecera);

    var contenido = $('<div>').text(mensaje);

    contenedor.append(contenido);

    if (nombreArchivo) {

        var adjunto = $('<div>').css({
            marginTop: '10px',
            padding: '8px',
            background: 'rgba(255,255,255,0.6)',
            borderRadius: '6px'
        });

        adjunto.append(
            $('<i>').addClass('fa fa-file-pdf-o').css({
                color: '#c0392b',
                marginRight: '8px'
            })
        );

        adjunto.append(
            $('<span>').text(nombreArchivo)
        );

        contenedor.append(adjunto);
    }

    $('#iaConversacion').append(contenedor);

    desplazarConversacionIA();

    return contenedor;
}


function desplazarConversacionIA() {

    var conversacion = $('#iaConversacion')[0];

    conversacion.scrollTop = conversacion.scrollHeight;
}

function cambiarEstadoProcesandoIA(estado) {

    procesandoIA = estado;

    var bloqueado = estado || !!confirmacionIA;

    $('#btnEnviarMensaje').prop('disabled', bloqueado);
    $('#btnAdjuntarArchivo').prop('disabled', bloqueado);
    $('#btnEliminarArchivo, .ia-quitar-pdf').prop('disabled', bloqueado);
    $('#iaArchivo').prop('disabled', bloqueado);
    $('#iaMensaje').prop('disabled', bloqueado);

    $('#btnNuevaConversacion').prop('disabled', estado);
    $('#btnCerrarAgente').prop('disabled', estado);

    if (estado) {

        $('#iaProcesando').show();

    } else {

        $('#iaProcesando').hide();
    }

    desplazarConversacionIA();
}

function mostrarConfirmacionIA() {
    var lote = confirmacionIA;
    var contenedor = agregarMensajeIA('', 'asistente');
    var panel = $('<div>').addClass('ia-confirmacion');
    panel.append($('<h4>').text('Seleccionar documentos de pago'));
    lote.documentos.forEach(function (doc) {
        var bloque = $('<div>').addClass('ia-documento-lote');
        var check = $('<input>').attr('type', 'checkbox').prop('checked', true);
        var etiqueta = $('<label>').addClass('ia-seleccion-documento').append(check).append($('<span>').text(doc.archivo.name));
        bloque.append(etiqueta);
        var detalle = $('<details>').prop('open', lote.documentos.length === 1);
        var numeroFacturas = Number(doc.datos.numeroFacturas || 0);
        var numeroAnticipos = Number(doc.datos.numeroAnticipos || 0);

        var resumenDocumento = [];

        if (numeroFacturas > 0) {
            resumenDocumento.push(
                numeroFacturas +
                (numeroFacturas === 1 ? ' factura' : ' facturas')
            );
        }

        if (numeroAnticipos > 0) {
            resumenDocumento.push(
                numeroAnticipos +
                (numeroAnticipos === 1 ? ' anticipo' : ' anticipos')
            );
        }

        resumenDocumento.push(
            formatearImporteIA(doc.datos.importeTotal)
        );

        detalle.append(
            $('<summary>').text(resumenDocumento.join(' · '))
        );

        // Contabilizar los avisos del documento
        var numeroAvisos = (doc.datos.avisos || []).length;

        // Avisos de las facturas
        (doc.datos.facturas || []).forEach(function (factura) {
            numeroAvisos += (factura.avisos || []).length;
        });

        // Avisos de los anticipos
        (doc.datos.anticipos || []).forEach(function (anticipo) {
            numeroAvisos += (anticipo.avisos || []).length;
        });

        // Mostrar los avisos aunque el detalle esté plegado
        if (numeroAvisos > 0) {

            var avisoDocumento = $('<div>')
                .addClass('text-warning')
                .css({
                    marginTop: '8px',
                    fontWeight: '600'
                });

            avisoDocumento.append(
                $('<i>').addClass('fa fa-exclamation-triangle')
            );

            avisoDocumento.append(
                document.createTextNode(
                    ' ' + numeroAvisos +
                    (numeroAvisos === 1 ? ' aviso' : ' avisos') +
                    '. Desplegar para consultar.'
                )
            );

            bloque.append(avisoDocumento);
        }
        
        detalle.append(crearDetalleDocumentoIA(doc.datos));
        bloque.append(detalle);
        panel.append(bloque);
        check.on('change', function () { doc.seleccionado = this.checked; actualizar(); });
    });
    var total = $('<div>').addClass('ia-total');
    var texto = $('<span>'), importe = $('<strong>');
    total.append(texto, importe); panel.append(total);
    var botones = $('<div>').addClass('ia-confirmacion-botones');
    var cancelar = $('<button>').attr('type', 'button').addClass('btn btn-default').text('Cancelar').on('click', cancelarConfirmacionIA);
    var crear = $('<button>').attr('type', 'button').addClass('btn btn-success').on('click', confirmarDocumentoPagoIA);
    botones.append(cancelar, crear); panel.append(botones);
    contenedor.append(panel); lote.panel = panel;
    function actualizar() {
        var seleccion = lote.documentos.filter(function (d) { return d.seleccionado; });
        var centimos = seleccion.reduce(function (t, d) { return t + Math.round(Number(d.datos.importeTotal) * 100); }, 0);
        texto.text(seleccion.length + ' documentos seleccionados');
        importe.text(formatearImporteIA(centimos / 100));
        crear.text(seleccion.length === 1 ? 'Crear documento de pago' : 'Crear ' + seleccion.length + ' documentos de pago').prop('disabled', !seleccion.length);
    }
    actualizar(); desplazarConversacionIA();
}

function crearDetalleDocumentoIA(datos) {

    var panel = $('<div>').addClass('ia-confirmacion');

    var facturas = datos.facturas || [];
    var anticipos = datos.anticipos || [];

    // DATOS GENERALES

    var resumen = $('<div>').addClass('ia-resumen');

    var campos = [
        ['Nombre', datos.nombre],
        ['Fecha', String(datos.fecha || '')
            .slice(0, 10).split('-').reverse().join('/')],
        ['Empresa ID', datos.empresaId],
        ['Empresa', datos.empresaNombre || ''],
        ['Número de operaciones', datos.numeroOperaciones],
        ['Número de facturas', datos.numeroFacturas],
        ['Número de anticipos', datos.numeroAnticipos]
    ];

    campos.forEach(function (campo) {

        var fila = $('<div>').addClass('ia-resumen-fila');

        fila.append($('<span>').text(campo[0]));
        fila.append($('<strong>').text(campo[1]));

        resumen.append(fila);
    });

    panel.append(resumen);

    // TABLA DE FACTURAS

    if (facturas.length > 0) {

        panel.append(
            $('<h4>').text('Facturas')
        );

        var tabla = $('<table>').addClass(
            'table table-bordered table-striped ia-tabla-facturas'
        );

        var cabecera = $('<tr>');

        [
            'Referencia',
            'Proveedor',
            'Nº factura',
            'Importe'
        ].forEach(function (titulo) {

            cabecera.append(
                $('<th>')
                    .toggleClass('text-right', titulo === 'Importe')
                    .text(titulo)
            );
        });

        tabla.append($('<thead>').append(cabecera));

        var cuerpo = $('<tbody>');

        facturas.forEach(function (factura) {

            var fila = $('<tr>');

            fila.append(
                $('<td>').text(factura.referencia)
            );

            fila.append(
                $('<td>').text(factura.proveedor)
            );

            fila.append(
                $('<td>').text(factura.numeroFactura)
            );

            fila.append(
                $('<td>')
                    .addClass('text-right')
                    .text(formatearImporteIA(factura.importe))
            );

            cuerpo.append(fila);
        });

        tabla.append(cuerpo);

        panel.append(
            $('<div>')
                .addClass('table-responsive')
                .append(tabla)
        );

        var totalFacturas = $('<div>').addClass('ia-total');

        totalFacturas.append(
            $('<span>').text('Total facturas')
        );

        totalFacturas.append(
            $('<strong>').text(
                formatearImporteIA(datos.importeFacturas)
            )
        );

        panel.append(totalFacturas);
    }

    // TABLA DE ANTICIPOS

    if (anticipos.length > 0) {

        panel.append(
            $('<h4>').text('Anticipos')
        );

        var tablaAnticipos = $('<table>').addClass(
            'table table-bordered table-striped ia-tabla-facturas'
        );

        var cabeceraAnticipos = $('<tr>');

        [
            'Nº anticipo',
            'Proveedor',
            'Factura asociada',
            'Importe'
        ].forEach(function (titulo) {

            cabeceraAnticipos.append(
                $('<th>')
                    .toggleClass('text-right', titulo === 'Importe')
                    .text(titulo)
            );
        });

        tablaAnticipos.append(
            $('<thead>').append(cabeceraAnticipos)
        );

        var cuerpoAnticipos = $('<tbody>');

        anticipos.forEach(function (anticipo) {

            var fila = $('<tr>');

            fila.append(
                $('<td>').text(anticipo.numeroAnticipo)
            );

            fila.append(
                $('<td>').text(anticipo.proveedor)
            );

            // Factura asociada al anticipo

            var celdaFactura = $('<td>');

            if (anticipo.facturaAsociada) {

                celdaFactura.append(
                    $('<strong>').text(
                        anticipo.facturaAsociada.referencia
                    )
                );

                celdaFactura.append(
                    $('<div>').text(
                        'Nº factura: ' +
                        anticipo.facturaAsociada.numeroFactura
                    )
                );

            } else {

                celdaFactura.append(
                    $('<span>')
                        .addClass('text-muted')
                        .text('Sin factura asociada')
                );
            }

            fila.append(celdaFactura);

            fila.append(
                $('<td>')
                    .addClass('text-right')
                    .text(formatearImporteIA(anticipo.importe))
            );

            cuerpoAnticipos.append(fila);
        });

        tablaAnticipos.append(cuerpoAnticipos);

        panel.append(
            $('<div>')
                .addClass('table-responsive')
                .append(tablaAnticipos)
        );

        var totalAnticipos = $('<div>').addClass('ia-total');

        totalAnticipos.append(
            $('<span>').text('Total anticipos')
        );

        totalAnticipos.append(
            $('<strong>').text(
                formatearImporteIA(datos.importeAnticipos)
            )
        );

        panel.append(totalAnticipos);
    }

    // IMPORTE TOTAL DEL DOCUMENTO

    var total = $('<div>').addClass('ia-total');

    total.append(
        $('<span>').text('Importe total del documento')
    );

    total.append(
        $('<strong>').text(
            formatearImporteIA(datos.importeTotal)
        )
    );

    panel.append(total);

    // AVISOS GENERALES Y DE ANTICIPOS

    var listaAvisos = (datos.avisos || []).slice();

    // Avisos de las facturas
    facturas.forEach(function (factura) {

        (factura.avisos || []).forEach(function (aviso) {

            var texto = 'Factura ' +
                factura.referencia + ': ' + aviso;

            if (listaAvisos.indexOf(texto) === -1) {
                listaAvisos.push(texto);
            }
        });
    });


    anticipos.forEach(function (anticipo) {

        (anticipo.avisos || []).forEach(function (aviso) {

            var texto = 'Anticipo ' +
                anticipo.numeroAnticipo + ': ' + aviso;

            if (listaAvisos.indexOf(texto) === -1) {
                listaAvisos.push(texto);
            }
        });
    });

    if (listaAvisos.length > 0) {

        var avisos = $('<div>')
            .addClass('alert alert-warning ia-avisos');

        avisos.append(
            $('<strong>').text('Avisos')
        );

        var lista = $('<ul>');

        listaAvisos.forEach(function (aviso) {

            lista.append(
                $('<li>').text(aviso)
            );
        });

        avisos.append(lista);

        panel.append(avisos);
    }

    return panel;
}
function comprobarSesionIA() {

    var usuarioActual = null;

    try {

        usuarioActual = JSON.parse(getCookie('usuario'));

    } catch (err) {

        usuarioActual = null;
    }

    if (!usuarioActual ||
        usuarioActual.accesoIA !== true ||
        !usuarioActual.tokenIA ||
        !usuarioIA ||
        usuarioActual.usuarioId !== usuarioIA.usuarioId) {

        alert('La sesión del asistente IA ya no es válida.');

        window.close();

        return false;
    }

    usuarioIA = usuarioActual;

    return true;
}

function gestionarErrorIA(err) {

    var mensaje = 'No se ha podido procesar la solicitud.';

    if (err.status === 401) {

        mensaje =
            'La sesión del asistente IA ha caducado. ' +
            'Debe volver a iniciar sesión en PROASISTENCIA.';

    } else if (err.status === 403) {

        mensaje =
            'No dispone de autorización para realizar esta operación.';

    } else if (err.responseJSON && err.responseJSON.error) {

        mensaje = err.responseJSON.error;

    } else if (err.statusText === 'timeout') {

        mensaje =
            'Se ha superado el tiempo de espera de la solicitud.';

    } else if (err.status === 0) {

        mensaje =
            'No se ha podido establecer conexión con el servidor.';
    }

    agregarMensajeIA(mensaje, 'asistente');
}

function formatearImporteIA(importe) {

    return Number(importe).toLocaleString('es-ES', {
        style: 'currency',
        currency: 'EUR',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function cancelarConfirmacionIA() {

    if (procesandoIA || !confirmacionIA) return;

    confirmacionIA.panel
        .find('button, input')
        .prop('disabled', true);

    confirmacionIA = null;

    eliminarArchivoIA();

    cambiarEstadoProcesandoIA(false);

    agregarMensajeIA(
        'Operación cancelada. No se ha creado ningún documento de pago de esta selección.',
        'asistente'
    );

    $('#iaMensaje').focus();
}

async function confirmarDocumentoPagoIA() {
    if (procesandoIA || !confirmacionIA || !comprobarSesionIA()) return;
    var lote = confirmacionIA;
    var seleccion = lote.documentos.filter(function (d) { return d.seleccionado; });
    if (!seleccion.length) return;
    lote.panel.find('button, input').prop('disabled', true);
    cambiarEstadoProcesandoIA(true);
    var creados = 0, inciertos = 0, intentados = 0;
    try {
        for (var i = 0; i < seleccion.length; i++) {
            if (!comprobarSesionIA()) break;
            var doc = seleccion[i];
            progresoIA('Creando documento ' + (i + 1) + ' de ' + seleccion.length + ': ' + doc.archivo.name);
            intentados++;
            var resultado;
            try {
                resultado = await $.ajax({
                    type: 'POST',
                    url: myconfig.apiUrl + '/api/documentos_pago/ia/crear?' + $.param({ nombreArchivo: doc.archivo.name, nombre: doc.datos.nombre, fecha: doc.datos.fecha }),
                    headers: { Authorization: 'Bearer ' + usuarioIA.tokenIA },
                    data: doc.archivo, processData: false, contentType: 'application/pdf', dataType: 'json', timeout: 180000
                });
                if (!resultado || resultado.creado !== true) throw new Error('Creación no confirmada');
            } catch (err) {
                inciertos++;
                agregarMensajeIA(doc.archivo.name + ': creación no confirmada. Compruebe si se ha registrado antes de repetir.', 'asistente');
                gestionarErrorIA(err);
                if (err.status === 401 || err.status === 403) break;
                continue;
            }
            creados++;
            try { mostrarDocumentoPagoCreadoIA(resultado); }
            catch (err) { agregarMensajeIA(doc.archivo.name + ': creado. ID: ' + resultado.documentoPagoId, 'asistente'); }
        }
    } finally {
        agregarMensajeIA('Resumen de creación\nCreados: ' + creados + '\nSin confirmación: ' + inciertos + '\nSeleccionados no intentados: ' + (seleccion.length - intentados) + '\nNo seleccionados: ' + (lote.documentos.length - seleccion.length), 'asistente');
        confirmacionIA = null;
        eliminarArchivoIA();
        cambiarEstadoProcesandoIA(false);
        $('#iaMensaje').focus();
    }
}

function mostrarDocumentoPagoCreadoIA(resultado) {

    var contenedor = agregarMensajeIA('', 'asistente');

    var panel = $('<div>').addClass('ia-documento-creado');

    var titulo = $('<h4>');

    titulo.append(
        $('<i>').addClass('fa fa-check-circle')
    );

    titulo.append(' Documento de pago creado correctamente');

    panel.append(titulo);

    var campos = [
        ['Documento ID', resultado.documentoPagoId],
        ['Nombre', resultado.nombre],
        ['Fecha', String(resultado.fecha || '')
            .slice(0, 10).split('-').reverse().join('/')],

        ['Número de operaciones', resultado.numeroOperaciones],

        ['Facturas directas', resultado.numeroFacturas],

        ['Anticipos', resultado.numeroAnticipos],

        ['Facturas asociadas a anticipos',
            resultado.numeroFacturasAsociadas],

        ['Total facturas vinculadas',
            resultado.totalFacturasVinculadas],

        ['Importe facturas',
            formatearImporteIA(resultado.importeFacturas)],

        ['Importe anticipos',
            formatearImporteIA(resultado.importeAnticipos)],

        ['Importe total',
            formatearImporteIA(resultado.importeTotal)],

        ['Archivo PDF', resultado.pdf]
    ];

    campos.forEach(function (campo) {

        var fila = $('<div>').addClass('ia-resumen-fila');

        fila.append($('<span>').text(campo[0]));
        fila.append($('<strong>').text(campo[1]));

        panel.append(fila);
    });

    contenedor.append(panel);

    desplazarConversacionIA();
}