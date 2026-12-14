/*-------------------------------------------------------------------------- 
FacturaCobrosGeneral.js
Funciones js par la página FacturaCobrosGeneral.html

---------------------------------------------------------------------------*/
var dataFacturas;
var facturaId;
var usuario;
var filtros = {};
var cargaFacturas = false;
var antDepartamentoId = 0;

function initForm() {
    comprobarLogin();
    datePickerSpanish(); // see comun.js

    var socket = io.connect('/');
    socket.on('message', function (data) {
        alert(data);
    });
    socket.on('progress', function (data) {
        vm.titleReg(data.titleReg);
        vm.numReg(data.numReg);
        vm.totalReg(data.totalReg);
        // calculate the percentage of upload completed
        var percentComplete = vm.numReg() / vm.totalReg();
        percentComplete = parseInt(percentComplete * 100);
        // update the Bootstrap progress bar with the new percentage
        $('.progress-bar').text(percentComplete + '%');
        $('.progress-bar').width(percentComplete + '%');
        // once the upload reaches 100%, set the progress bar text to done
        if (percentComplete === 100) {
            $('.progress-bar').html('Proceso terminado');
        }
    });

    vm = new admData();
    ko.applyBindings(vm);
    usuario = recuperarUsuario();
    filtros = getCookie('filtro_facturas_cobros');
    if (filtros != undefined) {
        filtros = JSON.parse(filtros);
    }

    initTablaFacturas();

    var conservaFiltro = gup("ConservaFiltro");
    var cleaned = gup("cleaned");
    if (conservaFiltro != 'true' && cleaned != 'true') limpiarFiltros();

    $.validator.addMethod("greaterThan",
        function (value, element, params) {
            var fv = moment(value, "DD/MM/YYYY").format("YYYY-MM-DD");
            var fp = moment($(params).val(), "DD/MM/YYYY").format("YYYY-MM-DD");
            if (!/Invalid|NaN/.test(new Date(fv))) {
                return new Date(fv) >= new Date(fp);
            } else {
                // esto es debido a que permitimos que la segunda fecha nula
                return true;
            }
        }, 'La fecha final debe ser mayor que la inicial.');


    recuperaDepartamento(function (err, data) {
        if (err) return;
        if (data) {
            // comprobamos parámetros
            facturaId = gup('FacturaId');
            var f = facturaId;
            if (facturaId == '') {
                f = null
            }
            compruebaFiltros(f);

        }
    });

    //Evento asociado al cambio de departamento
    $("#cmbDepartamentosTrabajo").on('change', function (e) {
        //alert(JSON.stringify(e.added));
        // comprobamos parámetros
        facturaId = gup('FacturaId');
        var f = facturaId;
        if (facturaId = '') {
            f = null
        }

        cambioDepartamento(this.value);
        vm.sdepartamentoId(this.value);
        if (this.value != antDepartamentoId) {
            cargarFacturas2All()();
        } else {
            setTimeout(function () {
                cargarFacturas2All(f)();
            }, 1000);

        }
        antDepartamentoId = this.value;
    });

    $("#cmbEmpresas").select2(select2Spanish());

    $('#cmbEmpresas').on('change', function (e) {

        if (e.added) cambioEmpresa(e.added.id);

    });


    // de smart admin
    pageSetUp();
    getVersionFooter();

    //
    $('#btnBuscar').click(buscarFacturas());
    $('#btnAlta').click(crearFactura());
    $('#btnPrint').click(imprimirFactura);
    $('#btnLimpiar').click(limpiarFiltros);
    $('#frmBuscar').submit(function () {
        return false
    });

    initAutoCliente();

    $("#enviarCorreo-form").submit(function () {
        return false;
    });
}

function admData() {
    var self = this;

    self.departamentoId = ko.observable();
    self.sdepartamentoId = ko.observable();
    //
    self.posiblesDepartamentos = ko.observableArray([]);
    self.elegidosDepartamentos = ko.observableArray([]);

    self.empresaId = ko.observable();
    self.sempresaId = ko.observable();
    //
    self.posiblesEmpresas = ko.observableArray([]);
    self.elegidosEmpresas = ko.observableArray([]);

    self.dFecha = ko.observable();
    self.hFecha = ko.observable();

    self.emailEnvio = ko.observable();
    self.facturaId = ko.observable();
    self.depFactura = ko.observable();
    //
    self.titleReg = ko.observable();
    self.numReg = ko.observable();
    self.totalReg = ko.observable();
    //
    self.clienteId = ko.observable();
    self.sclienteId = ko.observable();
    self.tipoClienteId = ko.observable();
}




