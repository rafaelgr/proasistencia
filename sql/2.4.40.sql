CREATE USER 'claude_consultas'@'localhost'
IDENTIFIED BY '20Aritel23';


GRANT SELECT ON `proasistencia`.`actuaciones` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`agente_ia_consumos` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`agente_ia_tarifas` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`agrupaciones` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`antcol` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`antcol_serviciados` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`antenas_nueva` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`antprove_bases` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`antprove_lineas` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`antprove_retenciones` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`antprove_serviciados` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`antprove_serviciados_amortizaciones` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`articulos` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`audit_facproves` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`audit_facturas` TO 'claude_consultas'@'localhost';

GRANT SELECT ON `proasistencia`.`contactosexpediente` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`contratorenovados` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`contratos_bases` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`contratos_comisionistas` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`contratos_lineas` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`contrato_adicionales` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`contrato_cliente_mantenimiento_comisionistas` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`contrato_planificacion` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`contrato_planificacion_temporal` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`contrato_porcentajes` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`contrato_tecnicos` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`contratro_tasasvisado` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`correos` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`cristaleria_nueva` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`departamentos` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`documentospago_facproves` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`documentos_pago` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`electricidad_nueva` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`empresas_series` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`estados_actuacion` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`estados_expediente` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`estados_partes` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`estados_partes_profesional` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`estados_presupuesto` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`expedientes` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`facprove_antproves` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`facprove_bases` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`facprove_lineas` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`facprove_retenciones` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`facprove_serviciados` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`facturas_bases` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`facturas_lineas` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`factura_antcliens` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`fontaneria_nueva` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`formas_pago` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`grupo_articulo` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`indicecorrector_profesiones` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`indices_correctores` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`liquidacion_comercial` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`liquidacion_comercial_obras` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`locales_afectados` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`mensajes` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`motivos_baja` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`notasweb` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`ofertas_bases` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`ofertas_lineas` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`oferta_porcentajes` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`paises` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`partes` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`partesactuliza` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`parteslineaactuliza` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`partes_lineas` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`partes_locales` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`parte_fotos` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`pintura_nueva` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`plantillas_correo_facturas` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`poceria_nueva` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`prefacturaauto_antcliens` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`prefacturasauto_bases` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`prefacturasauto_lineas` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`prefacturas_bases` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`prefacturas_bases_temporal` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`prefacturas_lineas` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`prefacturas_lineas_actualizadas` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`prefacturas_lineas_temporal` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`prefactura_antcliens` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`profesiones_departamentos` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`propuestas` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`propuesta_lineas` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`rechazos_presupuesto` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`reparaciones` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`servicios` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`subcontrata_propuestas` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`tarifas_cliente` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`tarifas_cliente_lineas` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`tarifas_proveedor` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`tarifas_proveedor_copy` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`tarifas_proveedor_lineas` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`tarifas_proveedor_lineas_copy` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`tarifa_1` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`tarifa_2` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`tarifa_azul` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`tarifa_verde` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`textos_predeterminados` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`tipoproyecto_profesiones` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`tipos_comerciales` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`tipos_forma_pago` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`tipos_garantia` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`tipos_iva` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`tipos_mantenimiento` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`tipos_operaciones` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`tipos_profesionales` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`tipos_proveedor` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`tipos_proyecto` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`tipos_texto` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`tipos_via` TO 'claude_consultas'@'localhost';
GRANT SELECT ON `proasistencia`.`unidades` TO 'claude_consultas'@'localhost';

GRANT SELECT (
    clienteId,
    proId,
    nombre,
    nombreComercial,
    fechaAlta,
    fechaBaja,
    activa,
    formaPagoId,
    tipoClienteId,
    codigo,
    comercialId,
    agrupacion,
    motivoBajaId,
    tarifaId,
    colaboradorId,
    tipoIvaId,
    facturarPorEmail,
    limiteCredito
)
ON `proasistencia`.`clientes`
TO 'claude_consultas'@'localhost';

GRANT SELECT (
    proveedorId,
    nombre,
    fechaAlta,
    fechaBaja,
    motivoBajaId,
    formaPagoId,
    codigo,
    codigoProfesional,
    tipoProveedor,
    tipoProfesionalId,
    fianza,
    fianzaAcumulada,
    revisionFianza,
    retencionFianza,
    tarifaId,
    tipoIvaId,
    serie,
    departamentoId,
    codigoRetencion,
    paisId,
    emitirFacturas,
    cerTitularidad,
    empresaId,
    activa,
    categoriaProfesional,
    nivelFormativoSalud,
    cerFormativoSalud
)
ON `proasistencia`.`proveedores`
TO 'claude_consultas'@'localhost';

