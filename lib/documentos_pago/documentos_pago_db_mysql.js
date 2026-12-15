// unidades_db_mysql
// Manejo de la tabla unidades en la base de datos
var mysql = require("mysql"); // librería para el acceso a bases de datos MySQL
const mysql2 = require('mysql2/promise');
const merge = require('easy-pdf-merge');
var fs = require('fs');
const fsp = require('fs').promises
var path = require('path');
var moment = require("moment");
const archiver = require('archiver');
var Stimulsoft = require('stimulsoft-reports-js');
var parametrosDb = require('../parametros/parametros_db_mysql');
const AWS = require('aws-sdk');
const crypto = require('crypto');
const facturasProveedoresDb = require(
	'../facturas_proveedores/facturasProveedores_db_mysql'
);
const empresasDb = require('../empresas/empresas_db_mysql');




const obtenerConfiguracion = function () {
	return configuracion = {
		host: process.env.BASE_MYSQL_HOST,
		user: process.env.BASE_MYSQL_USER,
		password: process.env.BASE_MYSQL_PASSWORD,
		database: process.env.BASE_MYSQL_DATABASE,
		port: process.env.BASE_MYSQL_PORT,
		charset: process.env.BASE_MYSQL_CHARSET
	}
}

const obtenerConfiguracionDB = function (db) {
	return configuracion = {
		host: process.env.BASE_MYSQL_HOST,
		user: process.env.BASE_MYSQL_USER,
		password: process.env.BASE_MYSQL_PASSWORD,
		database: db,
		port: process.env.BASE_MYSQL_PORT,
		charset: process.env.BASE_MYSQL_CHARSET
	}
}




// comprobarDocumentoPago
// comprueba que tiene la estructura de objeto mínima
// necesaria para guardarlo en la base de datos
// Por ejemplo, que es del tipo correcto y tiene los atributos 
// adecuados.
function comprobarDocumentoPago(documentoPago) {
	// debe ser objeto del tipo que toca
	var comprobado = "object" === typeof documentoPago;
	// en estas propiedades no se admiten valores nulos
	comprobado = (comprobado && documentoPago.hasOwnProperty("documentoPagoId"));
	comprobado = (comprobado && documentoPago.hasOwnProperty("nombre"));
	comprobado = (comprobado && documentoPago.hasOwnProperty("fecha"));

	return comprobado;
}



module.exports.getDocumentosPago = async () => {
	let conn = undefined;
	var documentos = null;
	return new Promise(async (resolve, reject) => {
		try {
			conn = await mysql2.createConnection(obtenerConfiguracion());
			var sql = "SELECT d.*,";
			sql += " df.facproveId,";
			sql += " f.numeroFacturaProveedor,";
			sql += " f.ref,";
			sql += " f.fecha AS fechaFactura,";
			sql += " f.fecha_recepcion AS fechaRecepcionFactura,";
			sql += " f.total,"
			sql += " f.totalConIva,";
			sql += " f.nombreFacprovePdf,";
			sql += " p.nombre AS proveedorNombre";
			//
			sql += " df.antproveId,";
			sql += " a.numeroAnticipoProveedor,";
			sql += " a.fecha AS fechaAnticipo,";
			sql += " a.total AS totalAnticipo,"
			sql += " a.totalConIva AS totalConIvaAnticipo,",
				sql += " p2.nombre AS proveedorNombreAnticipo";
			//
			sql += " FROM documentos_pago AS d";
			sql += " LEFT JOIN documentospago_facproves AS df ON df.documentoPagoId = d.documentoPagoId";
			sql += " LEFT JOIN facprove AS f ON f.facproveId = df.facproveId";
			sql += " LEFT JOIN antprove AS a ON a.antproveId = df.antproveId";
			sql += " LEFT JOIN proveedores AS p ON p.proveedorId = f.proveedorId";
			sql += " LEFT JOIN proveedores AS p2 ON p2.proveedorId = a.proveedorId";
			sql += " ORDER BY d.documentoPagoId DESC, d.fecha DESC"

			const [resp] = await conn.query(sql);
			documentos = resp;
			await conn.end();
			if (resp.length > 0) {
				documentos = resp;
				documentos = ProcesaDocumentosObj(documentos);
			}
			resolve(documentos);

		} catch (error) {
			if (conn) {
				if (!conn.connection._closing) await conn.end();
			}
			reject(error)
		}

	});
}

module.exports.getDocumentosPago2 = async (dFecha, hFecha, empresaId, proveedorId) => {
	let conn = undefined;
	var documentos = null;
	return new Promise(async (resolve, reject) => {
		try {
			conn = await mysql2.createConnection(obtenerConfiguracion());
			var sql = "SELECT d.*,";
			sql += " df.facproveId,";
			sql += " f.numeroFacturaProveedor,";
			sql += " f.ref,";
			sql += " f.fecha AS fechaFactura,";
			sql += " f.fecha_recepcion AS fechaRecepcionFactura,";
			sql += " f.total,"
			sql += " f.totalConIva,";
			sql += " f.nombreFacprovePdf,";
			sql += " p.nombre AS proveedorNombre";
			sql += " FROM documentos_pago AS d";
			sql += " LEFT JOIN documentospago_facproves AS df ON df.documentoPagoId = d.documentoPagoId";
			sql += " LEFT JOIN facprove AS f ON f.facproveId = df.facproveId";
			sql += " LEFT JOIN proveedores AS p ON p.proveedorId = f.proveedorId";
			sql += " WHERE true";
			if (empresaId > 0) {
				sql += " AND f.empresaId = ?";
			}
			sql = mysql.format(sql, empresaId);
			if (dFecha != 0) {
				sql += " AND d.fecha >= ?";
				sql = mysql.format(sql, dFecha);
			}
			if (hFecha != 0) {
				sql += " AND d.fecha = ?";
				sql = mysql.format(sql, hFecha);
			}
			if (proveedorId > 0) {
				sql += " AND f.proveedorId = ?";
				sql = mysql.format(sql, proveedorId);
			}
			const [resp] = await conn.query(sql);
			documentos = resp;
			await conn.end();
			if (resp.length > 0) {
				documentos = resp;
				documentos = ProcesaDocumentosObj(documentos);
			}
			resolve(documentos);

		} catch (error) {
			if (conn) {
				if (!conn.connection._closing) await conn.end();
			}
			reject(error)
		}

	});
}


module.exports.getDocumentosPagoFactura = async (facproveId) => {
	let conn = undefined;
	var documentos = null;
	return new Promise(async (resolve, reject) => {
		try {
			conn = await mysql2.createConnection(obtenerConfiguracion());
			var sql = "SELECT d.*,";
			sql += " df.facproveId,";
			sql += " f.numeroFacturaProveedor,";
			sql += " f.ref,";
			sql += " f.fecha AS fechaFactura,";
			sql += " f.fecha_recepcion AS fechaRecepcionFactura,";
			sql += " f.total,"
			sql += " f.totalConIva,";
			sql += " f.nombreFacprovePdf,";
			sql += " p.nombre AS proveedorNombre";
			sql += " FROM documentos_pago AS d";
			sql += " LEFT JOIN documentospago_facproves AS df ON df.documentoPagoId = d.documentoPagoId";
			sql += " LEFT JOIN facprove AS f ON f.facproveId = df.facproveId";
			sql += " LEFT JOIN proveedores AS p ON p.proveedorId = f.proveedorId";
			sql += " WHERE true";
			if (facproveId > 0) {
				sql += " AND df.facproveId = ?";
				sql = mysql.format(sql, facproveId);
			}

			const [resp] = await conn.query(sql);
			documentos = resp;
			await conn.end();
			if (resp.length > 0) {
				documentos = resp;
				//documentos = ProcesaDocumentosObj(documentos);
			}
			resolve(documentos);

		} catch (error) {
			if (conn) {
				if (!conn.connection._closing) await conn.end();
			}
			reject(error)
		}

	});
}



module.exports.getFacturasdocpago = async (dFecha, hFecha, empresaId, proveedorId, formaPagoId) => {
	let conn = undefined;
	var documentos = null;
	return new Promise(async (resolve, reject) => {
		try {
			conn = await mysql2.createConnection(obtenerConfiguracion());
			var sql = "UPDATE facprove AS f";
			sql += " LEFT JOIN documentospago_facproves AS df ON df.facproveId = f.facproveId";
			sql += " LEFT JOIN documentos_pago AS d ON d.documentoPagoId = df.documentoPagoId";
			sql += " SET f.sel = 0"
			sql += " WHERE f.contabilizada = 1";
			if (empresaId > 0) {
				sql += " AND f.empresaId = ?";
			}
			sql = mysql.format(sql, empresaId);
			if (dFecha != 0) {
				sql += " AND f.fecha_recepcion >= ?";
				sql = mysql.format(sql, dFecha);
			}
			if (hFecha != 0) {
				sql += " AND f.fecha_recepcion <= ?";
				sql = mysql.format(sql, hFecha);
			}
			if (proveedorId > 0) {
				sql += " AND f.proveedorId = ?";
				sql = mysql.format(sql, proveedorId);
			}
			if (formaPagoId > 0) {
				sql += " AND f.formaPagoId = ?";
				sql = mysql.format(sql, formaPagoId);
			}
			const [resp1] = await conn.query(sql);

			sql = "SELECT DISTINCT";
			sql += " ' ' AS empty,"
			sql += " d.pdf,";
			sql += " d.documentoPagoId,"
			sql += " f.facproveId,"
			sql += " f.empresaId,"
			sql += " f.proveedorId,"
			sql += " f.numeroFacturaProveedor,";
			sql += " f.ref,";
			sql += " f.fecha AS fechaFactura,";
			sql += " f.fecha_recepcion AS fecharecepcionFactura,";
			sql += " f.emisorNombre AS emisorNombre,";
			sql += " f.receptorNombre AS receptorNombre,";
			sql += " f.total,";
			sql += " f.totalConIva,";
			sql += " f.nombreFacprovePdf";
			sql += " FROM facprove AS f";
			sql += " LEFT JOIN documentospago_facproves AS df ON df.facproveId = f.facproveId";
			sql += " LEFT JOIN documentos_pago AS d ON d.documentoPagoId = df.documentoPagoId";
			sql += " WHERE f.contabilizada = 1";
			if (empresaId > 0) {
				sql += " AND f.empresaId = ?";
			}
			sql = mysql.format(sql, empresaId);
			if (dFecha != 0) {
				sql += " AND f.fecha_recepcion >= ?";
				sql = mysql.format(sql, dFecha);
			}
			if (hFecha != 0) {
				sql += " AND f.fecha_recepcion <= ?";
				sql = mysql.format(sql, hFecha);
			}
			if (proveedorId > 0) {
				sql += " AND f.proveedorId = ?";
				sql = mysql.format(sql, proveedorId);
			}
			if (formaPagoId > 0) {
				sql += " AND f.formaPagoId = ?";
				sql = mysql.format(sql, formaPagoId);
			}
			sql += "ORDER BY f.fecha_recepcion DESC, f.facproveId DESC";

			const [resp2] = await conn.query(sql);
			documentos = resp2;
			await conn.end();
			if (resp2.length > 0) {
				documentos = resp2;
			}
			resolve(documentos);

		} catch (error) {
			if (conn) {
				if (!conn.connection._closing) await conn.end();
			}
			reject(error)
		}

	});
}




