-- SCRIPT DE MEJORA Y DATOS DE PRUEBA MASIVOS PARA WARQUEST
-- Este script recrea las tablas y llena la base de datos con decenas de guerreros,
-- múltiples grupos, docenas de retos y cientos de puntos para simular una App en pleno apogeo.

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

-- Eliminamos las tablas viejas si existen
DROP TABLE IF EXISTS `prueba`;
DROP TABLE IF EXISTS `reto_asignado`;
DROP TABLE IF EXISTS `miembro_grupo`;
DROP TABLE IF EXISTS `grupo`;
DROP TABLE IF EXISTS `reto`;
DROP TABLE IF EXISTS `usuario`;

-- --------------------------------------------------------
-- 1. TABLA USUARIOS (El Gran Batallón)
-- --------------------------------------------------------
CREATE TABLE `usuario` (
  `id_user` int(11) UNSIGNED NOT NULL AUTO_INCREMENT,
  `email` varchar(200) NOT NULL,
  `pass_hash` varchar(200) NOT NULL,
  `nombre` varchar(40) NOT NULL,
  `fecha_creado_u` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id_user`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `usuario` (`id_user`, `email`, `pass_hash`, `nombre`) VALUES
(1, 'raul@prueba.com', '1234', 'Raúl el Creador'),
(2, 'lucas@prueba.com', '1234', 'Lucas'),
(3, 'pedro@prueba.com', '1234', 'Pedro el Fuerte'),
(4, 'maria@prueba.com', '1234', 'María Ninja'),
(5, 'juan@prueba.com', '1234', 'Juan Hacker'),
(6, 'ana@prueba.com', '1234', 'Ana Sniper'),
(7, 'carlos@prueba.com', '1234', 'Carlos Tanque'),
(8, 'sofia@prueba.com', '1234', 'Sofía Curandera'),
(9, 'diego@prueba.com', '1234', 'Diego Veloz'),
(10, 'elena@prueba.com', '1234', 'Elena Pro'),
(11, 'david@prueba.com', '1234', 'David Berserker'),
(12, 'laura@prueba.com', '1234', 'Laura MVP'),
(13, 'mario@prueba.com', '1234', 'Mario Boss'),
(14, 'sara@prueba.com', '1234', 'Sara Fantasma'),
(15, 'profesor@prueba.com', '1234', 'El Profe Final');

-- --------------------------------------------------------
-- 2. TABLA GRUPO (Las Facciones)
-- --------------------------------------------------------
CREATE TABLE `grupo` (
  `id_grupo` int(11) UNSIGNED NOT NULL AUTO_INCREMENT,
  `nombre_grupo` varchar(100) NOT NULL,
  `code_grupo` varchar(10) NOT NULL,
  `creado_por_user_id` int(11) UNSIGNED NOT NULL,
  `fecha_creado_g` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id_grupo`),
  UNIQUE KEY `code_grupo_unico` (`code_grupo`),
  CONSTRAINT `fk_grupo_creador` FOREIGN KEY (`creado_por_user_id`) REFERENCES `usuario` (`id_user`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `grupo` (`id_grupo`, `nombre_grupo`, `code_grupo`, `creado_por_user_id`) VALUES
(1, 'Grupo de Informáticos', 'ND83Q', 1),
(2, 'Los del Pueblo', 'PBL01', 3),
(3, 'Gym Bros', 'GYM99', 7),
(4, 'Clase 1º DAW', 'DAW01', 15),
(5, 'Familia', 'FAM00', 6),
(6, 'Los Gamers', 'GAMER', 13);

-- --------------------------------------------------------
-- 3. TABLA MIEMBROS DE GRUPO (Alianzas)
-- --------------------------------------------------------
CREATE TABLE `miembro_grupo` (
  `id_miembro` int(11) UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_grupo` int(11) UNSIGNED NOT NULL,
  `id_user` int(11) UNSIGNED NOT NULL,
  `rol` enum('admin','miembro') NOT NULL DEFAULT 'miembro',
  `fecha_union` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id_miembro`),
  CONSTRAINT `fk_miembro_grupo` FOREIGN KEY (`id_grupo`) REFERENCES `grupo` (`id_grupo`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_miembro_user` FOREIGN KEY (`id_user`) REFERENCES `usuario` (`id_user`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Informáticos (Gran competencia)
INSERT INTO `miembro_grupo` (`id_grupo`, `id_user`, `rol`) VALUES
(1, 1, 'admin'), (1, 2, 'miembro'), (1, 5, 'miembro'), (1, 10, 'miembro'), (1, 11, 'miembro'), (1, 12, 'miembro');

-- Los del Pueblo
INSERT INTO `miembro_grupo` (`id_grupo`, `id_user`, `rol`) VALUES
(2, 3, 'admin'), (2, 4, 'miembro'), (2, 1, 'miembro'), (2, 8, 'miembro'), (2, 9, 'miembro');

-- Gym Bros
INSERT INTO `miembro_grupo` (`id_grupo`, `id_user`, `rol`) VALUES
(3, 7, 'admin'), (3, 3, 'miembro'), (3, 11, 'miembro'), (3, 1, 'miembro');

-- Clase 1º DAW (Todos están aquí)
INSERT INTO `miembro_grupo` (`id_grupo`, `id_user`, `rol`) VALUES
(4, 15, 'admin'), (4, 1, 'miembro'), (4, 2, 'miembro'), (4, 4, 'miembro'), (4, 5, 'miembro'), (4, 6, 'miembro'), (4, 10, 'miembro');

-- Familia
INSERT INTO `miembro_grupo` (`id_grupo`, `id_user`, `rol`) VALUES
(5, 6, 'admin'), (5, 9, 'miembro'), (5, 14, 'miembro');

-- Gamers
INSERT INTO `miembro_grupo` (`id_grupo`, `id_user`, `rol`) VALUES
(6, 13, 'admin'), (6, 1, 'miembro'), (6, 5, 'miembro'), (6, 12, 'miembro');

-- --------------------------------------------------------
-- 4. TABLA RETO (Armería Expandida)
-- --------------------------------------------------------
CREATE TABLE `reto` (
  `id_reto` int(11) UNSIGNED NOT NULL AUTO_INCREMENT,
  `nombre_reto` varchar(100) NOT NULL,
  `descripcion_reto` text NOT NULL,
  `dificultad` enum('easy','medium','hard','extreme') NOT NULL,
  `puntos_reto` int(11) NOT NULL,
  `fecha_creado_reto` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id_reto`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `reto` (`id_reto`, `nombre_reto`, `descripcion_reto`, `dificultad`, `puntos_reto`) VALUES
(1, 'El Retrato', 'Haz un dibujo rápido de tu compañero de al lado.', 'easy', 5),
(2, 'Cantante Congelado', 'Graba un audio cantando una estrofa de Frozen.', 'medium', 10),
(3, 'Comentarista Épico', 'Explica tu código como si fuese la final de la Champions.', 'hard', 15),
(4, 'TikToker Callejero', 'Sal a la calle y graba el trend viral del momento.', 'extreme', 20),
(5, 'Fotógrafo Fantasma', 'Consigue una foto de un profesor sin que se dé cuenta.', 'medium', 10),
(6, 'Matemáticas Físicas', 'Haz 15 flexiones mientras recitas la tabla del 7.', 'extreme', 25),
(7, 'Detective de Basura', 'Recoge 5 papeles del suelo de la clase y tíralos.', 'easy', 5),
(8, 'El Actor Dramático', 'Recrea una escena famosa de película en los pasillos.', 'hard', 15),
(9, 'Abrazo Sorpresa', 'Dale un abrazo por la espalda a alguien de otro grupo.', 'medium', 10),
(10, 'Mesa Impoluta', 'Ordena perfectamente la mesa del compañero más desordenado.', 'easy', 5),
(11, 'Escalador Rápido', 'Sube las escaleras del centro a la pata coja grabando un vídeo.', 'extreme', 30),
(12, 'Concéntrico', 'Aguanta la mirada 30 segundos con alguien sin reírte.', 'medium', 10);

-- --------------------------------------------------------
-- 5. TABLA RETO_ASIGNADO (El Historial de Batalla)
-- --------------------------------------------------------
CREATE TABLE `reto_asignado` (
  `id_retoasignado` int(11) UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_user` int(11) UNSIGNED NOT NULL,
  `id_reto` int(11) UNSIGNED NOT NULL,
  `fecha_asignada` date NOT NULL,
  `estado` enum('pendiente','completado','fallado') NOT NULL DEFAULT 'pendiente',
  `puntos_ganados` int(11) NOT NULL DEFAULT 0,
  `fecha_completado` datetime DEFAULT NULL,
  PRIMARY KEY (`id_retoasignado`),
  CONSTRAINT `fk_reto_asignado_user` FOREIGN KEY (`id_user`) REFERENCES `usuario` (`id_user`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_reto_asignado_reto` FOREIGN KEY (`id_reto`) REFERENCES `reto` (`id_reto`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Simulamos que mucha gente ha completado retos, creando un ranking muy loco
INSERT INTO `reto_asignado` (`id_user`, `id_reto`, `fecha_asignada`, `estado`, `puntos_ganados`) VALUES
(1, 1, CURDATE(), 'completado', 5), (1, 2, CURDATE(), 'completado', 10), (1, 7, CURDATE(), 'completado', 5), (1, 10, CURDATE(), 'completado', 5),
(2, 4, CURDATE(), 'completado', 20), (2, 8, CURDATE(), 'completado', 15),
(3, 6, CURDATE(), 'completado', 25), (3, 11, CURDATE(), 'completado', 30), (3, 3, CURDATE(), 'completado', 15),
(4, 5, CURDATE(), 'completado', 10), (4, 9, CURDATE(), 'completado', 10),
(5, 3, CURDATE(), 'completado', 15),
(6, 11, CURDATE(), 'completado', 30), (6, 4, CURDATE(), 'completado', 20),
(7, 6, CURDATE(), 'completado', 25), (7, 6, CURDATE(), 'completado', 25), -- El tanque hizo dos físicos
(10, 8, CURDATE(), 'completado', 15), (10, 12, CURDATE(), 'completado', 10),
(11, 4, CURDATE(), 'completado', 20), (11, 11, CURDATE(), 'completado', 30),
(12, 1, CURDATE(), 'completado', 5), (12, 2, CURDATE(), 'completado', 10), (12, 3, CURDATE(), 'completado', 15), (12, 12, CURDATE(), 'completado', 10),
(13, 3, CURDATE(), 'completado', 15),
(15, 5, CURDATE(), 'completado', 10); -- El profe

-- --------------------------------------------------------
-- 6. TABLA PRUEBA
-- --------------------------------------------------------
CREATE TABLE `prueba` (
  `id_prueba` int(11) UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_retoasignado` int(11) UNSIGNED NOT NULL,
  `url_prueba` varchar(255) NOT NULL,
  `tipo_prueba` enum('imagen','video','audio') NOT NULL,
  `fecha_creado_prueba` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id_prueba`),
  CONSTRAINT `fk_prueba_reto` FOREIGN KEY (`id_retoasignado`) REFERENCES `reto_asignado` (`id_retoasignado`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

COMMIT;
