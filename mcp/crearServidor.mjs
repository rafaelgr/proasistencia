import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import moment from "moment";
// Ojo: con la extensión .js; ESM no la añade solo
import facturasDb from "../lib/facturas/facturas_db_mysql.js";

const FECHA = /^\d{4}-\d{2}-\d{2}$/;
const MAX_MOSTRAR = 50;

export function crearServidorMcp() {
  const server = new McpServer({ name: "facturas", version: "1.0.0" });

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

  return server;
}