module.exports.postFacprovesDocPagoExportar = async (conDocpago, dFecha, hFecha, empresaId, proveedorId, formaPagoId) => {
	let conn = undefined;
	var documentos = null;
	let [result2] = [];
	let [result3] = [];
	return new Promise(async (resolve, reject) => {
		try {
			conn = await mysql2.createConnection(obtenerConfiguracion());
			var sql = "SELECT d.*,";
			sql += " f.facproveId,";
			sql += " f.numeroFacturaProveedor,";
			sql += " f.ref,";
			sql += " f.fecha_recepcion AS fechaRecepcion,";
			sql += " f.fecha AS fechaFactura,";
			sql += " f.total,"
			sql += " f.totalConIva,";
			sql += " COALESCE(f.totalConIva - f.total, 0) AS cuota,"
			sql += " f.nombreFacprovePdf,";
			sql += " p.nombre AS proveedorNombre";
			sql += " FROM facprove AS f";
			sql += " LEFT JOIN documentospago_facproves AS df ON df.facproveId = f.facproveId";
			sql += " LEFT JOIN documentos_pago AS d ON d.documentoPagoId = df.documentoPagoId";
			sql += " LEFT JOIN proveedores AS p ON p.proveedorId = f.proveedorId";
			sql += " WHERE f.empresaId = ? AND f.sel = 1 AND contabilizada = 1";
			sql = mysql.format(sql, empresaId);
			if (dFecha != 0) {
				sql += " AND f.fecha_recepcion >= ?";
				sql = mysql.format(sql, dFecha);
			}
			if (hFecha != 0) {
				sql += " AND f.fecha_recepcion <= ?";
				sql = mysql.format(sql, hFecha);
			}
			if (proveedorId > 0) {
				sql += " AND f.proveedorId = ?";
				sql = mysql.format(sql, proveedorId);
			}
			if (formaPagoId > 0) {
				sql += " AND f.formaPagoId = ?";
				sql = mysql.format(sql, formaPagoId);
			}
			sql += "ORDER BY f.fecha_recepcion DESC, f.facproveId DESC"
			const [resp] = await conn.query(sql);
			documentos = resp;
			//procesamos los documentos
			await conn.end();
			if (resp.length > 0) {
				let descargas = ProcesaDocumentos(documentos);
				await borrarDirectorios();
				await descargaFacturas(descargas);

				if (conDocpago) {
					await descargaDocumentos(descargas);
				}
				const [result] = await exportarDocumentospago(descargas, conDocpago);
				if ([result]) [result2] = await crearReportExportacion(documentos, dFecha, hFecha, empresaId, proveedorId);
				await borrarDirectorios();
				resolve([result3]);
			} else {
				resolve(null);
			}

		} catch (error) {
			if (conn) {
				if (!conn.connection._closing) await conn.end();
			}
			await borrarDirectorios();
			reject(error)
		}

	});
}

var ProcesaDocumentos = function (doc) {
	//if((doc.length == 1 && !doc[0].departamentoId) || (doc.length == 1 && !doc[0].antproveId)) return doc;
	var antdoc = null;
	var cont = 1;
	var regs = [];
	var depObj = {

	};

	var tipObj = {

	};

	doc.forEach(d => {
		//el primer registro siempre se procesa
		if (antdoc) {
			// si se trata de el mismo documento de pago solo adjuntamos la factura
			if (antdoc == d.facproveId) {
				depObj = {
					pdf: d.pdf,
					nombre: d.nombre,
					documentoPagoId: d.documentoPagoId
				};

				tipObj.documentosPago.push(depObj);
				depObj = {}; //una vez incluida la factura en el documento se limpian los datos

			} else {
				//si es otro documento de pago guardamos el anterior y creamos otro
				regs.push(tipObj);
				tipObj = {
					facproveId: d.facproveId,
					fecha: d.fecha,
					numeroFacturaProveedor: d.numeroFacturaProveedor,
					ref: d.ref,
					fechaRecepcion: d.fechaRecepcion,
					fechaFactura: d.fechaFactura,
					total: d.total,
					totalConIva: d.totalConIva,
					cuota: d.cuota,
					nombreFacprovePdf: d.nombreFacprovePdf,
					proveedorNombre: d.proveedorNombre,
					documentosPago: []
				};
				if (d.documentoPagoId) {//procesamos las departamentos
					depObj = {
						pdf: d.pdf,
						nombre: d.nombre,
						documentoPagoId: d.documentoPagoId
					};
					tipObj.documentosPago.push(depObj);
					depObj = {}; //una vez incluido el documento de pago en la factura se limpian los datos
				}
				antdoc = d.facproveId;
			}

		}
		if (!antdoc) {
			tipObj = {
				facproveId: d.facproveId,
				fecha: d.fecha,
				numeroFacturaProveedor: d.numeroFacturaProveedor,
				ref: d.ref,
				fechaRecepcion: d.fechaRecepcion,
				fechaFactura: d.fechaFactura,
				total: d.total,
				totalConIva: d.totalConIva,
				cuota: d.cuota,
				nombreFacprovePdf: d.nombreFacprovePdf,
				proveedorNombre: d.proveedorNombre,
				documentosPago: []
			};
			if (d.documentoPagoId) {//procesamos las departamentos
				depObj = {
					pdf: d.pdf,
					nombre: d.nombre,
					documentoPagoId: d.documentoPagoId
				};
				tipObj.documentosPago.push(depObj);
				depObj = {}; //una vez incluido el documento de pago en la factura se limpian los datos
			}

			antdoc = d.facproveId;
		}

		//si se trata del ultimo registro lo guardamos
		if (cont == doc.length) {
			regs.push(tipObj);
		}
		cont++;
	});

	return regs;
}

var descargaFacturas = async (documentos) => {
	return new Promise(async (resolve, reject) => {
		if (documentos.length == 0) resolve(null);
		try {
			var cont = 0;
			var p = await parametrosDb.getParametroNuevo(0);
			var facturas = [];
			var out = []
			var facDir = process.env.FACTURA_PROVEEDOR_DIR;
			var documDir = process.env.DOC_PAGO_DIR;
			var data = {};
			AWS.config.region = p.bucket_region_server; // Región
			AWS.config.credentials = new AWS.CognitoIdentityCredentials({
				IdentityPoolId: p.identity_pool_server,
			});
			var s3 = new AWS.S3();

			//response = await s3.getObject(params).promise();
			const getObjectWithTimeout = (params, timeoutMs) => {
				return new Promise((resolve2, reject2) => {
					const timeout = setTimeout(() => {
						clearTimeout(timeout);
						reject2(new Error('Tiempo de espera agotado'));
					}, timeoutMs);

					s3.getObject(params, (err, data) => {
						clearTimeout(timeout);
						if (err) {
							reject2(err);
						} else {
							resolve2(data);
						}
					});
				});
			};

			//primero buscamos las keys a descargar
			for (let d of documentos) {
				if (!d.nombreFacprovePdf || d.nombreFacprovePdf == '') {
					throw new Error("No existe un PDF asociado a la factura\n" + d.numeroFacturaProveedor);
				}
				data = {
					numeroFacturaProveedor: d.numeroFacturaProveedor,
					nombreFacprovePdf: d.nombreFacprovePdf,

				}
				facturas.push(data);
			}
			//DESCARGAMOS LAS FACTURAS
			for (let f of facturas) {
				const params = {
					Bucket: p.bucket_server,
					Key: "facturas_proveedores/" + f.nombreFacprovePdf
				};
				// Llama a la función para obtener el objeto con un tiempo de espera
				getObjectWithTimeout(params, 50000)
					.then((response) => {
						console.log('Objeto descargado:', response);
						fs.writeFile(facDir + "\\" + f.nombreFacprovePdf, response.Body, (err) => {
							if (err) {
								try {
									console.log(err);
									throw new Error(err);
								} catch (e) {
									reject(e)
								}

							} else {
								cont++;
								console.log('Success');
								if (cont == documentos.length) {


									resolve(out)

								}
							}
						});
					})
					.catch((err) => {
						if (err.message == 'Tiempo de espera agotado') {
							cont++;
							out.push(f);
							if (cont == documentos.length) {

								resolve(out)

							}
						} else {
							console.log("Fallo s3, el documento requerido no existe \n" + params.Key + "\ndocuemnto " + f.numeroFacturaProveedor);
						}

					});

			}
			//if(documentos.length ==  0) return resolve(null);//fin de todo el proceso

		} catch (err) {
			if (err.merge == 'OK') return resolve(null);
			reject(err);
		}
	});
}


var descargaDocumentos = async (documentos) => {
	return new Promise(async (resolve, reject) => {
		try {
			if (documentos.length == 0) resolve(null);
			var cont = 0;
			var p = await parametrosDb.getParametroNuevo(0);
			var antPdf = null;
			var docs = [];
			var out = []
			var facDir = process.env.FACTURA_PROVEEDOR_DIR;
			var documDir = process.env.DOC_PAGO_DIR;
			var data = {};
			var data2 = {};
			AWS.config.region = p.bucket_region_server; // Región
			AWS.config.credentials = new AWS.CognitoIdentityCredentials({
				IdentityPoolId: p.identity_pool_server,
			});
			var s3 = new AWS.S3();

			//response = await s3.getObject(params).promise();
			const getObjectWithTimeout = (params, timeoutMs) => {
				return new Promise((resolve2, reject2) => {
					const timeout = setTimeout(() => {
						clearTimeout(timeout);
						reject2(new Error('Tiempo de espera agotado'));
					}, timeoutMs);

					s3.getObject(params, (err, data) => {
						clearTimeout(timeout);
						if (err) {
							reject2(err);
						} else {
							resolve2(data);
						}
					});
				});
			};

			//primero buscamos las keys a descargar
			for (let d of documentos) {

				if (d.documentosPago.length > 0) {
					for (let e of d.documentosPago) {
						if (!antPdf) {
							data2 = {
								pdf: e.pdf
							}
							docs.push(data2);
						}
						if (antPdf && antPdf != e.pdf) {
							data2 = {
								pdf: e.pdf,
								numeroFacturaProveedor: d.numeroFacturaProveedor,
								nombreFacprovePdf: d.nombreFacprovePdf
							}
							docs.push(data2);
						}
						antPdf = d.pdf;
					}
				}
			}
			//DESCARGAMOS LOS DOCUMENTOS DE PAGO
			for (let f of docs) {
				const params = {
					Bucket: p.bucket_server,
					Key: "docpago/" + f.pdf
				};
				// Llama a la función para obtener el objeto con un tiempo de espera
				getObjectWithTimeout(params, 50000)
					.then((response) => {
						console.log('Objeto descargado:', response);
						fs.writeFile(documDir + "\\" + f.pdf, response.Body, (err) => {
							if (err) {
								try {
									console.log(err);
									throw new Error(err);
								} catch (e) {
									reject(e)
								}

							} else {
								cont++;
								console.log('Success');
								if (cont == docs.length) {
									resolve(out);
								}
							}
						});
					})
					.catch((err) => {
						if (err.message == 'Tiempo de espera agotado') {
							cont++;
							out.push(f);
							if (cont == docs.length) {
								resolve(out)
							}
						} else {
							console.log("Fallo s3, el documento requerido no existe \n" + params.Key + "\ndocuemnto " + f.numeroFacturaProveedor);
						}

					});

			}


		} catch (err) {
			reject(err);
		}
	});
}

