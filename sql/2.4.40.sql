CREATE USER 'claude_consultas'@'localhost'
IDENTIFIED BY '20Aritel23';

GRANT SELECT ON proasistencia.*
TO 'claude_consultas'@'localhost';