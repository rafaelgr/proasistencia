import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import moment from "moment";
// Ojo: con la extensión .js; ESM no la añade solo
import facturasDb from "../lib/facturas/facturas_db_mysql.js";
//
import {
  listarTablas,
  describirTabla,
  ejecutarConsulta
} from "./consultasDb.mjs";

const FECHA = /^\d{4}-\d{2}-\d{2}$/;
const MAX_MOSTRAR = 50;

export function crearServidorMcp() {
  const server = new McpServer({ name: "proasistencia", version: "1.0.0" });

  server.registerTool(
    "facturas_del_dia",
    {
      description:
        "Lista las facturas emitidas en una fecha o en un rango de fechas (formato YYYY-MM-DD). " +
        "Sin fechas, devuelve las de hoy. Se puede filtrar por empresa y por departamento. Solo lectura.",
      inputSchema: {
        fecha: z.string().regex(FECHA).optional(),
        hasta: z.string().regex(FECHA).optional(),
        empresaId: z.number().int().positive().optional(),
        departamentoId: z.number().int().positive().optional(),
      },
    },
    async ({ fecha, hasta, empresaId, departamentoId }) => {
      try {
        const desde = fecha ?? moment().format("YYYY-MM-DD");
        const hastaF = hasta ?? desde;

        if (!moment(desde, "YYYY-MM-DD", true).isValid() ||
          !moment(hastaF, "YYYY-MM-DD", true).isValid()) {
          return { isError: true, content: [{ type: "text", text: "Fecha no válida." }] };
        }
        if (moment(hastaF).isBefore(desde)) {
          return { isError: true, content: [{ type: "text", text: "'hasta' es anterior a 'fecha'." }] };
        }

        const filas = await facturasDb.getFacturasPorFechaMcp(
          desde, hastaF, empresaId ?? 0, departamentoId ?? 0
        );

        const suma = (campo) =>
          Math.round(filas.reduce((s, f) => s + Number(f[campo] || 0), 0) * 100) / 100;

        const salida = {
          desde,
          hasta: hastaF,
          totalFacturas: filas.length,
          sumaBase: suma("total"),
          sumaConIva: suma("totalConIva"),
          mostradas: Math.min(filas.length, MAX_MOSTRAR),
          facturas: filas.slice(0, MAX_MOSTRAR),
        };
        return { content: [{ type: "text", text: JSON.stringify(salida, null, 2) }] };
      } catch (err) {
        console.error("MCP facturas_del_dia:", err);
        return {
          isError: true,
          content: [{ type: "text", text: "No se pudieron recuperar las facturas." }],
        };
      }
    }
  );

  server.registerTool(
    "listar_tablas",
    {
      description:
        "Obtiene el listado de tablas de la base de datos " +
        "de PROASISTENCIA. Utilizar esta herramienta para " +
        "conocer las tablas disponibles antes de realizar consultas.",
      inputSchema: {}
    },
    async () => {
      try {

        const tablas = await listarTablas();

        const salida = {
          totalTablas: tablas.length,
          tablas: tablas
        };

        return {
          content: [{
            type: "text",
            text: JSON.stringify(salida, null, 2)
          }]
        };

      } catch (err) {

        console.error("MCP listar_tablas:", err);

        return {
          isError: true,
          content: [{
            type: "text",
            text: "No se pudieron recuperar las tablas."
          }]
        };
      }
    }
  );

  server.registerTool(
    "describir_tabla",
    {
      description:
        "Obtiene la estructura de una tabla de PROASISTENCIA, " +
        "incluyendo sus campos, tipos de datos, claves primarias " +
        "y relaciones con otras tablas. Utilizar antes de " +
        "generar una consulta SQL para conocer los nombres " +
        "reales de los campos y evitar inventarlos.",

      inputSchema: {
        tabla: z.string().min(1).max(64)
      }
    },
    async ({ tabla }) => {
      try {

        const salida = await describirTabla(tabla);

        return {
          content: [{
            type: "text",
            text: JSON.stringify(salida, null, 2)
          }]
        };

      } catch (err) {

        console.error("MCP describir_tabla:", err);

        return {
          isError: true,
          content: [{
            type: "text",
            text: "No se pudo recuperar la estructura de la tabla."
          }]
        };
      }
    }
  );

  server.registerTool(
    "ejecutar_consulta",
    {
      description:
        "Ejecuta una consulta SQL de solo lectura sobre " +
        "la base de datos de PROASISTENCIA. " +
        "Permite obtener listados, estadísticas, agrupaciones, " +
        "sumatorios y consultas relacionadas entre tablas. " +
        "Antes de generar una consulta, utiliza listar_tablas " +
        "y describir_tabla para conocer la estructura real " +
        "de la base de datos. " +
        "Utiliza sintaxis compatible con MySQL 5.0. " +
        "Solo se permiten consultas SELECT. " +
        "No inventes nombres de tablas ni campos. " +
        "El resultado está limitado a 500 registros.",

      inputSchema: {
        sql: z.string().min(1).max(20000)
      }
    },
    async ({ sql }) => {

      try {

        console.log("MCP ejecutar_consulta:", sql);

        const salida = await ejecutarConsulta(sql);

        return {
          content: [{
            type: "text",
            text: JSON.stringify(salida, null, 2)
          }]
        };

      } catch (err) {

        console.error("MCP ejecutar_consulta:", err.message);

        return {
          isError: true,
          content: [{
            type: "text",
            text: "No se pudo ejecutar la consulta. " +
              "Revisa la sintaxis y la estructura " +
              "de las tablas."
          }]
        };
      }
    }
  );

  return server;
}