var exportarDocumentospago = async (facturas, conDocpago) => {
	return new Promise(async (resolve, reject) => {
		try {
			var cont = 0

			var destino = process.env.DOC_PAGO_DIR + "\\temporal"

			for (let d of facturas) {
				var src = "";
				var name = "";
				var arr = [];
				var extDoc = '';
				var extFac = '';
				var n = "";
				//comprobamos la extensión de los facturas a adjuntar

				if (d.nombreFacprovePdf) {
					extFac = d.nombreFacprovePdf.split('.').pop().toLowerCase();
					if (extFac != "pdf") {
						try {
							throw new Error('La factura numero ' + d.numeroFacturaProveedor + ' no tiene pdf asociado o el formato del archivo no es correcto');
						} catch (e) {
							console.log(e);
							reject(e)
						}
					} else {
						extFac = '';
						var data = process.env.FACTURA_PROVEEDOR_DIR + "\\" + d.nombreFacprovePdf;
						arr.push(data);
					}
				} else {
					try {
						throw new Error('La factura numero ' + d.numeroFacturaProveedor + ' no tiene pdf asociado o el formato del archivo no es correcto');
					} catch (e) {
						console.log(e);
						reject(e)
					}
				}
				for (let e of d.documentosPago) {
					if (e.pdf) {
						extDoc = e.pdf.split('.').pop().toLowerCase();
						if (extDoc != "pdf") {
							try {
								throw new Error('El documento de pago ' + e.nombre + ' no tiene pdf asociado o el formato del archivo no es correcto');
							} catch (e) {
								console.log(e);
								reject(e)
							}
						} else {
							extDoc = '';
							var data = process.env.DOC_PAGO_DIR + "\\" + e.pdf;
							arr.push(data);
							if (n != "") n = n + "_"
							n += e.nombre
						}
					} else {
						try {
							throw new Error('El documento de pago ' + e.nombre + ' no tiene pdf asociado o el formato del archivo no es correcto');
						} catch (e) {
							console.log(e);
							reject(e)
						}
					}
				}
				if (arr.length > 0) {
					if (conDocpago == 1) {
						if (arr.length > 1) {
							merge(arr, destino + "\\" + n + "_" + d.nombreFacprovePdf, function (err) {
								if (err) {
									try {
										console.log(err);
										throw new Error(err);
									} catch (e) {
										reject(e)
									}

								} else {
									cont++;
									console.log('Success');
									if (cont == facturas.length) resolve(facturas)
								}
							});
						} else {
							src = arr[0];
							name = d.nombreFacprovePdf;
							fs.copyFile(src, path.join(destino, name), (err) => {
								if (err) {
									try {
										console.log(err);
										throw new Error(err);
									} catch (e) {
										reject(e)
									}

								} else {
									d.dosDocumentos = false
									cont++;
									console.log('Success');
									if (cont == facturas.length) resolve(facturas)
								}
							});
						}

					} else {
						src = arr[0];
						name = d.nombreFacprovePdf;
						fs.copyFile(src, path.join(destino, name), (err) => {
							if (err) {
								try {
									console.log(err);
									throw new Error(err);
								} catch (e) {
									reject(e)
								}

							} else {
								d.dosDocumentos = false
								cont++;
								console.log('Success');
								if (cont == facturas.length) resolve(facturas)
							}
						});
					}


				} else {
					try {
						throw new Error('Fallo al exportar la factura numero ' + d.numeroFacturaProveedor + ' no se han encontrado documentos.');
					} catch (e) {
						console.log(e);
						reject(e)
					}
				}
			}

		} catch (err) {
			reject(err);
		}
	});
}
var crearReportExportacion = async (documentos, dFecha, hFecha, empresaId, proveedorId) => {
	return new Promise(async (resolve, reject) => {
		try {
			var nombreZip = dFecha + "_" + hFecha + "_" + empresaId + "_" + proveedorId
			for (let d of documentos) {
				d.fecha = moment(d.fecha).format('DD-MM-YYYY');
				d.fechaFactura = moment(d.fechaFactura).format('DD-MM-YYYY');
				d.fechaRecepcion = moment(d.fechaRecepcion).format('DD-MM-YYYY');
			}


			var obj =
			{
				registros: documentos
			}
			/* var resul = JSON.stringify(obj);
			fs.writeFile(process.env.DOC_PAGO_DIR + "\\exportados\\informe.json", resul, function(err) {
				if(err) return callback(err);
				//return callback(null, true);
			}); */

			Stimulsoft.Base.StiLicense.key = process.env.STI_KEY_NEW;
			Stimulsoft.Base.StiFontCollection.addOpentypeFontFile("Roboto-Black.ttf");
			var report = new Stimulsoft.Report.StiReport();
			var file = process.env.REPORTS_DIR + "\\documentosp_export.mrt";
			report.loadFile(file);

			var dataSet = new Stimulsoft.System.Data.DataSet("registros");
			dataSet.readJson(obj);

			// Remove all connections from the report template
			report.dictionary.databases.clear();
			//
			report.regData(dataSet.dataSetName, "", dataSet);
			report.dictionary.synchronize();

			report.renderAsync(function () {
				// Creating export settings
				var settings = new Stimulsoft.Report.Export.StiPdfExportSettings();
				// Creating export service
				var service = new Stimulsoft.Report.Export.StiPdfExportService();
				// Creating MemoryStream
				var stream = new Stimulsoft.System.IO.MemoryStream();
				var settings = new Stimulsoft.Report.Export.StiPdfExportSettings();
				var service = new Stimulsoft.Report.Export.StiPdfExportService();
				var stream = new Stimulsoft.System.IO.MemoryStream();

				service.exportTo(report, stream, settings);

				var data = stream.toArray();

				var buffer = new Buffer.from(data, "utf-8");

				fs.writeFileSync(process.env.DOC_PAGO_DIR + "\\temporal\\" + "informe.pdf", buffer);

				//creamos un ZIP con todos los documentos creados
				var output = fs.createWriteStream(process.env.DOC_PAGO_DIR + "\\exportados\\" + nombreZip + '.zip');
				var archive = archiver('zip');
				archive.pipe(output);
				archive.directory(process.env.DOC_PAGO_DIR + "\\temporal", 'exportados');
				archive.finalize()
					.then(() => {
						resolve(documentos);
					})
					.catch((err) => {
						throw new Error(err);
					})
			});


		} catch (e) {
			reject(e);
		}
	});
}

var borrarDirectorios = async () => {
	return new Promise(async (resolve, reject) => {
		//vaciamos el directorio temporal eliminando los archiivos
		fsp.readdir(process.env.DOC_PAGO_DIR + "\\temporal")
			.then(files => {
				const unlinkPromises = files.map(file => {
					const filePath = path.join(process.env.DOC_PAGO_DIR + "\\temporal", file)
					return fsp.unlink(filePath)
				})
				let result = Promise.all(unlinkPromises);
				//vaciamos el directorio de facturas de proveedores eliminando los archiivos
				fsp.readdir(process.env.FACTURA_PROVEEDOR_DIR)
					.then(files => {
						const unlinkPromises2 = files.map(file => {
							const filePath2 = path.join(process.env.FACTURA_PROVEEDOR_DIR, file)
							return fsp.unlink(filePath2)
						})
						let result2 = Promise.all(unlinkPromises2);
						//vaciamos el directorio de facturas de proveedores eliminando los archiivos
						fsp.readdir(process.env.DOC_PAGO_DIR)
							.then(files => {
								const unlinkPromises3 = files.map(file => {
									if (file != 'exportados' && file != 'temporal') {
										const filePath3 = path.join(process.env.DOC_PAGO_DIR, file)
										return fsp.unlink(filePath3)
									}
								})
								let result3 = Promise.all(unlinkPromises3);
								resolve(result3);
							}).catch(err => {
								reject(err);
							});
						//resolve(result2);
					}).catch(err => {
						reject(err);
					});
				//resolve(result);
			}).catch(err => {
				reject(err);
			});
	});
}

module.exports.getDocumentosPagoBuscar = async (nombre) => {
	let conn = undefined;
	var documentos = null;
	return new Promise(async (resolve, reject) => {
		try {
			conn = await mysql2.createConnection(obtenerConfiguracion());
			var sql = "SELECT d.*,";
			sql += " df.facproveId,";
			sql += " f.numeroFacturaProveedor,";
			sql += " f.ref,";
			sql += " f.fecha AS fechaFactura,";
			sql += " f.fecha_recepcion AS fechaRecepcionFactura,";
			sql += " f.total,"
			sql += " f.totalConIva,";
			sql += " f.nombreFacprovePdf,";
			sql += " p.nombre AS proveedorNombre,";
			//
			sql += " df.antproveId,";
			sql += " a.numeroAnticipoProveedor,";
			sql += " a.fecha AS fechaAnticipo,";
			sql += " a.total AS totalAnticipo,"
			sql += " a.totalConIva AS totalConIvaAnticipo,",
				sql += " p2.nombre AS proveedorNombreAnticipo";
			//
			sql += " FROM documentos_pago AS d";
			sql += " LEFT JOIN documentospago_facproves AS df ON df.documentoPagoId = d.documentoPagoId";
			sql += " LEFT JOIN facprove AS f ON f.facproveId = df.facproveId";
			sql += " LEFT JOIN antprove AS a ON a.antproveId = df.antproveId";
			sql += " LEFT JOIN proveedores AS p ON p.proveedorId = f.proveedorId";
			sql += " LEFT JOIN proveedores AS p2 ON p2.proveedorId = a.proveedorId";
			sql += " ORDER BY d.documentoPagoId DESC, d.fecha DESC"

			if (nombre !== "*") {
				sql = "SELECT d.*,";
				sql += " df.facproveId,";
				sql += " f.numeroFacturaProveedor,";
				sql += " f.ref,";
				sql += " f.fecha AS fechaFactura,";
				sql += " f.fecha_recepcion AS fechaRecepcionFactura,";
				sql += " f.total,"
				sql += " f.totalConIva,";
				sql += " f.nombreFacprovePdf,";
				sql += " p.nombre AS proveedorNombre,";
				//
				sql += " df.antproveId,";
				sql += " a.numeroAnticipoProveedor,";
				sql += " a.fecha AS fechaAnticipo,";
				sql += " a.total AS totalAnticipo,"
				sql += " a.totalConIva AS totalConIvaAnticipo,",
					sql += " p2.nombre AS proveedorNombreAnticipo";
				//
				sql += " FROM documentos_pago AS d";
				sql += " LEFT JOIN documentospago_facproves AS df ON df.documentoPagoId = d.documentoPagoId";
				sql += " LEFT JOIN facprove AS f ON f.facproveId = df.facproveId";
				sql += " LEFT JOIN antprove AS a ON a.antproveId = df.antproveId";
				sql += " LEFT JOIN proveedores AS p ON p.proveedorId = f.proveedorId";
				sql += " LEFT JOIN proveedores AS p2 ON p2.proveedorId = a.proveedorId";
				sql += " WHERE d.nombre LIKE ?";
				sql += " ORDER BY d.documentoPagoId DESC, d.fecha DESC"
				sql = mysql2.format(sql, '%' + nombre + '%');
			}
			const [resp] = await conn.query(sql);
			documentos = resp;
			await conn.end();
			if (resp.length > 0) {
				documentos = resp;
				documentos = ProcesaDocumentosObj(documentos);
			}
			resolve(documentos);

		} catch (error) {
			if (conn) {
				if (!conn.connection._closing) await conn.end();
			}
			reject(error)
		}
	});
}