function compruebaFiltros(id) {
    if (filtros) {
        vm.dFecha(filtros.dFecha);
        vm.hFecha(filtros.hFecha);
        loadEmpresas(filtros.empresaId);
        vm.sempresaId(filtros.empresaId);
        if (filtros.clienteId) cargaCliente(filtros.clienteId);
        if (id > 0) {
            setTimeout(function () {
                cargarFacturas2All(id)();
            }, 1000);

        } else {
            cargarFacturas2All()();
        }
    } else {
        //vm.sempresaId(2);
        loadEmpresas(2);
        estableceFechaEjercicio();
        if (id) {
            setTimeout(function () {
                cargarFacturas2All(id)();
            }, 1000);
        } else {
            cargarFacturas2All()();
        }

    }
}
function initTablaFacturas() {

    var buttonCommon = {
        exportOptions: {
            format: {
                body: function (data, row, column, node) {

                    // 👉 columnas numéricas (Base, Total, Cobrado, Devuelto, Pendiente)
                    if (column >= 9 && column <= 13) {
                        return numeroDbf(data);
                    } else {
                        // quitar iconos y botones
                        if (column === 0 || column === 19) {
                            return "";
                        } else {
                            return data;
                        }
                    }
                }
            }
        }
    };

    tablaFacturas = $('#dt_factura').DataTable({

        bSort: true,
        responsive: false,
        paging: true,
        pageLength: 100,
        stateSave: true,

        drawCallback: function () {
            var dt = this.api();

            calcularResumen(
                dt.rows({ search: 'applied' }).data().toArray()
            );
        },
         "initComplete": function () {
            var dt = this.api();

            dt.columns([5, 6, 16]).visible(false);
        },

        stateLoaded: function (settings, state) {
            state.columns.forEach(function (column, index) {
                $('#' + settings.sTableId + '-head-filter-' + index).val(column.search.search);
            });
        },

        aoColumnDefs: [
            { sType: "date-uk", aTargets: [6] }
        ],

        columnDefs: [
            {
                targets: 19, // 👉 columna botones (última)
                className: 'all'
            }
        ],
        "oColVis": {
            "buttonText": "Mostrar / ocultar columnas"
        },

        dom:
            "<'dt-toolbar'<'col-xs-12 col-sm-6'Br><'col-sm-6 col-xs-6 hidden-xs' 'C >>" +
            "rt" +
            "<'dt-toolbar-footer'<'col-sm-6 col-xs-12'i><'col-sm-6 col-xs-12'p>>",

        buttons: [
            'copy',
            'csv',
            $.extend(true, {}, buttonCommon, { extend: 'excel' }),
            {
                text: 'PDF',
                className: 'buttons-pdf buttons-html5',
                action: function () {
                    generarPdfFacturas();
                }
            },
            'print'
        ],

        autoWidth: true,

        language: {
            processing: "Procesando...",
            info: "Mostrando registros del _START_ al _END_ de un total de _TOTAL_ registros",
            infoEmpty: "Mostrando registros del 0 al 0 de un total de 0 registros",
            infoFiltered: "(filtrado de un total de _MAX_ registros)",
            loadingRecords: "Cargando...",
            zeroRecords: "No se encontraron resultados",
            emptyTable: "Ningún dato disponible en esta tabla",
            paginate: {
                first: "Primero",
                previous: "Anterior",
                next: "Siguiente",
                last: "Último"
            }
        },

        data: dataFacturas,

        columns: [

            // ICONO
            {
                data: "facturaId",
                render: function (data, type, row) {
                    return (row.contafich || row.contabilizada)
                        ? "<i class='fa fa-file'></i>"
                        : "<i class='fa fa-file-o'></i>";
                }
            },

            { data: "referencia" },
            { data: "emisorNombre" },
            { data: "receptorNombre" },
            { data: "vNum" },
            { data: "vFacR" },
            { data: "vFacD" },
            { data: "nombreAgente" },

            // FECHA
            {
                data: "fecha",
                render: data => moment(data).format('DD/MM/YYYY')
            },

            // BASE
            {
                data: "total",
                render: data => numeral(data).format('0,0.00')
            },

            // TOTAL
            {
                data: "totalConIva",
                render: data => numeral(data).format('0,0.00')
            },

            // 💰 COBRADO
            {
                data: "total_cobrado",
                render: data => numeral(data).format('0,0.00')
            },

            // 🔴 DEVUELTO
            {
                data: "total_devuelto",
                render: data => numeral(data).format('0,0.00')
            },

            // ⚖️ PENDIENTE
            {
                data: "pendiente",
                render: data => numeral(data).format('0,0.00')
            },

            // 🚦 ESTADO
            {
                data: "estado",
                render: function (data) {
                    let color = "label-default";

                    if (data === "COBRADO") color = "label-success";
                    else if (data === "DEVUELTO") color = "label-danger";
                    else if (data === "PARCIAL") color = "label-warning";

                    return `<span class="label ${color}">${data}</span>`;
                }
            },

            { data: "vFPago" },
            { data: "observaciones" },
            { data: "dirTrabajo" },
            {
                data: "ultimaNotaWeb",
                defaultContent: "",
                render: $.fn.dataTable.render.text()
            },

            // BOTONES
            {
                data: "facturaId",
                render: function (data, type, row) {

                    let bt1 = "";
                    if (!row.contabilizada || usuario.puedeEditar) {
                        bt1 = `<button class='btn btn-circle btn-danger'
                                onclick='compruebaNumero(${data},${row.departamentoId});'>
                                <i class='fa fa-trash-o'></i></button>`;
                    }

                    let bt2 = `<button class='btn btn-circle btn-success'
                                onclick='editFactura(${data});'>
                                <i class='fa fa-edit'></i></button>`;

                    let bt3 = `<button class='btn btn-circle btn-success'
                                onclick='printFactura2(${data});'>
                                <i class='fa fa-print'></i></button>`;

                    let bt4 = `<button class='btn btn-circle custom-btn'
                                data-bs-toggle='modal'
                                data-bs-target='#modalEnviarCorreo'
                                onclick="prepararCorreo(${row.clienteId}, ${data}, ${row.departamentoId})">
                                <i class='fa fa-envelope-o'></i></button>`;

                    return `<div class='pull-right'>${bt1} ${bt2} ${bt3} ${bt4}</div>`;
                }
            }
        ]
    });

    // ordenar fechas
    jQuery.extend(jQuery.fn.dataTableExt.oSort, {
        "date-uk-pre": a => {
            var ukDatea = a.split('/');
            return (ukDatea[2] + ukDatea[1] + ukDatea[0]) * 1;
        },
        "date-uk-asc": (a, b) => a < b ? -1 : a > b ? 1 : 0,
        "date-uk-desc": (a, b) => a < b ? 1 : a > b ? -1 : 0
    });

    // filtros
    $("#dt_factura thead th input[type=text]").on('keyup change', function () {
        tablaFacturas
            .column($(this).parent().index() + ':visible')
            .search(this.value)
            .draw();
    });

}

