import mysql from "mysql2/promise";

const pool = mysql.createPool({
    host: process.env.MCP_MYSQL_HOST,
    port: Number(process.env.MCP_MYSQL_PORT || 3306),
    database: process.env.MCP_MYSQL_DATABASE,
    user: process.env.MCP_MYSQL_USER,
    password: process.env.MCP_MYSQL_PASSWORD,
    waitForConnections: true,
    connectionLimit: 3,
    queueLimit: 10,
    connectTimeout: 10000,
    multipleStatements: false,
    dateStrings: true
});

// Comprobar la conexión con la base de datos
export async function comprobarConexion() {

    const [filas] = await pool.query(`
        SELECT
            DATABASE() AS baseDatos,
            CURRENT_USER() AS usuario
    `);

    return filas[0];
}

// Obtener las tablas de la base de datos
export async function listarTablas() {

    const [filas] = await pool.query(`
        SELECT
            TABLE_NAME AS nombre
        FROM INFORMATION_SCHEMA.TABLES
        WHERE TABLE_SCHEMA = DATABASE()
          AND TABLE_TYPE = 'BASE TABLE'
        ORDER BY TABLE_NAME
    `);

    return filas.map(fila => fila.nombre);
}

// Obtener la estructura de una tabla
export async function describirTabla(nombreTabla) {

    const [campos] = await pool.query(`
        SELECT
            COLUMN_NAME AS nombre,
            COLUMN_TYPE AS tipo,
            IS_NULLABLE AS permiteNulos,
            COLUMN_KEY AS clave,
            COLUMN_DEFAULT AS valorDefecto,
            EXTRA AS extra,
            COLUMN_COMMENT AS comentario
        FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE()
          AND TABLE_NAME = ?
        ORDER BY ORDINAL_POSITION
    `, [nombreTabla]);

    if (campos.length === 0) {
        throw new Error("La tabla no existe o no es accesible.");
    }

    const [relaciones] = await pool.query(`
        SELECT
            COLUMN_NAME AS campo,
            REFERENCED_TABLE_NAME AS tablaRelacionada,
            REFERENCED_COLUMN_NAME AS campoRelacionado
        FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
        WHERE TABLE_SCHEMA = DATABASE()
          AND TABLE_NAME = ?
          AND REFERENCED_TABLE_NAME IS NOT NULL
    `, [nombreTabla]);

    return {
        tabla: nombreTabla,
        totalCampos: campos.length,
        campos,
        relaciones
    };
}

// Validar consulta SQL de lectura
function validarConsulta(sql) {

    if (typeof sql !== "string" || !sql.trim()) {
        throw new Error("La consulta está vacía.");
    }

    sql = sql.trim().replace(/;$/, "").trim();

    // Solo se permiten consultas SELECT
    if (!/^SELECT\b/i.test(sql)) {
        throw new Error("Solo se permiten consultas SELECT.");
    }

    // Impedir múltiples instrucciones
    if (sql.includes(";")) {
        throw new Error("No se permiten múltiples instrucciones.");
    }

    // Impedir comentarios SQL
    if (/--|#|\/\*|\*\//.test(sql)) {
        throw new Error("No se permiten comentarios SQL.");
    }

    // Impedir operaciones no autorizadas
    const prohibidas =
        /\b(INSERT|UPDATE|DELETE|DROP|ALTER|CREATE|TRUNCATE|REPLACE|GRANT|REVOKE|CALL|INTO|OUTFILE|DUMPFILE|LOAD_FILE|SLEEP|BENCHMARK|GET_LOCK|RELEASE_LOCK|PROCEDURE)\b/i;

    if (prohibidas.test(sql)) {
        throw new Error("La consulta contiene operaciones no permitidas.");
    }

    if (/\bLOCK\s+IN\s+SHARE\s+MODE\b/i.test(sql)) {
        throw new Error("No se permiten bloqueos.");
    }

    return sql;
}


// Ejecutar consulta SQL de solo lectura
export async function ejecutarConsulta(sql) {

    sql = validarConsulta(sql);

    const maxRegistros = 500;

    const consulta = `
        SELECT *
        FROM (${sql}) AS resultado_mcp
        LIMIT ${maxRegistros + 1}
    `;

    const [filas] = await pool.query({
        sql: consulta,
        timeout: 15000
    });

    return {
        totalRegistrosDevueltos: Math.min(
            filas.length,
            maxRegistros
        ),
        resultadoLimitado: filas.length > maxRegistros,
        limiteRegistros: maxRegistros,
        registros: filas.slice(0, maxRegistros)
    };
}