// getDocumentoPago
module.exports.getDocumentoPago = async (id) => {
	let conn = undefined;
	var documento = null;
	return new Promise(async (resolve, reject) => {
		try {
			conn = await mysql2.createConnection(obtenerConfiguracion());
			var sql = "SELECT d.*,";
			sql += " df.facproveId,";
			sql += " f.numeroFacturaProveedor,";
			sql += " f.ref,";
			sql += " f.fecha AS fechaFactura,";
			sql += " f.fecha_recepcion AS fechaRecepcionFactura,";
			sql += " f.total,"
			sql += " f.totalConIva,",
				sql += " f.nombreFacprovePdf,";
			sql += " p.nombre AS proveedorNombre,";
			//
			sql += " df.antproveId,";
			sql += " a.numeroAnticipoProveedor,";
			sql += " a.fecha AS fechaAnticipo,";
			sql += " a.total AS totalAnticipo,"
			sql += " a.totalConIva AS totalConIvaAnticipo,",
				sql += " p2.nombre AS proveedorNombreAnticipo";
			//
			sql += " FROM documentos_pago AS d";
			sql += " LEFT JOIN documentospago_facproves AS df ON df.documentoPagoId = d.documentoPagoId";
			sql += " LEFT JOIN facprove AS f ON f.facproveId = df.facproveId";
			sql += " LEFT JOIN antprove AS a ON a.antproveId = df.antproveId";
			sql += " LEFT JOIN proveedores AS p ON p.proveedorId = f.proveedorId";
			sql += " LEFT JOIN proveedores AS p2 ON p2.proveedorId = a.proveedorId";
			sql += " WHERE d.documentoPagoId = ?";
			sql = mysql2.format(sql, id);
			const [resp] = await conn.query(sql, id);
			await conn.end();
			if (resp.length > 0) {
				documento = resp;
				documento = ProcesaDocumentosObj(documento);//procesamos las facturas del documento de pago
				resolve(documento[0]);
			} else {
				resolve(documento);
			}

		} catch (error) {
			if (conn) {
				if (!conn.connection._closing) await conn.end();
			};
			reject(error)
		}
	});
}

// postDocumentoPago
module.exports.postDocumentoPago = async (documentoPago) => {
	let conn = undefined;
	return new Promise(async (resolve, reject) => {
		try {
			if (!comprobarDocumentoPago(documentoPago)) {
				throw new Error("El documento de pago pasado es incorrecto, no es un objeto de este tipo o le falta algún atributo olbligatorio");
			}

			conn = await mysql2.createConnection(obtenerConfiguracion());
			var sql = "INSERT INTO documentos_pago SET ?";
			sql = mysql.format(sql, documentoPago);
			const [resp] = await conn.query(sql);
			await conn.end()
			documentoPago.documentoPagoId = resp.insertId;
			resolve(documentoPago);

		} catch (error) {
			if (conn) {
				if (!conn.connection._closing) await conn.end();
			};
			reject(error);
		}
	});
}














// putDocumentoPago
module.exports.putDocumentoPago = async (id, documentoPago) => {
	let conn = undefined;
	return new Promise(async (resolve, reject) => {
		try {
			/* if (!comprobarDocumentoPago(documentoPago)){
				throw new Error ("El documento de pago pasado es incorrecto, no es un objeto de este tipo o le falta algún atributo olbligatorio");
			} */
			if (id != documentoPago.documentoPagoId) {
				throw new Error("El ID del objeto y de la url no coinciden");

			}
			conn = await mysql2.createConnection(obtenerConfiguracion());

			var sql = "UPDATE documentos_pago SET ? WHERE documentoPagoId = ?";
			sql = mysql.format(sql, [documentoPago, documentoPago.documentoPagoId]);
			const [resp] = await conn.query(sql);
			await conn.end();
			resolve(documentoPago);
		} catch (error) {
			if (conn) {
				if (!conn.connection._closing) await conn.end();
			}
			reject(error)
		}
	});
}

// deleteDocumentoPago
module.exports.deleteDocumentoPago = async (documentoPagoId) => {
	let conn = undefined;
	return new Promise(async (resolve, reject) => {
		try {
			conn = await mysql2.createConnection(obtenerConfiguracion());
			sql = "DELETE from documentos_pago WHERE documentoPagoId = ?";
			sql = mysql.format(sql, documentoPagoId);
			const [resp] = await conn.query(sql);
			await conn.end();
			resolve(resp);
		} catch (error) {
			if (conn) {
				if (!conn.connection._closing) await conn.end();
			}
			reject(error)
		}
	});
}



//LINEAS DE DOCUMENTOS DE PAGO


module.exports.postDocumentoPagoFacturas = function (docfac, datosArray) {
	let conn = undefined;
	var affectedRows = 0
	return new Promise(async (resolve, reject) => {
		conn = await mysql2.createConnection(obtenerConfiguracion());
		var sql = "";
		try {

			for (let f of datosArray) {
				sql = "INSERT INTO documentospago_facproves";
				sql += " SELECT 0 AS docfacproveId, ? AS documentoPagoId, facproveId, null AS antproveId, null AS codigo, null AS anyo, e.contabilidad AS empresaConta ";
				sql += " FROM facprove AS f";
				sql += " INNER JOIN empresas as e on e.empresaId = f.empresaId"
				sql += " WHERE  f.facproveId = ? AND contabilizada = 1";
				sql = mysql.format(sql, [docfac.documentoPagoId, f.facprove.facproveId]);
				const [resp] = await conn.query(sql);
				if (resp.affectedRows > 0) {
					affectedRows += resp.affectedRows
				}
			}
			if (affectedRows > 0) {
				resolve('OK');
			} else {
				resolve(null);
			}


		} catch (error) {
			if (conn) {
				if (!conn.connection._closing) await conn.end();
			}
			reject(error)
		}
	});

}

// getPreCorreoFacturas
// obtiene las facturas no enviadas entre las fechas indicadas
module.exports.postDocumentoPagoRegistros = function (docfac) {
	let conn = undefined;
	return new Promise(async (resolve, reject) => {
		try {
			conn = await mysql2.createConnection(obtenerConfiguracion());
			var sql = "INSERT INTO documentospago_facproves";
			sql += " SELECT 0 AS docfacproveId, ? AS documentoPagoId, facproveId";
			sql += " FROM facprove";
			sql += " WHERE fecha >= ? AND fecha <= ? AND sel = 1";
			sql = mysql.format(sql, [docfac.documentoPagoId, docfac.dFecha, docfac.hFecha]);
			if (docfac.empresaId > 0) {
				sql += " AND empresaId = ?";
				sql = mysql.format(sql, docfac.empresaId);
			}
			if (docfac.departamentoId > 0) {
				sql += " AND departamentoId = ?";
				sql = mysql.format(sql, docfac.departamentoId);
			}
			const [resp] = await conn.query(sql);
			await conn.end();
			resolve(resp);
		} catch (error) {
			if (conn) {
				if (!conn.connection._closing) await conn.end();
			}
			reject(error)
		}
	});

}


module.exports.getRegistrosConta = async (dFecha, hFecha, empresaId) => {
	let conn = undefined;
	let connDb = undefined;
	var documentos = null;
	return new Promise(async (resolve, reject) => {
		try {
			var conf = obtenerConfiguracion();
			var databasePro = conf.database;
			conn = await mysql2.createConnection(obtenerConfiguracion());
			//PRIMERO RECUPERAMOS LA CONTABILIDAD DE LA EMPRESA
			var sql = "SELECT contabilidad FROM empresas"
			sql += " WHERE empresaId = ?";
			sql = mysql.format(sql, empresaId);
			const [resp] = await conn.query(sql);

			var db = resp[0].contabilidad;
			await conn.end();
			connDb = await mysql2.createConnection(obtenerConfiguracionDB(db));
			sql = "SELECT t.codigo, t.anyo, t.IdFicheroSEPA, t.fecha, t.importe, t.Descripcion, COUNT(*) As facturas FROM transferencias AS t";
			sql += " INNER JOIN pagos AS p ON p.nrodocum = t.codigo AND p.anyodocum = t.anyo"
			sql += " WHERE t.fecha >= ? AND t.fecha <= ? AND t.situacion = 'Q'  AND t.tipotrans = 0";
			sql += " AND NOT (t.codigo, t.anyo) IN";
			sql += " (SELECT DISTINCT codigo, anyo FROM " + databasePro + ".documentospago_facproves WHERE empresaConta = ? AND (NOT codigo IS NULL OR NOT anyo IS NULL) )";
			sql += " GROUP BY t.codigo, t.anyo"
			sql += " HAVING COUNT(*) > 0"
			sql = mysql.format(sql, [dFecha, hFecha, db]);
			const [resp2] = await connDb.query(sql);
			await connDb.end();
			documentos = resp2;
			if (resp2.length > 0) {
				documentos = procesaClaveCompuesta(documentos)
			}
			resolve(documentos);

		} catch (error) {
			if (conn) {
				if (!conn.connection._closing) await conn.end();
			};
			if (connDb) {
				if (!connDb.connection._closing) await connDb.end();
			}
			reject(error)
		}
	});
}

module.exports.getRegistrosContaAnticipos = async (dFecha, hFecha, empresaId) => {
	let conn = undefined;
	let connDb = undefined;
	var documentos = null;
	return new Promise(async (resolve, reject) => {
		try {
			var conf = obtenerConfiguracion();
			var databasePro = conf.database;
			conn = await mysql2.createConnection(obtenerConfiguracion());
			//PRIMERO RECUPERAMOS LA CONTABILIDAD DE LA EMPRESA
			var sql = "SELECT contabilidad FROM empresas"
			sql += " WHERE empresaId = ?";
			sql = mysql.format(sql, empresaId);
			const [resp] = await conn.query(sql);
			if (resp[0].contabilidad == '' || resp[0].contabilidad == null) {
				await conn.end();
				resp[0].contabilidad = 'noConta';
				return resolve(resp);
			}
			var db = resp[0].contabilidad;
			await conn.end();
			connDb = await mysql2.createConnection(obtenerConfiguracionDB(db));
			sql = "SELECT t.codigo, t.anyo, t.IdFicheroSEPA, t.fecha, t.importe, t.Descripcion, COUNT(*) As facturas FROM pagos AS p";
			sql += " LEFT JOIN transferencias AS t ON t.codigo = p.nrodocum  AND  t.anyo = p.anyodocum";
			sql += " LEFT JOIN " + databasePro + ".proveedores AS pr ON pr.cuentaContable = p.codmacta ";
			sql += " LEFT JOIN " + databasePro + ".antprove AS a ON a.numeroAnticipoProveedor = p.numfactu AND a.proveedorId = pr.proveedorId AND a.fecha = p.fecfactu";
			sql += " WHERE (t.fecha >= ? AND t.fecha <= ? AND t.situacion = 'Q')";
			sql += " AND NOT a.antproveId IN (SELECT antproveId FROM " + databasePro + ".facprove_antproves) AND a.completo = 0";
			sql += " AND NOT (t.codigo, t.anyo) IN";
			sql += " (SELECT DISTINCT codigo, anyo FROM " + databasePro + ".documentospago_facproves WHERE empresaConta = ? AND (NOT codigo IS NULL OR NOT anyo IS NULL) )";
			sql += " GROUP BY t.codigo, t.anyo";
			sql += " HAVING COUNT(*) > 0"
			//sql += " (SELECT DISTINCT codigo, anyo FROM " + databasePro +".documentospago_facproves WHERE empresaConta = ? AND (NOT codigo IS NULL OR NOT anyo IS NULL) )";
			sql = mysql.format(sql, [dFecha, hFecha, db]);
			const [resp2] = await connDb.query(sql);
			await connDb.end();
			documentos = resp2;
			if (resp2.length > 0) {

				documentos = procesaClaveCompuesta(documentos)
			}
			resolve(documentos);

		} catch (error) {
			if (conn) {
				if (!conn.connection._closing) await conn.end();
			};
			if (connDb) {
				if (!connDb.connection._closing) await connDb.end();
			}
			reject(error)
		}
	});
}