GRANT SELECT (
    comercialId,
    proId,
    nombre,
    fechaAlta,
    fechaBaja,
    activa,
    tipoComercialId,
    formaPagoId,
    ascComercialId,
    porComer,
    motivoBajaId,
    tarifaId,
    proveedorId,
    sel,
    categoriaProfesional,
    nivelFormativoSalud,
    tipoProfesionalId
)
ON `proasistencia`.`comerciales`
TO 'claude_consultas'@'localhost';

GRANT SELECT (
    contratoId,
    tipoContratoId,
    referencia,
    tipoProyectoId,
    empresaId,
    clienteId,
    mantenedorId,
    agenteId,
    fechaContrato,
    coste,
    porcentajeBeneficio,
    importeBeneficio,
    ventaNeta,
    porcentajeAgente,
    importeAgente,
    importeCliente,
    importeMantenedor,
    formaPagoId,
    total,
    totalConIva,
    fechaInicio,
    fechaFinal,
    fechaCierreContrato,
    fechaPrimeraFactura,
    ofertaId,
    fechaOriginal,
    facturaParcial,
    preaviso,
    antContratoId,
    ascContratoId,
    porcentajeRetencion,
    fechaSiguientesFacturas,
    contratoCerrado,
    liquidarBasePrefactura,
    sel,
    servicioId,
    intereses,
    certificacionFinal,
    firmaActa,
    fechaFirmaActa,
    firmaActaDF,
    fechaFirmaActaDF,
    fechaCertFinal,
    contratoIntereses,
    externo,
    beneficioLineal,
    fechaRenovacionIpc,
    ipc,
    renovar,
    precioActualizado,
    importeAnualRenovacion,
    fechaFinAlquiler,
    antTotalCliente,
    fechaActulizacionContrato,
    resumenJefeObraId,
    resumenPtoAceptado,
    fechaFormalizacionContrato,
    visualizaEnErp,
    erpId,
    contratoInteresesId,
    fechaJunta,
    direccionFacultativaId,
    ajusteCertFinal
)
ON `proasistencia`.`contratos`
TO 'claude_consultas'@'localhost';

GRANT SELECT (
    facturaId,
    ano,
    numero,
    serie,
    tipoProyectoId,
    fecha,
    empresaId,
    clienteId,
    contratoClienteMantenimientoId,
    emisorNombre,
    receptorNombre,
    total,
    totalConIva,
    formaPagoId,
    sel,
    totalAlCliente,
    coste,
    generada,
    porcentajeBeneficio,
    porcentajeAgente,
    contratoId,
    periodo,
    porcentajeRetencion,
    importeRetencion,
    retenGarantias,
    mantenedorDesactivado,
    prefacturaId,
    prefacturaAutoId,
    enviadaCorreo,
    devuelta,
    contabilizada,
    departamentoId,
    noCalculadora,
    importeAnticipo,
    restoCobrar,
    noContabilizar,
    esSegura,
    liquidadaAgente,
    liquidadaComercial,
    noCobro,
    numLetra,
    beneficioLineal,
    rectificativaId,
    derivadaId
)
ON `proasistencia`.`facturas`
TO 'claude_consultas'@'localhost';

GRANT SELECT (
    prefacturaId,
    ano,
    numero,
    serie,
    tipoProyectoId,
    fecha,
    empresaId,
    clienteId,
    contratoClienteMantenimientoId,
    emisorNombre,
    receptorNombre,
    total,
    totalConIva,
    formaPagoId,
    sel,
    facturaId,
    totalAlCliente,
    restoCobrar,
    coste,
    generada,
    porcentajeBeneficio,
    porcentajeAgente,
    contratoId,
    periodo,
    porcentajeRetencion,
    importeRetencion,
    retenGarantias,
    mantenedorDesactivado,
    departamentoId,
    noCalculadora,
    contratoPorcenId,
    contPlanificacionId,
    fechaRecibida,
    fechaGestionCobros,
    numLetra,
    beneficioLineal,
    noFacturar,
    prefacturaInteresesId,
    esCobrado,
    devueltaActa
)
ON `proasistencia`.`prefacturas`
TO 'claude_consultas'@'localhost';

GRANT SELECT (
    prefacturaAutoId,
    ano,
    numero,
    serie,
    tipoProyectoId,
    fecha,
    empresaId,
    clienteId,
    contratoClienteMantenimientoId,
    emisorNombre,
    receptorNombre,
    total,
    totalConIva,
    formaPagoId,
    sel,
    totalAlCliente,
    coste,
    generada,
    porcentajeBeneficio,
    porcentajeAgente,
    contratoId,
    periodo,
    porcentajeRetencion,
    importeRetencion,
    mantenedorDesactivado,
    enviadaCorreo,
    devuelta,
    facturada,
    departamentoId,
    noCalculadora,
    importeAnticipo,
    restoCobrar,
    noContabilizar,
    facturaId
)
ON `proasistencia`.`prefacturasauto`
TO 'claude_consultas'@'localhost';

