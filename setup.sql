-- Karma: Tu Refugio Emocional — Setup SQL
-- Ejecutar en MySQL como root antes de arrancar el backend

CREATE DATABASE IF NOT EXISTS karma_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'KarmaAdmin'@'localhost'
  IDENTIFIED BY 'KarmaPass123!';

GRANT ALL PRIVILEGES ON karma_db.* TO 'KarmaAdmin'@'localhost';

FLUSH PRIVILEGES;

-- Las tablas se crean automáticamente vía Hibernate (ddl-auto=update)
-- Insertar admin inicial (password: Admin1234!)
-- Ejecutar DESPUÉS de que el backend haya arrancado por primera vez y las tablas estén creadas:

-- INSERT INTO usuario (nombre, apellido, email, password, rol, activo, fecha_creacion)
-- VALUES ('Admin', 'Karma', 'admin@karma.cl',
--   '$2a$10$REEMPLAZA_CON_HASH_BCRYPT',
--   'ADMIN', true, NOW());