module.exports.getDocumentosPagoBuscar2 = async (dFecha, hFecha, empresaId) => {
	let conn = undefined;
	let connDb = undefined;
	var documentos = null;
	return new Promise(async (resolve, reject) => {
		try {
			conn = await mysql2.createConnection(obtenerConfiguracion());
			//PRIMERO RECUPERAMOS LA CONTABILIDAD DE LA EMPRESA
			var sql = "SELECT contabilidad FROM empresas"
			sql += " WHERE empresaId = ?";
			sql = mysql.format(sql, empresaId);
			const [resp] = await conn.query(sql);
			var db = resp[0].contabilidad;
			await conn.end();
			connDb = await mysql2.createConnection(obtenerConfiguracionDB(db));
			sql = "SELECT t.* FROM transferencias AS t";
			sql += " WHERE t.fecha >= ? AND t.fecha <= ? AND t.situacion = 'Q'";
			sql = mysql.format(sql, [dFecha, hFecha]);
			const [resp2] = await connDb.query(sql);
			await connDb.end();
			documentos = resp2;
			if (resp.length > 0) {
				documentos = procesaClaveCompuesta(documentos)
			}
			resolve(documentos);

		} catch (error) {
			if (conn) {
				if (!conn.connection._closing) await conn.end();
			};
			if (connDb) {
				if (!connDb.connection._closing) await connDb.end();
			}
			reject(error)
		}
	});
}


module.exports.postRegistrosContaFacturas = async (docfac) => {
	let conn = undefined;
	let connDb = undefined;
	var documentos = null;
	var arr = [];
	var afected = 0
	return new Promise(async (resolve, reject) => {
		try {
			var conf = obtenerConfiguracion();
			var databasePro = conf.database;
			arr = docfac.claves;
			if (arr.length == 0) {
				throw new Error("No se ha asociado ningún registro")
			}
			conn = await mysql2.createConnection(obtenerConfiguracion());
			//PRIMERO RECUPERAMOS LA CONTABILIDAD DE LA EMPRESA
			var sql = "SELECT contabilidad FROM empresas"
			sql += " WHERE empresaId = ?";
			sql = mysql.format(sql, docfac.empresaId);
			const [resp] = await conn.query(sql);
			if (resp.length == 0) throw new Error("Empresa no encontrada");
			var db = resp[0].contabilidad;
			await conn.end();
			connDb = await mysql2.createConnection(obtenerConfiguracionDB(db));
			for (let m of arr) {
				sql = " INSERT INTO " + databasePro + ".documentospago_facproves";
				sql += " (";
				sql += " SELECT DISTINCT";
				sql += " 0 AS docfacproveId, ";
				sql += " ? AS documentoPagoId, ";
				sql += " f.facproveId,"
				sql += " NULL AS antproveId,";
				sql += " ? AS codigo, ";
				sql += " ? AS anyo,";
				sql += " ? AS empresaConta";
				sql = mysql.format(sql, [docfac.documentoPagoId, m.nrodocum, m.anyodocum, db]);
				sql += " FROM transferencias AS t";
				sql += " LEFT JOIN pagos AS p ON p.nrodocum = t.codigo AND p.anyodocum = t.anyo";
				sql += " LEFT JOIN " + databasePro + ".proveedores AS pr ON pr.cuentaContable = p.codmacta ";
				sql += " LEFT JOIN " + databasePro + ".facprove AS f ON f.numeroFacturaProveedor = p.numfactu AND f.proveedorId = pr.proveedorId AND f.fecha = p.fecfactu";
				sql += " WHERE t.fecha >= ? AND t.fecha <= ? AND t.situacion = 'Q' AND t.tipotrans = 0 AND t.codigo = ? AND t.anyo  = ? AND NOT f.facproveId IS NULL AND f.contabilizada = 1";
				sql = mysql.format(sql, [docfac.dFecha, docfac.hFecha, m.nrodocum, m.anyodocum]);
				sql += " AND f.facproveId NOT IN (SELECT facproveId FROM " + databasePro + ".documentospago_facproves WHERE codigo = ? AND anyo = ? AND empresaConta = ? AND NOT facproveId IS NULL)";
				sql = mysql.format(sql, [m.nrodocum, m.anyodocum, db]);

				sql += " )";
				sql += " UNION";//FACTURAS CON ANTICIPOS SIN RELACIÓN CON FACTPRO
				sql += " (";
				sql += " SELECT DISTINCT";
				sql += " 0 AS docfacproveId, ";
				sql += " ? AS documentoPagoId, ";
				sql += " COALESCE(fa.facproveId, f.facproveId) AS facproveId,";
				sql += " NULL AS antproveId,";
				sql += " ? AS codigo, ";
				sql += " ? AS anyo,";
				sql += " ? AS empresaConta"
				sql = mysql.format(sql, [docfac.documentoPagoId, m.nrodocum, m.anyodocum, db]);
				sql += " FROM " + databasePro + ".antprove AS a";
				sql += " LEFT JOIN proasistencia.proveedores AS pr ON pr.proveedorId = a.proveedorId";
				sql += " INNER JOIN";
				sql += " (";
				sql += " SELECT  DISTINCT";
				sql += " p.numfactu, p.fecfactu, p.codmacta";
				sql += " FROM transferencias AS t";
				sql += " LEFT JOIN pagos AS p ON p.nrodocum = t.codigo AND p.anyodocum = t.anyo";
				sql += " LEFT JOIN " + databasePro + ".proveedores AS pr ON pr.cuentaContable = p.codmacta ";
				sql += " LEFT JOIN " + databasePro + ".facprove AS f ON f.numeroFacturaProveedor = p.numfactu AND f.proveedorId = pr.proveedorId AND f.fecha = p.fecfactu";
				sql += " WHERE t.fecha >= ? AND t.fecha <= ? AND t.situacion = 'Q'  AND t.tipotrans = 0 AND t.codigo = ? AND t.anyo  = ?";
				sql = mysql.format(sql, [docfac.dFecha, docfac.hFecha, m.nrodocum, m.anyodocum]);
				sql += " AND f.facproveId  IS NULL";
				//sql += " AND f.facproveId NOT IN (SELECT facproveId FROM " + databasePro +".documentospago_facproves)";
				sql += " ) AS tmp ON tmp.numfactu  = a.numeroAnticipoProveedor AND tmp.fecfactu = a.fecha AND tmp.codmacta = pr.cuentaContable";
				sql += " LEFT JOIN " + databasePro + ".facprove_antproves AS fa ON fa.antproveId = a.antproveId";
				sql += " INNER JOIN " + databasePro + ".facprove AS f ON f.facproveId = fa.facproveId OR f.facproveId = a.facproveId";
				sql += " WHERE f.contabilizada = 1";
				sql += " AND f.facproveId NOT IN (SELECT facproveId FROM " + databasePro + ".documentospago_facproves WHERE codigo = ? AND anyo = ? AND empresaConta = ? AND NOT facproveId IS NULL)";
				sql = mysql.format(sql, [m.nrodocum, m.anyodocum, db]);
				sql += " )";
				const [resp2] = await connDb.query(sql);
				afected += resp2.affectedRows
			}
			await connDb.end();
			resolve(afected);
		} catch (error) {
			if (conn) {
				if (!conn.connection._closing) await conn.end();
			};
			if (connDb) {
				if (!connDb.connection._closing) await connDb.end();
			}
			reject(error)
		}
	});
}

module.exports.postRegistrosContaAnticipos = async (docfac) => {
	let conn = undefined;
	let connDb = undefined;
	var documentos = null;
	var arr = [];
	var afected = 0
	return new Promise(async (resolve, reject) => {
		try {
			var conf = obtenerConfiguracion();
			var databasePro = conf.database;
			arr = docfac.claves;
			if (arr.length == 0) {
				throw new Error("No se ha asociado ningún registro")
			}
			conn = await mysql2.createConnection(obtenerConfiguracion());
			//PRIMERO RECUPERAMOS LA CONTABILIDAD DE LA EMPRESA
			var sql = "SELECT contabilidad FROM empresas"
			sql += " WHERE empresaId = ?";
			sql = mysql.format(sql, docfac.empresaId);
			const [resp] = await conn.query(sql);
			if (resp.length == 0) throw new Error("Empresa no encontrada");
			var db = resp[0].contabilidad;
			await conn.end();
			connDb = await mysql2.createConnection(obtenerConfiguracionDB(db));
			for (let m of arr) {
				sql = " INSERT INTO " + databasePro + ".documentospago_facproves";
				sql += " SELECT DISTINCT";
				sql += " 0 AS docfacproveId, ";
				sql += " ? AS documentoPagoId, ";
				sql += " NULL AS facproveId,";
				sql += " a.antproveId,"
				sql += " ? AS codigo, ";
				sql += " ? AS anyo,";
				sql += " ? AS empresaConta";
				sql = mysql.format(sql, [docfac.documentoPagoId, m.nrodocum, m.anyodocum, db]);
				sql += " FROM transferencias AS t";
				sql += " LEFT JOIN pagos AS p ON p.nrodocum = t.codigo AND p.anyodocum = t.anyo";
				sql += " LEFT JOIN " + databasePro + ".proveedores AS pr ON pr.cuentaContable = p.codmacta ";
				sql += " LEFT JOIN " + databasePro + ".antprove AS a ON a.numeroAnticipoProveedor = p.numfactu AND a.proveedorId = pr.proveedorId AND a.fecha = p.fecfactu";
				sql += " WHERE t.fecha >= ? AND t.fecha <= ? AND t.situacion = 'Q' AND t.tipotrans = 0 AND t.codigo = ? AND t.anyo  = ? AND NOT a.antproveId IS NULL AND a.contabilizada = 1 AND a.completo = 0";
				sql = mysql.format(sql, [docfac.dFecha, docfac.hFecha, m.nrodocum, m.anyodocum]);
				sql += " AND a.antproveId NOT IN (SELECT antproveId FROM " + databasePro + ".documentospago_facproves WHERE codigo = ? AND anyo = ? AND empresaConta = ? AND NOT antproveId IS NULL)";
				sql = mysql.format(sql, [m.nrodocum, m.anyodocum, db]);
				sql += " AND NOT a.antproveId IN (SELECT antproveId FROM proasistencia.facprove_antproves)";

				const [resp2] = await connDb.query(sql);
				afected += resp2.affectedRows
			}
			await connDb.end();
			resolve(afected);
		} catch (error) {
			if (conn) {
				if (!conn.connection._closing) await conn.end();
			};
			if (connDb) {
				if (!connDb.connection._closing) await connDb.end();
			}
			reject(error)
		}
	});
}

module.exports.postDocumentoPagoAnticipos = function (docant, datosArray) {
	let conn = undefined;
	var affectedRows = 0
	return new Promise(async (resolve, reject) => {
		var sql = "";
		try {
			for (let f of datosArray) {
				conn = await mysql2.createConnection(obtenerConfiguracion());
				sql = "INSERT INTO documentospago_facproves";
				sql += " SELECT 0 AS docfacproveId, ? AS documentoPagoId, NULL AS facproveId, antproveId,";
				sql += "  null AS codigo, null AS anyo, e.contabilidad AS empresaConta ";
				sql += " FROM antprove AS f";
				sql += " INNER JOIN empresas as e on e.empresaId = f.empresaId"
				sql += " WHERE f.antproveId = ? AND contabilizada = 1";
				sql += " AND (facproveId IS NULL AND antproveId NOT IN (SELECT antproveId FROM facprove_antproves WHERE NOT antproveId IS NULL))";
				sql += " AND f.antproveId NOT IN (SELECT antproveId FROM documentospago_facproves WHERE NOT antproveId IS NULL)";
				sql = mysql.format(sql, [docant.documentoPagoId, f.antprove.antproveId]);
				const [resp] = await conn.query(sql);
				if (resp.affectedRows > 0) {
					affectedRows += resp.affectedRows
				}
			}
			if (affectedRows > 0) {
				resolve('OK');
			} else {
				resolve(null);
			}

		} catch (error) {
			if (conn) {
				if (!conn.connection._closing) await conn.end();
			}
			reject(error)
		}
	});

}


