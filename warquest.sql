-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 12-02-2026 a las 21:29:15
-- Versión del servidor: 10.4.32-MariaDB
-- Versión de PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `warquest`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `grupo`
--

CREATE TABLE `grupo` (
  `id_grupo` int(11) UNSIGNED NOT NULL,
  `nombre_grupo` varchar(100) NOT NULL,
  `code_grupo` int(10) NOT NULL,
  `creado_por_user_id` int(11) UNSIGNED NOT NULL,
  `fecha_creado_g` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `grupo`
--

INSERT INTO `grupo` (`id_grupo`, `nombre_grupo`, `code_grupo`, `creado_por_user_id`, `fecha_creado_g`) VALUES
(2, 'tuff', 1, 4, '2026-02-12 20:01:34');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `miembro_grupo`
--

CREATE TABLE `miembro_grupo` (
  `id_miembro` int(11) UNSIGNED NOT NULL,
  `id_grupo` int(10) UNSIGNED NOT NULL,
  `id_user` int(11) UNSIGNED NOT NULL,
  `rol` enum('admin','miembro') NOT NULL DEFAULT 'miembro',
  `fecha_union` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `miembro_grupo`
--

INSERT INTO `miembro_grupo` (`id_miembro`, `id_grupo`, `id_user`, `rol`, `fecha_union`) VALUES
(1, 2, 4, 'admin', '2026-02-12 20:01:59');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `prueba`
--

CREATE TABLE `prueba` (
  `id_prueba` int(11) UNSIGNED NOT NULL,
  `id_retoasignado` int(11) UNSIGNED NOT NULL,
  `url_prueba` varchar(255) NOT NULL,
  `tipo_prueba` enum('imagen','video') NOT NULL,
  `fecha_creado_prueba` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `prueba`
--

INSERT INTO `prueba` (`id_prueba`, `id_retoasignado`, `url_prueba`, `tipo_prueba`, `fecha_creado_prueba`) VALUES
(1, 1, 'sdcdsdcf', 'imagen', '2026-02-12 20:10:35');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `reto`
--

CREATE TABLE `reto` (
  `id_reto` int(11) UNSIGNED NOT NULL,
  `nombre_reto` varchar(100) NOT NULL,
  `descripcion_reto` text NOT NULL,
  `dificultad` enum('easy','medium','hard','extreme') NOT NULL,
  `puntos_reto` int(11) NOT NULL,
  `fecha_creado_reto` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `reto`
--

INSERT INTO `reto` (`id_reto`, `nombre_reto`, `descripcion_reto`, `dificultad`, `puntos_reto`, `fecha_creado_reto`) VALUES
(1, 'reto prueba', 'es una prueba', 'easy', 10, '2026-02-12 20:02:53');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `reto_asignado`
--

CREATE TABLE `reto_asignado` (
  `id_retoasignado` int(11) UNSIGNED NOT NULL,
  `id_user` int(11) UNSIGNED NOT NULL,
  `id_reto` int(11) UNSIGNED NOT NULL,
  `fecha_asignada` date NOT NULL,
  `estado` enum('pendiente','completado','fallado') NOT NULL DEFAULT 'pendiente',
  `puntos_ganados` int(11) NOT NULL DEFAULT 0,
  `fecha_completado` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `reto_asignado`
--

INSERT INTO `reto_asignado` (`id_retoasignado`, `id_user`, `id_reto`, `fecha_asignada`, `estado`, `puntos_ganados`, `fecha_completado`) VALUES
(1, 4, 1, '2026-02-12', 'completado', 10, '2026-02-12 21:05:50');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `usuario`
--

CREATE TABLE `usuario` (
  `id_user` int(11) UNSIGNED NOT NULL,
  `email` varchar(200) NOT NULL,
  `pass_hash` varchar(200) NOT NULL,
  `nombre` varchar(40) NOT NULL,
  `fecha_creado_u` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `usuario`
--

INSERT INTO `usuario` (`id_user`, `email`, `pass_hash`, `nombre`, `fecha_creado_u`) VALUES
(4, 'prueba@prueba.com', '1234', 'testeo', '2026-02-12 20:01:07');

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `grupo`
--
ALTER TABLE `grupo`
  ADD PRIMARY KEY (`id_grupo`),
  ADD UNIQUE KEY `id_grupo` (`id_grupo`,`code_grupo`),
  ADD KEY `creado_por_user_id` (`creado_por_user_id`);

--
-- Indices de la tabla `miembro_grupo`
--
ALTER TABLE `miembro_grupo`
  ADD PRIMARY KEY (`id_miembro`),
  ADD KEY `id_grupo` (`id_grupo`),
  ADD KEY `id_user` (`id_user`);

--
-- Indices de la tabla `prueba`
--
ALTER TABLE `prueba`
  ADD PRIMARY KEY (`id_prueba`),
  ADD KEY `id_retoasignado` (`id_retoasignado`),
  ADD KEY `id_retoasignado_2` (`id_retoasignado`);

--
-- Indices de la tabla `reto`
--
ALTER TABLE `reto`
  ADD PRIMARY KEY (`id_reto`);

--
-- Indices de la tabla `reto_asignado`
--
ALTER TABLE `reto_asignado`
  ADD PRIMARY KEY (`id_retoasignado`),
  ADD KEY `id_user` (`id_user`),
  ADD KEY `id_reto` (`id_reto`);

--
-- Indices de la tabla `usuario`
--
ALTER TABLE `usuario`
  ADD PRIMARY KEY (`id_user`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `grupo`
--
ALTER TABLE `grupo`
  MODIFY `id_grupo` int(11) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT de la tabla `miembro_grupo`
--
ALTER TABLE `miembro_grupo`
  MODIFY `id_miembro` int(11) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de la tabla `prueba`
--
ALTER TABLE `prueba`
  MODIFY `id_prueba` int(11) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de la tabla `reto`
--
ALTER TABLE `reto`
  MODIFY `id_reto` int(11) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de la tabla `reto_asignado`
--
ALTER TABLE `reto_asignado`
  MODIFY `id_retoasignado` int(11) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT de la tabla `usuario`
--
ALTER TABLE `usuario`
  MODIFY `id_user` int(11) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `grupo`
--
ALTER TABLE `grupo`
  ADD CONSTRAINT `grupo_ibfk_1` FOREIGN KEY (`creado_por_user_id`) REFERENCES `usuario` (`id_user`) ON UPDATE CASCADE;

--
-- Filtros para la tabla `miembro_grupo`
--
ALTER TABLE `miembro_grupo`
  ADD CONSTRAINT `miembro_grupo_ibfk_1` FOREIGN KEY (`id_user`) REFERENCES `usuario` (`id_user`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `miembro_grupo_ibfk_2` FOREIGN KEY (`id_grupo`) REFERENCES `grupo` (`id_grupo`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Filtros para la tabla `reto_asignado`
--
ALTER TABLE `reto_asignado`
  ADD CONSTRAINT `reto_asignado_ibfk_1` FOREIGN KEY (`id_user`) REFERENCES `usuario` (`id_user`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `reto_asignado_ibfk_2` FOREIGN KEY (`id_reto`) REFERENCES `reto` (`id_reto`) ON UPDATE CASCADE,
  ADD CONSTRAINT `reto_asignado_ibfk_3` FOREIGN KEY (`id_retoasignado`) REFERENCES `prueba` (`id_retoasignado`) ON DELETE CASCADE ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