function datosOK() {
    // Segun se incorporen criterios de filtrado
    // habrá que controlarlos aquí
    $('#frmBuscar').validate({
        rules: {
            txtHastaFecha: {
                greaterThan: "#txtDesdeFecha"
            }

        },
        // Messages for form validation
        messages: {

        },
        // Do not change code below
        errorPlacement: function (error, element) {
            error.insertAfter(element.parent());
        }
    });
    return $('#frmBuscar').valid();
}

function loadTablaFacturas(data) {
    var dt = $('#dt_factura').dataTable();
    if (data !== null && data.length === 0) {
        data = null;
    }
    dt.fnClearTable();
    dt.fnAddData(data);
    dt.fnDraw();
}

function buscarFacturas() {
    var mf = function () {
        cargarFacturas2All()();
    };
    return mf;
}

function crearFactura() {
    var mf = function () {
        var url = "FacturaDetalle.html?FacturaId=0";
        window.open(url, '_new');
    };
    return mf;
}

function deleteFactura(id, departamentoId) {
    // mensaje de confirmación
    var url = myconfig.apiUrl + "/api/facturas/" + id;
    var mens = "¿Qué desea hacer con este registro?";
    mens += "<ul>"
    mens += "<li><strong>Descontabilizar:</strong> Elimina la marca de contabilizada, con lo que puede ser contabilizada de nuevo</li>";
    mens += "<li><strong>Borrar:</strong> Elimina completamente la factura. ¡¡ Atención !! Puede dejar huecos en los números de factura de la serie</li>";
    mens += "</ul>"
    $.SmartMessageBox({
        title: "<i class='fa fa-info'></i> Mensaje",
        content: mens,
        buttons: '[Cancelar][Descontabilizar factura][Borrar factura]'
    }, function (ButtonPressed) {
        if (ButtonPressed === "Borrar factura") {
            mens = "<ul>"
            mens += "<li><strong>¡¡ Atención !! Se borrá tambien la liquidación asociada a la factura</strong></li>";
            mens += "<li>¿Desea continuar?</li>";
            mens += "</ul>"
            $.SmartMessageBox({
                title: "<i class='fa fa-info'></i> Mensaje",
                content: mens,
                buttons: '[Cancelar][Borrar]'
            }, function (ButtonPressed2) {
                if (ButtonPressed2 === "Borrar") {
                    var data = {
                        factura: {
                            facturaId: id,
                            departamentoId: departamentoId
                        }
                    };
                    if (departamentoId == 7) {
                        url = myconfig.apiUrl + "/api/facturas/parte/relacionado/" + id;
                    }
                    llamadaAjax("POST", myconfig.apiUrl + "/api/facturas/desmarcar-prefactura/" + id, null, function (err) {
                        if (err) return;
                        llamadaAjax("DELETE", myconfig.apiUrl + "/api/liquidaciones/borrar-factura/" + id, data, function (err) {
                            if (err) return;
                            llamadaAjax("DELETE", url, data, function (err) {
                                if (err) return;
                                mostrarMensajeFacturaBorrada();
                                buscarFacturas()();
                            });
                        });
                    });
                }
                if (ButtonPressed2 === "Cancelar") {
                    // no hacemos nada (no quiere borrar)
                }
            });

        }
        if (ButtonPressed === "Descontabilizar factura") {
            var data = { facturaId: id };
            llamadaAjax("POST", myconfig.apiUrl + "/api/facturas/descontabilizar/" + id, null, function (err, data) {
                if (err) return;
                $('#chkTodos').prop('checked', false);
                if (data.changedRows > 0) {
                    mostrarMensajeFacturaDescontabilizada();
                } else {
                    mostrarMensajeFacturaNoCambiada();
                }
                buscarFacturas()();
            });
        }
        if (ButtonPressed === "Cancelar") {
            // no hacemos nada (no quiere borrar)
        }
    });
}

