const jwt = require('jsonwebtoken');
const usuariosDb = require('../usuarios/usuarios_db_mysql');

const ISSUER = 'PROASISTENCIA';
const AUDIENCE = 'PROASISTENCIA-SESION';

// Generar token de sesión
module.exports.generarToken = function (usuarioId) {

    if (!process.env.SESION_JWT_SECRET) {
        throw new Error('SESION_JWT_SECRET no configurada');
    }

    return jwt.sign(
        {
            usuarioId: usuarioId
        },
        process.env.SESION_JWT_SECRET,
        {
            algorithm: 'HS256',
            expiresIn: process.env.SESION_JWT_EXPIRACION || '24h',
            issuer: ISSUER,
            audience: AUDIENCE
        }
    );
};


// Validar token de sesión
module.exports.validarToken = async function (req, res, next) {

    const authorization = req.headers.authorization || '';

    const coincidencia = authorization.match(/^Bearer\s+(\S+)$/i);

    if (!coincidencia) {

        return res.status(401).json({
            error: 'Token de sesión no proporcionado'
        });
    }

    let datos;

    try {

        datos = jwt.verify(
            coincidencia[1],
            process.env.SESION_JWT_SECRET,
            {
                algorithms: ['HS256'],
                issuer: ISSUER,
                audience: AUDIENCE
            }
        );

    } catch (err) {

        return res.status(401).json({
            error: 'Token de sesión inválido o caducado'
        });
    }

    if (!Number.isSafeInteger(datos.usuarioId) ||
        datos.usuarioId <= 0) {

        return res.status(401).json({
            error: 'Usuario no válido'
        });
    }

    try {

        const usuario = await new Promise((resolve, reject) => {

            usuariosDb.getUsuarioSesion(
                datos.usuarioId,
                function (err, usuario) {

                    if (err) return reject(err);

                    resolve(usuario);
                }
            );
        });

        if (!usuario) {

            return res.status(403).json({
                error: 'Usuario no autorizado'
            });
        }

        req.usuarioSesion = usuario;

        next();

    } catch (err) {

        console.error('Error validando sesión:', err.message);

        return res.status(500).json({
            error: 'Error al validar la sesión'
        });
    }
};