module.exports.getRegistroContaFactura = async (codigo, anyo, empresaId) => {
	let conn = undefined;
	let connDb = undefined;
	var documentos = null;
	var arr = [];
	return new Promise(async (resolve, reject) => {
		try {
			var conf = obtenerConfiguracion();
			var databasePro = conf.database;
			conn = await mysql2.createConnection(obtenerConfiguracion());
			//PRIMERO RECUPERAMOS LA CONTABILIDAD DE LA EMPRESA
			var sql = "SELECT contabilidad FROM empresas"
			sql += " WHERE empresaId = ?";
			sql = mysql.format(sql, empresaId);
			const [resp] = await conn.query(sql);
			if (resp.length == 0) throw new Error("Empresa no encontrada");
			var db = resp[0].contabilidad;
			await conn.end();
			connDb = await mysql2.createConnection(obtenerConfiguracionDB(db));
			sql = " (";
			sql += " 	SELECT DISTINCT";
			sql += " 	1 AS numserie,";
			sql += " 	f.facproveId,";
			sql += " 	f.emisorNombre,";
			sql += " 	f.receptorNombre,";
			sql += " 	f.numeroFacturaProveedor,";
			sql += " 	f.ref,";
			sql += " 	f.fecha,";
			sql += " 	f.total,";
			sql += " 	f.totalConIva,";
			sql += " 	fp.nombre AS formaPago";
			sql += " 	FROM transferencias AS t";
			sql += " 	LEFT JOIN pagos AS p ON p.nrodocum = t.codigo AND p.anyodocum = t.anyo";
			sql += " 	LEFT JOIN " + databasePro + ".proveedores AS pr ON pr.cuentaContable = p.codmacta ";
			sql += " 	LEFT JOIN " + databasePro + ".facprove AS f ON f.numeroFacturaProveedor = p.numfactu AND f.proveedorId = pr.proveedorId AND f.fecha = p.fecfactu";
			sql += " 	LEFT JOIN " + databasePro + ".formas_pago AS fp ON fp.formaPagoId = f.formaPagoId";
			sql += " 	WHERE t.situacion = 'Q'  AND t.tipotrans = 0 AND p.nrodocum = ? AND p.anyodocum  = ? AND NOT f.facproveId IS NULL";
			sql = mysql.format(sql, [codigo, anyo]);
			sql += " 	AND f.facproveId NOT IN (SELECT facproveId FROM " + databasePro + ".documentospago_facproves WHERE codigo = ? AND anyo = ? AND empresaConta = ? AND NOT facproveId IS NULL)";
			sql = mysql.format(sql, [codigo, anyo, db]);
			sql += " )";
			sql += " UNION";//FACTURAS CON ANTICIPOS SIN RELACIÓN CON FACTCLI
			sql += " (";
			sql += " SELECT DISTINCT";
			sql += " 	1 AS numserie,";
			sql += " 	f.facproveId,";
			sql += " 	f.emisorNombre,";
			sql += " 	f.receptorNombre,";
			sql += " 	f.numeroFacturaProveedor,";
			sql += " 	f.ref,";
			sql += " 	f.fecha,";
			sql += " 	f.total,";
			sql += " 	f.totalConIva,";
			sql += " 	fp.nombre AS formaPago";
			sql += " FROM " + databasePro + ".antprove AS a";
			sql += " INNER JOIN";
			sql += " (";
			sql += "   SELECT  ";
			sql += "   p.numfactu, p.fecfactu";
			sql += "   FROM transferencias AS t";
			sql += "   LEFT JOIN pagos AS p ON p.nrodocum = t.codigo AND p.anyodocum = t.anyo";
			sql += "   LEFT JOIN " + databasePro + ".proveedores AS pr ON pr.cuentaContable = p.codmacta ";
			sql += "   LEFT JOIN " + databasePro + ".facprove AS f ON f.numeroFacturaProveedor = p.numfactu AND f.proveedorId = pr.proveedorId AND f.fecha = p.fecfactu";
			sql += "   WHERE t.situacion = 'Q'  AND t.tipotrans = 0 AND p.nrodocum = ? AND p.anyodocum  = ?";
			sql = mysql.format(sql, [codigo, anyo]);
			sql += "   AND f.facproveId  IS NULL";
			sql += " ) AS tmp ON tmp.numfactu  = a.numeroAnticipoProveedor AND tmp.fecfactu = a.fecha";
			sql += " LEFT JOIN " + databasePro + ".facprove_antproves AS fa ON fa.antproveId = a.antproveId";
			sql += " LEFT JOIN " + databasePro + ".facprove AS f ON f.facproveId = fa.facproveId OR f.antproveId = a.antproveId";
			sql += " LEFT JOIN " + databasePro + ".formas_pago AS fp ON fp.formaPagoId = f.formaPagoId";
			sql += " WHERE f.facproveId NOT IN (SELECT facproveId FROM " + databasePro + ".documentospago_facproves WHERE codigo = ? AND anyo = ? AND empresaConta = ? AND NOT facproveId IS NULL)";
			sql = mysql.format(sql, [codigo, anyo, db]);
			sql += " )";

			const [resp2] = await connDb.query(sql);

			await connDb.end();
			resolve(resp2);
		} catch (error) {
			if (conn) {
				if (!conn.connection._closing) await conn.end();
			};
			if (connDb) {
				if (!connDb.connection._closing) await connDb.end();
			}
			reject(error)
		}
	});
}

module.exports.getRegistroContaAnticipo = async (codigo, anyo, empresaId) => {
	let conn = undefined;
	let connDb = undefined;
	var documentos = null;
	var arr = [];
	return new Promise(async (resolve, reject) => {
		try {
			var conf = obtenerConfiguracion();
			var databasePro = conf.database;
			conn = await mysql2.createConnection(obtenerConfiguracion());
			//PRIMERO RECUPERAMOS LA CONTABILIDAD DE LA EMPRESA
			var sql = "SELECT contabilidad FROM empresas"
			sql += " WHERE empresaId = ?";
			sql = mysql.format(sql, empresaId);
			const [resp] = await conn.query(sql);
			if (resp.length == 0) throw new Error("Empresa no encontrada");
			var db = resp[0].contabilidad;
			await conn.end();
			connDb = await mysql2.createConnection(obtenerConfiguracionDB(db));
			sql = " SELECT DISTINCT";
			sql += " 	9 AS numserie,";
			sql += " 	a.antproveId,";
			sql += " 	a.emisorNombre,";
			sql += " 	a.receptorNombre,";
			sql += " 	a.numeroAnticipoProveedor,";
			sql += " 	a.fecha,";
			sql += " 	a.total,";
			sql += " 	a.totalConIva,";
			sql += " 	fp.nombre AS formaPago";
			sql += " FROM " + databasePro + ".antprove AS a";
			sql += " INNER JOIN";
			sql += " (";
			sql += "   SELECT  ";
			sql += "   p.numfactu, p.fecfactu";
			sql += "   FROM pagos AS p";
			sql += "   INNER JOIN transferencias AS t ON  t.codigo = p.nrodocum AND  t.anyo = p.anyodocum";
			sql += "   INNER JOIN " + databasePro + ".proveedores AS pr ON pr.cuentaContable = p.codmacta ";
			sql += "   INNER JOIN " + databasePro + ".antprove AS a ON a.numeroAnticipoProveedor = p.numfactu AND a.proveedorId = pr.proveedorId AND a.fecha = p.fecfactu";
			sql += "   WHERE t.situacion = 'Q'  AND t.tipotrans = 0 AND p.nrodocum = ? AND p.anyodocum  = ? AND p.numserie = 9";
			sql = mysql.format(sql, [codigo, anyo]);
			sql += " ) AS tmp ON tmp.numfactu  = a.numeroAnticipoProveedor AND tmp.fecfactu = a.fecha";
			sql += " LEFT JOIN " + databasePro + ".formas_pago AS fp ON fp.formaPagoId = a.formaPagoId";
			sql += " WHERE ((a.facproveId IS NULL AND a.completo = 1) OR (NOT a.antproveId IN (SELECT antproveId FROM " + databasePro + ".facprove_antproves) AND completo = 0))";
			sql += " AND a.antproveId NOT IN (SELECT antproveId FROM " + databasePro + ".documentospago_facproves WHERE codigo = ? AND anyo = ? AND empresaConta = ? AND NOT antproveId IS NULL)";
			sql = mysql.format(sql, [codigo, anyo, db]);

			const [resp2] = await connDb.query(sql);

			await connDb.end();
			resolve(resp2);
		} catch (error) {
			if (conn) {
				if (!conn.connection._closing) await conn.end();
			};
			if (connDb) {
				if (!connDb.connection._closing) await connDb.end();
			}
			reject(error)
		}
	});
}


module.exports.DeletedocumentospagoFacprove = async (docpago) => {
	let conn = undefined;
	var doc = null;
	return new Promise(async (resolve, reject) => {
		try {
			conn = await mysql2.createConnection(obtenerConfiguracion());
			for (let d of docpago) {
				//miramos primero si tiene anticipo asociado
				var sql = "SELECT * FROM documentospago_facproves WHERE documentoPagoId = ? AND facproveId = ?";
				sql = mysql.format(sql, [d.documentoPagoId, d.facproveId]);
				const [resp] = await conn.query(sql);
				doc = resp[0];
				if (doc.antproveId) {
					sql = "UPDATE documentospago_facproves SET facproveId = NULL WHERE documentoPagoId = ? AND facproveId = ?";
					sql = mysql.format(sql, [d.documentoPagoId, d.facproveId]);

				} else {
					sql = "DELETE FROM documentospago_facproves WHERE documentoPagoId = ? AND facproveId = ?";
					sql = mysql.format(sql, [d.documentoPagoId, d.facproveId]);
				}
				const [resp2] = await conn.query(sql);
			}
			await conn.end();
			resolve('OK');
		} catch (error) {
			if (conn) {
				if (!conn.connection._closing) await conn.end();
			}
			reject(error)
		}
	});
}

module.exports.DeletedocumentospagoAntprove = async (docpago) => {
	let conn = undefined;
	return new Promise(async (resolve, reject) => {
		try {
			conn = await mysql2.createConnection(obtenerConfiguracion());
			for (let d of docpago) {
				//miramos primero si tiene anticipo asociado
				var sql = "SELECT * FROM documentospago_facproves WHERE documentoPagoId = ? AND antproveId = ?";
				sql = mysql.format(sql, [d.documentoPagoId, d.antproveId]);
				const [resp] = await conn.query(sql);
				doc = resp[0];
				if (doc.facproveId) {
					sql = "UPDATE documentospago_facproves SET antproveId = NULL WHERE documentoPagoId = ? AND antproveId = ?";
					sql = mysql.format(sql, [d.documentoPagoId, d.antproveId]);

				} else {
					var sql = "DELETE FROM documentospago_facproves WHERE documentoPagoId = ? AND antproveId = ?";
					sql = mysql.format(sql, [d.documentoPagoId, d.antproveId]);
				}
				const [resp2] = await conn.query(sql);
			}
			await conn.end();
			resolve('OK');
		} catch (error) {
			if (conn) {
				if (!conn.connection._closing) await conn.end();
			}
			reject(error)
		}
	});
}