function compruebaNumero(facturaId, departamentoId) {
    llamadaAjax("GET", myconfig.apiUrl + "/api/facturas/buscar/ultimo/numero/conta/" + facturaId, null, function (err, reuslt) {
        if (err) return;
        if (reuslt == 'OK') {
            deleteFactura(facturaId, departamentoId);
        }
        else {
            mensError('Hay numeros posteriores, se va a dejar un hueco en contabilidad, no se puede borrar');
        }

    });
}

var mostrarMensajeFacturaDescontabilizada = function () {
    var mens = "La factura se ha descontabilizado correctamente.";
    mensNormal(mens);
}

var mostrarMensajeFacturaBorrada = function () {
    var mens = "La factura se ha borrado correctamente.";
    mensNormal(mens);
}

var mostrarMensajeFacturaNoCambiada = function () {
    var mens = "La factura NO se ha descontabilizado, es posible que no estubise contabilizada.";
    mensAlerta(mens);
}

function editFactura(id) {
    // hay que abrir la página de detalle de factura
    // pasando en la url ese ID
    cargaFacturas = true;
    var busquedaFacturas =
    {
        empresaId: vm.sempresaId(),
        dFecha: vm.dFecha(),
        hFecha: vm.hFecha(),
        clienteId: vm.sclienteId()
    }
    setCookie("filtro_facturas_cobros", JSON.stringify(busquedaFacturas), 1);
    var url = "FacturaDetalle.html?FacturaId=" + id + "&ConCobro=true";
    window.open(url, '_self');
}



function printFactura2(id) {
    var url = "InfFacturas.html?facturaId=" + id;
    window.open(url, '_new');
}

