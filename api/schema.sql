CREATE TABLE IF NOT EXISTS vehiculos (
 id TEXT PRIMARY KEY,
 marca TEXT NOT NULL,
 modelo TEXT NOT NULL,
 matricula TEXT NOT NULL UNIQUE COLLATE NOCASE,
 anio INTEGER NOT NULL CHECK(anio BETWEEN 1900 AND 2200),
 tarifa_centavos INTEGER NOT NULL CHECK(tarifa_centavos > 0),
 estado TEXT NOT NULL CHECK(estado IN ('disponible','alquilado','mantenimiento')),
 creado TEXT NOT NULL,
 actualizado TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_vehiculos_estado ON vehiculos(estado);

CREATE TABLE IF NOT EXISTS api_attempts (ip TEXT PRIMARY KEY, attempts INTEGER NOT NULL, resets INTEGER NOT NULL);
