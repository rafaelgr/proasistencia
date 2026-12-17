import express, { Router } from "express";
import crypto from "node:crypto";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { crearServidorMcp } from "./crearServidor.mjs";

function autenticarMcp(req, res, next) {
  const esperado = process.env.MCP_TOKEN;
  const recibido = (req.headers.authorization ?? "").replace(/^Bearer\s+/i, "");
  const a = Buffer.from(recibido);
  const b = Buffer.from(esperado ?? "");
  if (!esperado || a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return res.status(401).json({ error: "No autorizado" });
  }
  next();
}

const router = Router();
//router.use(autenticarMcp);
router.use(express.json());

router.post("/", async (req, res) => {
  const server = crearServidorMcp();
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });
  res.on("close", () => {
    transport.close();
    server.close();
  });
  try {
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  } catch (err) {
    console.error(err);
    if (!res.headersSent) {
      res.status(500).json({
        jsonrpc: "2.0",
        error: { code: -32603, message: "Error interno" },
        id: null,
      });
    }
  }
});

const noPermitido = (req, res) =>
  res.status(405).json({
    jsonrpc: "2.0",
    error: { code: -32000, message: "Method not allowed." },
    id: null,
  });
router.get("/", noPermitido);
router.delete("/", noPermitido);

export default router;