function printFactura(id) {
    llamadaAjax("GET", myconfig.apiUrl + "/api/facturas/" + id, null, function (err, data) {
        if (err) return;
        empresaId = data.empresaId;
        llamadaAjax("GET", myconfig.apiUrl + "/api/empresas/" + empresaId, null, function (err, empresa) {
            if (err) return;
            var shortid = "rJkSiTZ9g";
            if (empresa.infFacturas) shortid = empresa.infFacturas;
            var url = "/api/informes/facturas/" + id;
            if (shortid == "rJRv-UF3l" || shortid == "SynNJ46oe") {
                url = "/api/informes/facturas2/" + id;
            }
            llamadaAjax("GET", url, null, function (err, data) {
                if (err) return;
                informePDF(data, shortid);
            });
        });
    });
}

function informePDF(data, shortid) {
    var infData = {
        "template": {
            "shortid": shortid
        },
        "data": data
    }
    f_open_post("POST", myconfig.reportUrl + "/api/report", infData);
}

var f_open_post = function (verb, url, data, target) {
    var form = document.createElement("form");
    form.action = url;
    form.method = verb;
    form.target = target || "_blank";

    var input = document.createElement("textarea");
    input.name = "template[shortid]";
    input.value = data.template.shortid;
    form.appendChild(input);

    input = document.createElement("textarea");
    input.name = "data";
    input.value = JSON.stringify(data.data);
    form.appendChild(input);

    form.style.display = 'none';
    document.body.appendChild(form);
    form.submit();
};



function cargarFacturas2All(id) {
    var mf = function () {
        var dFecha = moment(vm.dFecha(), 'DD/MM/YYYY').format('YYYY-MM-DD');
        var hFecha = vm.hFecha();
        if (hFecha == '' || hFecha == undefined) hFecha = null;
        if (hFecha != null) {
            if (hFecha != null) hFecha = moment(hFecha, 'DD/MM/YYYY').format('YYYY-MM-DD');
            if (!(datosOK())) return;
        }
        let empid = vm.sempresaId() || 2;
        var clienteId = vm.sclienteId() || null;

        if (id) {
            var data = {
                id: id
            }

            // hay que buscar ese elemento en concreto
            $.ajax({
                type: "GET",
                url: myconfig.apiUrl + "/api/facturas/agente/cobros/" + id + "/" + empid,
                dataType: "json",
                contentType: "application/json",
                data: JSON.stringify(data),
                success: function (data, status) {
                    loadTablaFacturas(data);
                },
                error: function (err) {
                    mensErrorAjax(err);
                    // si hay algo más que hacer lo haremos aquí.
                }
            });
        } else {
            //if(!vm.sempresaId()) vm.sempresaId(2);

            $.ajax({
                type: "GET",
                url: myconfig.apiUrl + "/api/facturas/usuario/logado/departamento/all/cobros/"
                    + usuario.usuarioId + "/"
                    + vm.sdepartamentoId() + "/"
                    + dFecha + "/"
                    + hFecha + "/"
                    + empid + "/"
                    + clienteId,
                dataType: "json",
                contentType: "application/json",
                success: function (data, status) {
                    loadTablaFacturas(data);
                },
                error: function (err) {
                    mensErrorAjax(err);
                    // si hay algo más que hacer lo haremos aquí.
                }
            });
        }

    }
    return mf;
}

imprimirFactura = function () {
    var url = "InfFacturas.html";
    window.open(url, '_blank');
}

var limpiarFiltros = function () {
    var returnUrl = "FacturaCobrosGeneral.html?cleaned=true"
    deleteCookie('filtro_facturas_cobros');
    tablaFacturas.state.clear();
    window.open(returnUrl, '_self');
    //window.location.reload();
}

function loadEmpresas(id) {
    llamadaAjax("GET", "/api/empresas", null, function (err, data) {
        if (err) return;
        var empresas = [{ empresaId: null, nombre: "" }].concat(data);
        vm.posiblesEmpresas(empresas);
        vm.sempresaId(id);
        $("#cmbEmpresas").val([id]).trigger('change');
    });
}

function estableceFechaEjercicio() {
    //SI EL DIA ACTUAL ES MAYOR QUE EL 15 DE ENERO SE ESTABLECE EL CAMPO
    //DFECHA DE LA BUSQUEDA COMO EL PRIMER DIA DEL EJERCICIO ANTERIOR.
    //SI ES MAYOR SE ESTABLECE EL CAMPO DFECHA COMO EL PRIMER DIA DEL EJERCICIO ACTUAL.
    var fechaInicio;
    var fActual = new Date();
    var ano = fActual.getFullYear();

    var InicioEjercicio = new Date(ano + '-01-15');
    if (fActual > InicioEjercicio) {
        fechaInicio = moment(ano + '-01-01').format('DD/MM/YYYY');
        vm.dFecha(fechaInicio);
    } else {
        ano = ano - 1
        fechaInicio = moment(ano + '-01-01').format('DD/MM/YYYY');
        vm.dFecha(fechaInicio);
    }
}