var procesaClaveCompuesta = function (d) {
	d.forEach(e => {
		var c = e.codigo.toString();
		var a = e.anyo.toString();
		e.codigo = c + a
	});
	return d;
}

var ProcesaDocumentosObj = function (doc) {
	//if((doc.length == 1 && !doc[0].facproveId) || (doc.length == 1 && !doc[0].antproveId)) return doc;
	var antdoc = null;
	var cont = 1;
	var regs = [];
	var facObj = {

	};
	var antObj = {

	};
	var docObj = {

	};

	doc.forEach(d => {
		//el primer registro siempre se procesa
		if (antdoc) {
			// si se trata de el mismo documento de pago solo adjuntamos la factura
			if (antdoc == d.documentoPagoId) {
				if (d.facproveId) {//procesamos las facturas
					facObj = {
						facproveId: d.facproveId,
						numeroFacturaProveedor: d.numeroFacturaProveedor,
						ref: d.ref,
						fechaFactura: d.fechaFactura,
						fechaRecepcionFactura: d.fechaRecepcionFactura,
						total: d.total,
						totalConIva: d.totalConIva,
						pdfFactura: d.nombreFacprovePdf,
						proveedorNombre: d.proveedorNombre
					};

					docObj.facturas.push(facObj);
					facObj = {}; //una vez incluida la factura en el documento se limpian los datos
				}

				if (d.antproveId) {//procesamos los anticipos
					antObj = {
						antproveId: d.antproveId,
						numeroAnticipoProveedor: d.numeroAnticipoProveedor,
						fechaAnticipo: d.fechaAnticipo,
						totalAnticipo: d.totalAnticipo,
						totalConIvaAnticipo: d.totalConIvaAnticipo,
						proveedorNombreAnticipo: d.proveedorNombreAnticipo
					};

					docObj.anticipos.push(antObj);
					antObj = {}; //una vez incluida la factura en el documento se limpian los datos
				}

			} else {
				//si es otro documento de pago guardamos el anterior y creamos otro
				regs.push(docObj);
				docObj = {
					documentoPagoId: d.documentoPagoId,
					nombre: d.nombre,
					pdf: d.pdf,
					fecha: d.fecha,
					facturas: [],
					anticipos: []
				};
				if (d.facproveId) {//procesamos las facturas
					facObj = {
						facproveId: d.facproveId,
						numeroFacturaProveedor: d.numeroFacturaProveedor,
						ref: d.ref,
						fechaFactura: d.fechaFactura,
						fechaRecepcionFactura: d.fechaRecepcionFactura,
						total: d.total,
						totalConIva: d.totalConIva,
						pdfFactura: d.nombreFacprovePdf,
						proveedorNombre: d.proveedorNombre
					};
					docObj.facturas.push(facObj);
					facObj = {}; //una vez incluida la factura en el documento se limpian los datos
				}

				if (d.antproveId) {//procesamos los anticipos
					antObj = {
						antproveId: d.antproveId,
						numeroAnticipoProveedor: d.numeroAnticipoProveedor,
						fechaAnticipo: d.fechaAnticipo,
						totalAnticipo: d.totalAnticipo,
						totalConIvaAnticipo: d.totalConIvaAnticipo,
						proveedorNombreAnticipo: d.proveedorNombreAnticipo
					};

					docObj.anticipos.push(antObj);
					antObj = {}; //una vez incluida la factura en el documento se limpian los datos
				}

				antdoc = d.documentoPagoId;
			}

		}
		if (!antdoc) {
			docObj = {
				documentoPagoId: d.documentoPagoId,
				nombre: d.nombre,
				pdf: d.pdf,
				fecha: d.fecha,
				facturas: [],
				anticipos: []
			};
			if (d.facproveId) {//procesamos las facturas
				facObj = {
					facproveId: d.facproveId,
					numeroFacturaProveedor: d.numeroFacturaProveedor,
					ref: d.ref,
					fechaFactura: d.fechaFactura,
					fechaRecepcionFactura: d.fechaRecepcionFactura,
					total: d.total,
					totalConIva: d.totalConIva,
					pdfFactura: d.nombreFacprovePdf,
					proveedorNombre: d.proveedorNombre
				};
				docObj.facturas.push(facObj);
				facObj = {}; //una vez incluida la factura en el documento se limpian los datos
			}
			if (d.antproveId) {//procesamos los anticipos
				antObj = {
					antproveId: d.antproveId,
					numeroAnticipoProveedor: d.numeroAnticipoProveedor,
					fechaAnticipo: d.fechaAnticipo,
					totalAnticipo: d.totalAnticipo,
					totalConIvaAnticipo: d.totalConIvaAnticipo,
					proveedorNombreAnticipo: d.proveedorNombreAnticipo
				};

				docObj.anticipos.push(antObj);
				antObj = {}; //una vez incluida la factura en el documento se limpian los datos
			}
			antdoc = d.documentoPagoId;
		}

		//si se trata del ultimo registro lo guardamos
		if (cont == doc.length) {
			regs.push(docObj);
		}
		cont++;
	});

	return regs;
}


//FUNCIONES IA

// Calcular la huella digital del PDF
function calcularHashPdf(buffer) {
	return crypto
		.createHash('sha256')
		.update(buffer)
		.digest('hex');
}

// Comprobar si el PDF ya está registrado
async function buscarDocumentoPagoDuplicado(hashPdf) {

	let conn;

	try {

		conn = await mysql2.createConnection(
			obtenerConfiguracion()
		);

		const [rows] = await conn.query(`
            SELECT
                documentoPagoId,
                nombre,
                fecha,
                pdf
            FROM documentos_pago
            WHERE hashPdf = ?
            LIMIT 1
        `, [hashPdf]);

		return rows.length > 0 ? rows[0] : null;

	} finally {

		if (conn) {
			await conn.end();
		}
	}
}

// Crear un documento de pago completo a partir de un PDF
module.exports.crearDocumentoPagoCompleto = async (
	buffer,
	nombreArchivo,
	nombre,
	fecha
) => {

	let conn;
	let s3;
	let bucket;
	let fileKey;
	let subidaIntentada = false;
	let transaccionIniciada = false;
	let commitIntentado = false;

	try {

		// 1. Volver a analizar el PDF
		const resultado = await module.exports
			.analizarDocumentoPago(buffer, nombreArchivo);

		if (resultado.documentoDuplicado) {

			throw new Error(
				'El PDF ya existe en el documento de pago ' +
				resultado.documentoExistente.documentoPagoId
			);
		}

		if (!resultado.puedeCrear) {
			throw new Error(
				'El documento contiene facturas o anticipos con incidencias'
			);
		}

		// 2. Validar los datos confirmados por el usuario
		nombre = String(nombre || '').trim();

		if (!nombre || nombre.length > 255) {
			throw new Error('El nombre del documento no es válido');
		}

		if (!moment(fecha, 'YYYY-MM-DD', true).isValid()) {
			throw new Error('La fecha del documento no es válida');
		}

		nombreArchivo = resultado.documentoPago.pdf;

		// 3. Obtener configuración de S3
		const configuracionS3 = await obtenerS3DocumentoPago();

		s3 = configuracionS3.s3;
		bucket = configuracionS3.bucket;

		// 4. Abrir conexión e iniciar transacción
		conn = await mysql2.createConnection(
			obtenerConfiguracion()
		);

		await conn.beginTransaction();
		transaccionIniciada = true;


		// 5. Comprobar y bloquear las facturas y anticipos

		const idsFacturasDirectas = new Set();
		const idsFacturasAsociadas = new Set();
		const idsAnticipos = new Set();

		for (const operacion of resultado.operaciones) {

			if (operacion.factura) {
				idsFacturasDirectas.add(
					Number(operacion.factura.facproveId)
				);
			}

			if (operacion.anticipo) {
				idsAnticipos.add(
					Number(operacion.anticipo.antproveId)
				);
			}

			if (operacion.facturaAsociada) {
				idsFacturasAsociadas.add(
					Number(operacion.facturaAsociada.facproveId)
				);
			}
		}

		// Unificar las facturas sin duplicidades
		const idsFacturas = [...new Set([
			...idsFacturasDirectas,
			...idsFacturasAsociadas
		])].sort((a, b) => a - b);

		const anticiposIds = [...idsAnticipos]
			.sort((a, b) => a - b);

		// Comprobar y bloquear las facturas
		if (idsFacturas.length > 0) {

			const [facturas] = await conn.query(`
				SELECT facproveId, contabilizada, empresaId
				FROM facprove
				WHERE facproveId IN (?)
				ORDER BY facproveId
				FOR UPDATE
			`, [idsFacturas]);

			if (facturas.length !== idsFacturas.length) {
				throw new Error(
					'Alguna factura ya no está disponible'
				);
			}

			for (const factura of facturas) {

				if (
					Number(factura.empresaId) !==
					Number(resultado.empresaId)
				) {
					throw new Error(
						'Ha cambiado la empresa de alguna factura'
					);
				}

				// Solo las facturas directas deben estar contabilizadas
				if (
					idsFacturasDirectas.has(
						Number(factura.facproveId)
					) &&
					Number(factura.contabilizada) !== 1
				) {
					throw new Error(
						'Ha cambiado el estado de alguna factura'
					);
				}
			}
		}

		// Comprobar y bloquear los anticipos
		if (anticiposIds.length > 0) {

			const [anticipos] = await conn.query(`
				SELECT antproveId, contabilizada, empresaId
				FROM antprove
				WHERE antproveId IN (?)
				ORDER BY antproveId
				FOR UPDATE
			`, [anticiposIds]);

			if (anticipos.length !== anticiposIds.length) {
				throw new Error(
					'Algún anticipo ya no está disponible'
				);
			}

			for (const anticipo of anticipos) {

				if (
					Number(anticipo.contabilizada) !== 1 ||
					Number(anticipo.empresaId) !==
					Number(resultado.empresaId)
				) {
					throw new Error(
						'Ha cambiado el estado de algún anticipo'
					);
				}
			}

			// Comprobar que no han cambiado las facturas
			// asociadas a los anticipos
			for (const operacion of resultado.operaciones) {

				if (!operacion.anticipo) {
					continue;
				}

				const [relaciones] = await conn.query(`
					SELECT facproveId
					FROM facprove_antproves
					WHERE antproveId = ?
					FOR UPDATE
				`, [operacion.anticipo.antproveId]);

				const idsAsociados = [...new Set(
					relaciones
						.filter(r => r.facproveId != null)
						.map(r => Number(r.facproveId))
				)];

				const facturaEsperada = operacion.facturaAsociada
					? Number(operacion.facturaAsociada.facproveId)
					: null;

				if (
					idsAsociados.length > 1 ||
					(idsAsociados[0] ?? null) !== facturaEsperada
				) {
					throw new Error(
						'Ha cambiado la factura asociada al anticipo ' +
						operacion.anticipo.antproveId
					);
				}
			}
		}

		// 6. Crear la cabecera
		const [insertDocumento] = await conn.query(`
            INSERT INTO documentos_pago
            SET ?
        `, [{
			nombre: nombre,
			fecha: fecha,
			pdf: null,
			hashPdf: resultado.hashPdf
		}]);

		const documentoPagoId = insertDocumento.insertId;

		// 7. Preparar el nombre definitivo del PDF
		const nombrePdf = documentoPagoId + '_' + nombreArchivo;

		if (nombrePdf.length > 255) {
			throw new Error('El nombre del PDF es demasiado largo');
		}

		fileKey = 'docpago/' + nombrePdf;

		// 8. Asociar las facturas
		// 8. Asociar las facturas y los anticipos

		// 8.1. Asociar las facturas
		for (const facproveId of idsFacturas) {

			const requiereContabilizada =
				idsFacturasDirectas.has(facproveId);

			const [insertFactura] = await conn.query(`
        INSERT INTO documentospago_facproves
        (
            documentoPagoId,
            facproveId,
            antproveId,
            codigo,
            anyo,
            empresaConta
        )
        SELECT
            ?,
            f.facproveId,
            NULL,
            NULL,
            NULL,
            e.contabilidad
        FROM facprove AS f
        INNER JOIN empresas AS e
            ON e.empresaId = f.empresaId
        WHERE f.facproveId = ?
        AND f.empresaId = ?
        AND (? = 0 OR f.contabilizada = 1)
    `, [
				documentoPagoId,
				facproveId,
				resultado.empresaId,
				requiereContabilizada ? 1 : 0
			]);

			if (insertFactura.affectedRows !== 1) {
				throw new Error(
					'No se ha podido asociar la factura ' +
					facproveId
				);
			}
		}

		// 8.2. Asociar los anticipos
		for (const antproveId of anticiposIds) {

			const [insertAnticipo] = await conn.query(`
				INSERT INTO documentospago_facproves
				(
					documentoPagoId,
					facproveId,
					antproveId,
					codigo,
					anyo,
					empresaConta
				)
				SELECT
					?,
					NULL,
					a.antproveId,
					NULL,
					NULL,
					e.contabilidad
				FROM antprove AS a
				INNER JOIN empresas AS e
					ON e.empresaId = a.empresaId
				WHERE a.antproveId = ?
				AND a.empresaId = ?
				AND a.contabilizada = 1
			`, [
				documentoPagoId,
				antproveId,
				resultado.empresaId
			]);

			if (insertAnticipo.affectedRows !== 1) {
				throw new Error(
					'No se ha podido asociar el anticipo ' +
					antproveId
				);
			}
		}

		// 9. Subir el PDF directamente a S3
		subidaIntentada = true;

		await s3.upload({
			Bucket: bucket,
			Key: fileKey,
			Body: buffer,
			ContentType: 'application/pdf'
		}).promise();

		// 10. Actualizar el PDF de la cabecera
		await conn.query(`
            UPDATE documentos_pago
            SET pdf = ?
            WHERE documentoPagoId = ?
        `, [
			nombrePdf,
			documentoPagoId
		]);

		// 11. Confirmar la transacción
		commitIntentado = true;
		await conn.commit();
		transaccionIniciada = false;

		// 12. Devolver el resultado
		// 12. Devolver el resultado
		return {
			creado: true,
			documentoPagoId: documentoPagoId,
			nombre: nombre,
			fecha: fecha,
			pdf: nombrePdf,
			hashPdf: resultado.hashPdf,
			empresaId: resultado.empresaId,

			numeroOperaciones: resultado.numeroOperaciones,

			numeroFacturas: resultado.numeroFacturas,
			numeroAnticipos: resultado.numeroAnticipos,

			numeroFacturasAsociadas: idsFacturasAsociadas.size,

			totalFacturasVinculadas: idsFacturas.length,

			importeFacturas: resultado.importeFacturas,
			importeAnticipos: resultado.importeAnticipos,
			importeTotal: resultado.importeTotal
		};

	} catch (err) {

		let rollbackCorrecto = !transaccionIniciada;

		// Deshacer las operaciones de MySQL
		if (conn && transaccionIniciada) {
			try {
				await conn.rollback();
				rollbackCorrecto = true;
			} catch (errorRollback) {
				console.error(
					'Error al deshacer la transacción:',
					errorRollback
				);
			}
		}

		// Eliminar el PDF si la transacción se ha deshecho
		// y todavía no se había intentado confirmar
		if (
			subidaIntentada &&
			rollbackCorrecto &&
			!commitIntentado
		) {
			try {
				await s3.deleteObject({
					Bucket: bucket,
					Key: fileKey
				}).promise();

			} catch (errorS3) {
				console.error(
					'Error al eliminar el PDF de S3:',
					errorS3
				);
			}
		}

		if (commitIntentado) {
			console.error(
				'Comprobar el estado final del documento:',
				fileKey
			);
		}

		throw err;

	} finally {

		if (conn) {
			await conn.end();
		}
	}
};