GRANT SELECT (
    antClienId,
    ano,
    numero,
    serie,
    fecha,
    clienteId,
    empresaId,
    empresaId2,
    emisorNombre,
    receptorNombre,
    total,
    totalConIva,
    formaPagoId,
    sel,
    totalAlCliente,
    coste,
    porcentajeBeneficio,
    porcentajeAgente,
    contratoId,
    periodo,
    porcentajeRetencion,
    importeRetencion,
    numeroAnticipoCliente,
    contabilizada,
    visada,
    facturaId,
    departamentoId,
    noContabilizar,
    parteLineaId,
    servicioId,
    noFactura
)
ON `proasistencia`.`antclien`
TO 'claude_consultas'@'localhost';

GRANT SELECT (
    antproveId,
    fecha,
    proveedorId,
    empresaId,
    empresaId2,
    emisorNombre,
    receptorNombre,
    total,
    totalConIva,
    formaPagoId,
    sel,
    totalAlCliente,
    coste,
    porcentajeBeneficio,
    porcentajeAgente,
    contratoId,
    periodo,
    porcentajeRetencion,
    importeRetencion,
    numeroAnticipoProveedor,
    noContabilizar,
    contabilizada,
    noFactura,
    visada,
    facproveId,
    departamentoId,
    completo,
    servicioId,
    esColaborador,
    tipoComercialId,
    tipoComercialNombre,
    comercialId
)
ON `proasistencia`.`antprove`
TO 'claude_consultas'@'localhost';

GRANT SELECT (
    facproveId,
    ano,
    numero,
    serie,
    tipoProyectoId,
    fecha,
    proveedorId,
    empresaId,
    empresaId2,
    emisorNombre,
    receptorNombre,
    total,
    totalConIva,
    formaPagoId,
    sel,
    totalAlCliente,
    coste,
    porcentajeBeneficio,
    porcentajeAgente,
    contratoId,
    periodo,
    porcentajeRetencion,
    importeRetencion,
    numeroFacturaProveedor,
    numeroFacturaProveedor2,
    ref,
    fecha_recepcion,
    fecha_recepcion2,
    noContabilizar,
    contabilizada,
    visada,
    antproveId,
    departamentoId,
    numregisconta,
    fianza,
    importeAnticipo,
    contado,
    restoPagar,
    tipoOperacionId,
    enviadaCorreo,
    esColaborador,
    codintra,
    externa
)
ON `proasistencia`.`facprove`
TO 'claude_consultas'@'localhost';

GRANT SELECT (
    ofertaId,
    tipoOfertaId,
    referencia,
    tipoProyectoId,
    empresaId,
    clienteId,
    mantenedorId,
    agenteId,
    fechaOferta,
    coste,
    porcentajeBeneficio,
    importeBeneficio,
    ventaNeta,
    porcentajeAgente,
    importeAgente,
    importeCliente,
    rappelAgente,
    importeMantenedor,
    formaPagoId,
    total,
    totalConIva,
    fechaAceptacionOferta,
    contratoId,
    servicioId,
    creadaApp,
    beneficioLineal,
    expedienteId,
    esCoste,
    comercialId,
    jefeGrupoId,
    jefeObrasId,
    oficinaTecnicaId,
    asesorTecnicoId,
    valorado,
    desglosado,
    ofertaCosteId,
    incrementoMediciones,
    tituloId,
    conceptoExcluidoId,
    sistemaPagoId,
    mostrarIva,
    esTecnico,
    esAdicional,
    visualizaEnErp
)
ON `proasistencia`.`ofertas`
TO 'claude_consultas'@'localhost';

GRANT SELECT (
    prefacturaTempId,
    ano,
    numero,
    serie,
    tipoProyectoId,
    fecha,
    empresaId,
    clienteId,
    contratoClienteMantenimientoId,
    emisorNombre,
    receptorNombre,
    total,
    totalConIva,
    formaPagoId,
    sel,
    facturaId,
    totalAlCliente,
    restoCobrar,
    coste,
    generada,
    porcentajeBeneficio,
    porcentajeAgente,
    contratoId,
    periodo,
    porcentajeRetencion,
    importeRetencion,
    retenGarantias,
    mantenedorDesactivado,
    departamentoId,
    noCalculadora,
    contratoPorcenId,
    contPlanificacionTempId,
    fechaRecibida,
    fechaGestionCobros,
    numLetra,
    beneficioLineal,
    prefacturaInteresesTempId
)
ON `proasistencia`.`prefacturas_temporal`
TO 'claude_consultas'@'localhost';

GRANT SELECT (
    empresaId,
    proId,
    nombre,
    fechaAlta,
    fechaBaja,
    activa,
    seriePre,
    serieFac,
    serieFacS,
    serieFacR,
    serieFacRep
)
ON `proasistencia`.`empresas`
TO 'claude_consultas'@'localhost';