function prepararCorreo(clienteId, facturaId, departamentoId) {
    vm.emailEnvio("");
    vm.depFactura("");
    vm.facturaId(facturaId);
    $('#modalEnviarCorreo').modal('show');
    llamadaAjax("GET", "/api/clientes/" + clienteId, null, function (err, data) {
        if (err) return;
        if (data) {
            vm.emailEnvio(data.emailFacturas);
            vm.depFactura(departamentoId);
        }
    });
}

function enviarCorreo() {
    if (!datosOK()) return;
    $('#modalEnviarCorreo').modal('hide');
    $('#progress').show();
    var url = myconfig.apiUrl + "/api/facturas/preparar-correo/unico/" + vm.facturaId() + "/" + vm.emailEnvio() + "/" + vm.depFactura();
    llamadaAjax("POST", url, null, function (err, data) {
        if (err) {
            $('#progress').hide();
            return;
        }
        llamadaAjax("PUT", '/api/facturas/borrar-directorio', null, function (err, data2) {
            if (err) {
                mensErrorAjax(err);
                $('#progress').hide();
                return;
            } else {
                mensNormal("Correo enviado correctamente");
                $('#progress').hide();
            }
        });
    });
}

function calcularResumen(data) {

    if (!data || data.length === 0) {
        $('#totalCobrado').text('0,00 €');
        $('#totalPendiente').text('0,00 €');
        $('#totalDevuelto').text('0,00 €');
        return;
    }
    let totalCobrado = 0;
    let totalPendiente = 0;
    let totalDevuelto = 0;

    data.forEach(f => {
        totalCobrado += Number(f.total_cobrado || 0);
        totalPendiente += Number(f.pendiente || 0);
        totalDevuelto += Number(f.total_devuelto || 0);
    });


    // pintar
    $('#totalCobrado').text(numeral(totalCobrado).format('0,0.00') + ' €');
    $('#totalPendiente').text(numeral(totalPendiente).format('0,0.00') + ' €');
    $('#totalDevuelto').text(numeral(totalDevuelto).format('0,0.00') + ' €');
}

function cambioEmpresa(empresaId) {
    if (!empresaId) return;
    buscarFacturas()();
}

var cargaCliente = function (id) {
    llamadaAjax("GET", "/api/clientes/" + id, null, function (err, data) {
        if (err) return;
        $('#txtCliente').val(data.nombre);
        vm.sclienteId(data.clienteId);
        vm.clienteId(data.clienteId);
    });
};

var initAutoCliente = function () {
    $("#txtCliente").autocomplete({
        source: function (request, response) {
            llamadaAjax("GET", "/api/clientes/?nombre=" + request.term, null, function (err, data) {
                if (err) return;

                var r = [];
                data.forEach(function (d) {
                    r.push({
                        value: d.nombre,
                        id: d.clienteId
                    });
                });

                response(r);
            });
        },
        minLength: 2,
        select: function (event, ui) {
            vm.sclienteId(ui.item.id);
            vm.clienteId(ui.item.id);
        },
        change: function (event, ui) {
            if (!ui.item) {
                vm.sclienteId(null);
                vm.clienteId(null);
            }
        }
    });

    $("#txtCliente").on("input", function () {
        if ($(this).val().trim() === "") {
            vm.sclienteId(null);
            vm.clienteId(null);
        }
    });
};