// Analizar un documento de pago mediante su PDF
module.exports.analizarDocumentoPago = async (
	buffer,
	nombreArchivo
) => {

	if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
		throw new Error('No se ha recibido el PDF');
	}

	if (
		typeof nombreArchivo !== 'string' ||
		!/\.pdf$/i.test(nombreArchivo)
	) {
		throw new Error('El nombre del archivo no es válido');
	}

	// Eliminar posibles rutas del nombre del archivo
	nombreArchivo = nombreArchivo.split(/[\\/]/).pop();

	// Calcular el hash del PDF
	const hashPdf = calcularHashPdf(buffer);

	// Comprobar si ya existe
	const documentoExistente =
		await buscarDocumentoPagoDuplicado(hashPdf);

	// Obtener el resultado de la conciliación
	const resultado = await facturasProveedoresDb
		.conciliarPdfAbanca(buffer);

	//obtener la fecha contable del documento de pago
	const fechaContabilidad = await obtenerFechaDocumentoPagoContabilidad(
		resultado,
		resultado.empresaId
	);

	if (fechaContabilidad) {
		resultado.fechaDocumento = fechaContabilidad;
	} else {
		resultado.avisos = resultado.avisos || [];

		resultado.avisos.push(
			'No se ha podido obtener la fecha de pago de la ' +
			'contabilidad. Se utilizará la fecha ' +
			'del justificante bancario.'
		);
	}

	// Proponer el nombre del documento sin la extensión
	const nombre = nombreArchivo.replace(/\.pdf$/i, '');

	const incidencias = [...(resultado.incidencias || [])];

	if (documentoExistente) {

		incidencias.push(
			'El PDF ya está registrado en el documento de pago ' +
			documentoExistente.documentoPagoId +
			' - ' +
			documentoExistente.nombre
		);
	}

	return {
		...resultado,

		hashPdf: hashPdf,

		documentoDuplicado: !!documentoExistente,

		documentoExistente: documentoExistente,

		incidencias: incidencias,

		puedeCrear:
			resultado.puedeCrear && !documentoExistente,

		documentoPago: {
			documentoPagoId: 0,
			nombre: nombre,
			fecha: resultado.fechaDocumento,
			pdf: nombreArchivo
		}
	};
};

async function obtenerS3DocumentoPago() {

	const p = await parametrosDb.getParametroNuevo(0);

	AWS.config.region = p.bucket_region_server;

	AWS.config.credentials = new AWS.CognitoIdentityCredentials({
		IdentityPoolId: p.identity_pool_server
	});

	const s3 = new AWS.S3();

	return {
		s3,
		bucket: p.bucket_server
	};
}

// Obtener URL firmada para visualizar un documento de pago
module.exports.obtenerUrlDocumentoPago = async (documentoPagoId) => {

	let conn;

	try {

		// 1. Validar el identificador
		documentoPagoId = Number(documentoPagoId);

		if (
			!Number.isSafeInteger(documentoPagoId) ||
			documentoPagoId <= 0
		) {
			throw new Error('El identificador del documento no es válido');
		}

		// 2. Obtener el nombre del archivo
		conn = await mysql2.createConnection(
			obtenerConfiguracion()
		);

		const [rows] = await conn.query(`
            SELECT
                documentoPagoId,
                pdf
            FROM documentos_pago
            WHERE documentoPagoId = ?
        `, [documentoPagoId]);

		if (rows.length === 0) {
			throw new Error('Documento de pago no encontrado');
		}

		const filename = rows[0].pdf;

		if (!filename) {
			throw new Error('El documento de pago no tiene archivo asociado');
		}

		// 3. Validar el nombre del archivo
		if (
			typeof filename !== 'string' ||
			/[\\/\x00-\x1F]/.test(filename) ||
			filename === '.' ||
			filename === '..'
		) {
			throw new Error('El nombre del archivo no es válido');
		}

		// 4. Cerrar la conexión MySQL
		await conn.end();
		conn = null;

		// 5. Obtener configuración de Amazon S3
		const { s3, bucket } = await obtenerS3DocumentoPago();

		// 6. Generar URL firmada
		const expiracion = 3600;

		const url = await s3.getSignedUrlPromise('getObject', {
			Bucket: bucket,
			Key: 'docpago/' + filename,
			Expires: expiracion,
			ResponseContentDisposition: 'inline',
			ResponseCacheControl: 'no-store'
		});

		// 7. Devolver los datos
		return {
			documentoPagoId: documentoPagoId,
			filename: filename,
			url: url,
			expiracion: expiracion
		};

	} finally {

		if (conn) {
			await conn.end();
		}
	}
};

async function obtenerFechaDocumentoPagoContabilidad(resultado, empresaId) {
	let conndb = undefined;
	let fechaContable = null;

	try {
		//obtener las facturas contabilizadas
		const facturas = (resultado.operaciones || [])
			.filter(op => op.factura &&
				Number(op.factura.contabilizada) === 1
			)
			.map(op => op.factura);

		//obtener los anticipos contabilizados
		const anticipos = (resultado.operaciones || [])
			.filter(op => op.anticipo &&
				Number(op.anticipo.contabilizada) === 1
			)
			.map(op => op.anticipo);

		// Obtener la base de datos contable de la empresa
		const empresa = await empresasDb.getEmpresaNew(empresaId);

		if (!empresa || !empresa.contabilidad) {
			return null;
		}

		const db = empresa.contabilidad;

		// Conectar con la contabilidad
		conndb = await mysql2.createConnection(obtenerConfiguracionDB(db));

		// Buscar primero entre las facturas
		for (const f of facturas) {
			let sql = `
				SELECT
				CAST(DATE_FORMAT(p.fecultpa, '%Y-%m-%d') AS CHAR) AS fechaPago
				FROM pagos AS p
				WHERE p.numserie = '1'
				AND p.numfactu = ?
				AND p.fecfactu = ?
			`
			sql = mysql.format(sql, [f.numeroFacturaProveedor, f.fecha]);
			const [resp] = await conndb.query(sql);

			if (resp.length > 0 && resp[0].fechaPago) {
				fechaContable = resp[0].fechaPago.toString();
				return fechaContable;
			}
		}

		// Si no encontramos fecha, buscar entre los anticipos
		for (const a of anticipos) {
			let sql = `
				SELECT
				CAST(DATE_FORMAT(p.fecultpa, '%Y-%m-%d') AS CHAR) AS fechaPago
				FROM pagos AS p
				WHERE p.numserie = '9'
				AND p.numfactu = ?
				AND p.fecfactu = ?
			`
			sql = mysql.format(sql, [a.numeroAnticipoProveedor, a.fecha]);
			const [resp] = await conndb.query(sql);

			if (resp.length > 0 && resp[0].fechaPago) {
				fechaContable = resp[0].fechaPago.toString();
				return fechaContable;
			}
		}

		// Si no encontramos ninguna fecha válida
		return null;
	} catch (err) {

		console.error(
			'Error obteniendo fecha de pago de contabilidad:',
			err.message
		);

		return null;

	} finally {

		if (conndb) {
			await conndb.end().catch(err => {
				console.error(
					'Error cerrando conexión contable:',
					err.message
				);
			});
		}
	}
}