function generarPdfFacturas() {

    var jsPDF = window.jspdf.jsPDF;

    var doc = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
    });


    // --------------------------------------------------------
    // DATOS CABECERA
    // --------------------------------------------------------

    var empresa = $('#cmbEmpresas option:selected').text();
    var cliente = $('#cmbClientes option:selected').text();

    var desde = $('#txtDesdeFecha').val();
    var hasta = $('#txtHastaFecha').val();


    // --------------------------------------------------------
    // TÍTULO
    // --------------------------------------------------------

    doc.setFontSize(14);
    doc.text(empresa, 10, 10);

    doc.setFontSize(8);

    doc.text(
        'Desde: ' + desde +
        '    Hasta: ' + hasta +
        '    Cliente: ' + cliente,
        10,
        16
    );


    // --------------------------------------------------------
    // COLUMNAS A EXPORTAR
    // --------------------------------------------------------

    /*
     * Índices reales de tablaFacturas:
     *
     * 0  Icono
     * 1  Referencia
     * 2  Emisor
     * 3  Receptor
     * 4  Número
     * 5  Rectificativa
     * 6  Derivada
     * 7  Agente
     * 8  Fecha
     * 9  Base
     * 10 Total factura
     * 11 Cobrado
     * 12 Devuelto
     * 13 Pendiente
     * 14 Estado
     * 15 Forma de pago
     * 16 Observaciones
     * 17 Dir. Trabajo
     * 18 Botones
     */

    var nombresColumnas = {
        1: 'Referencia',
        2: 'Emisor',
        3: 'Receptor',
        4: 'Número',
        5: 'Rectificativa',
        6: 'Derivada',
        7: 'Agente',
        8: 'Fecha',
        9: 'Base',
        10: 'Total factura',
        11: 'Cobrado',
        12: 'Devuelto',
        13: 'Pendiente',
        14: 'Estado',
        15: 'Forma de pago',
        16: 'Observaciones',
        17: 'Dir. Trabajo',
        18: 'Última nota web'
    };


    // --------------------------------------------------------
    // COLUMNAS VISIBLES
    // --------------------------------------------------------

    var columnasExportadas = [];

    tablaFacturas.columns().every(function (index) {

        /*
         * Mantenemos el mismo criterio que tenías:
         *
         * - columnas 1 a 17
         * - columna 2 NO se exporta
         * - respetar COLVIS
         */

        if (
            index >= 1 &&
            index <= 18 &&
            index != 2 &&
            this.visible()
        ) {

            columnasExportadas.push(index);
        }

    });


    if (columnasExportadas.length === 0) {

        mensError('No hay columnas visibles para exportar');

        return;
    }


    // --------------------------------------------------------
    // CABECERAS
    // --------------------------------------------------------

    var head = [
        columnasExportadas.map(function (index) {
            return nombresColumnas[index] || '';
        })
    ];


    // --------------------------------------------------------
    // FILAS
    // --------------------------------------------------------

    /*
     * search: applied
     *      -> respeta filtros
     *
     * order: applied
     *      -> respeta orden
     *
     * page: all
     *      -> exporta TODAS las filas filtradas
     */

    var filas = tablaFacturas.rows({
        search: 'applied',
        order: 'applied',
        page: 'all'
    }).data();


    var body = [];


    filas.each(function (row) {

        var fila = [];

        columnasExportadas.forEach(function (columna) {

            var valor = '';


            switch (columna) {

                // REFERENCIA
                case 1:

                    valor = row.referencia || '';

                    break;


                // EMISOR
                case 2:

                    valor = row.emisorNombre || '';

                    break;


                // RECEPTOR
                case 3:

                    valor = row.receptorNombre || '';

                    break;


                // NÚMERO
                case 4:

                    valor = row.vNum || '';

                    break;


                // RECTIFICATIVA
                case 5:

                    valor = row.vFacR || '';

                    break;


                // DERIVADA
                case 6:

                    valor = row.vFacD || '';

                    break;


                // AGENTE
                case 7:

                    valor = row.nombreAgente || '';

                    break;


                // FECHA
                case 8:

                    valor = row.fecha
                        ? moment(row.fecha).format('DD/MM/YYYY')
                        : '';

                    break;


                // BASE
                case 9:

                    valor = numeral(row.total || 0).format('0,0.00');

                    break;


                // TOTAL FACTURA
                case 10:

                    valor = numeral(row.totalConIva || 0).format('0,0.00');

                    break;


                // COBRADO
                case 11:

                    valor = numeral(row.total_cobrado || 0).format('0,0.00');

                    break;


                // DEVUELTO
                case 12:

                    valor = numeral(row.total_devuelto || 0).format('0,0.00');

                    break;


                // PENDIENTE
                case 13:

                    valor = numeral(row.pendiente || 0).format('0,0.00');

                    break;


                // ESTADO
                case 14:

                    valor = row.estado || '';

                    break;


                // FORMA DE PAGO
                case 15:

                    valor = row.vFPago || '';

                    break;


                // OBSERVACIONES
                case 16:

                    valor = row.observaciones || '';

                    break;


                // DIRECCIÓN TRABAJO
                case 17:

                    valor = row.dirTrabajo || '';

                    break;

                // ÚLTIMA NOTA WEB
                case 18:

                    valor = row.ultimaNotaWeb || '';

                    break;
            }


            fila.push(valor);

        });


        body.push(fila);

    });


    // --------------------------------------------------------
    // ESTILOS POR POSICIÓN REAL DEL PDF
    // --------------------------------------------------------

    var columnStyles = {};


    columnasExportadas.forEach(function (columnaDT, posicionPDF) {

        switch (columnaDT) {

            case 1:     // Referencia

                columnStyles[posicionPDF] = {
                    cellWidth: 20
                };

                break;


            case 3:     // Receptor

                columnStyles[posicionPDF] = {
                    cellWidth: 30
                };

                break;


            case 4:     // Número

                columnStyles[posicionPDF] = {
                    cellWidth: 23
                };

                break;


            case 5:     // Rectificativa

                columnStyles[posicionPDF] = {
                    cellWidth: 18
                };

                break;


            case 6:     // Derivada

                columnStyles[posicionPDF] = {
                    cellWidth: 18
                };

                break;


            case 7:     // Agente

                columnStyles[posicionPDF] = {
                    cellWidth: 30
                };

                break;


            case 8:     // Fecha

                columnStyles[posicionPDF] = {
                    cellWidth: 18
                };

                break;


            case 9:     // Base

                columnStyles[posicionPDF] = {
                    cellWidth: 16,
                    halign: 'right'
                };

                break;


            case 10:    // Total factura

                columnStyles[posicionPDF] = {
                    cellWidth: 17,
                    halign: 'right'
                };

                break;


            case 11:    // Cobrado

                columnStyles[posicionPDF] = {
                    cellWidth: 17,
                    halign: 'right'
                };

                break;


            case 12:    // Devuelto

                columnStyles[posicionPDF] = {
                    cellWidth: 17,
                    halign: 'right'
                };

                break;


            case 13:    // Pendiente

                columnStyles[posicionPDF] = {
                    cellWidth: 17,
                    halign: 'right'
                };

                break;


            case 14:    // Estado

                columnStyles[posicionPDF] = {
                    cellWidth: 20
                };

                break;


            case 15:    // Forma pago

                columnStyles[posicionPDF] = {
                    cellWidth: 25
                };

                break;


            case 16:    // Observaciones

                columnStyles[posicionPDF] = {
                    cellWidth: 35
                };

                break;


            case 17:    // Dir. Trabajo

                columnStyles[posicionPDF] = {
                    cellWidth: 35
                };

                break;

            case 18:    // Última nota web

                columnStyles[posicionPDF] = {
                    cellWidth: 40
                };

                break;
        }

    });


    // --------------------------------------------------------
    // CREAR TABLA
    // --------------------------------------------------------

    doc.autoTable({

        head: head,
        body: body,

        startY: 18,

        margin: {
            top: 8,
            right: 4,
            bottom: 8,
            left: 4
        },

        styles: {
            fontSize: 7.5,
            cellPadding: 0.8,
            overflow: 'linebreak',
            valign: 'middle'
        },

        headStyles: {
            fontSize: 7.5,
            fontStyle: 'bold',
            halign: 'left'
        },

        columnStyles: columnStyles,

        horizontalPageBreak: true,
        horizontalPageBreakBehaviour: 'immediately',

        didParseCell: function (data) {

            if (data.section === 'head') {

                var indiceDT = columnasExportadas[data.column.index];

                // Base, Total factura, Cobrado, Devuelto y Pendiente
                if (indiceDT >= 9 && indiceDT <= 13) {
                    data.cell.styles.halign = 'right';
                }
            }
        },

        didDrawPage: function () {

            var pageWidth = doc.internal.pageSize.getWidth();
            var pageHeight = doc.internal.pageSize.getHeight();

            doc.setFontSize(7);

            doc.text(
                'Página ' + doc.internal.getNumberOfPages(),
                pageWidth - 25,
                pageHeight - 5
            );
        }

    });

    // --------------------------------------------------------
    // GUARDAR
    // --------------------------------------------------------

    var nombreEmpresa = empresa
        .replace(/[\/\\:*?"<>|]/g, '')
        .trim();


    doc.save(
        'Facturas_' +
        nombreEmpresa +
        '.pdf'
    );
}