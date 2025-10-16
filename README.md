# Documentación de Validaciones de la API

Este documento detalla todas las reglas de validación y sanitización aplicadas a los datos de entrada para cada módulo de la API, utilizando `express-validator`.

## Principios Generales

-   **Sanitización:** Todos los campos de texto (`string`) son sanitizados con `.trim()` para eliminar espacios en blanco al inicio y al final.
-   **Validación de Unicidad:** Se utilizan validaciones personalizadas (`.custom()`) para consultar la base de datos y asegurar que ciertos campos (como correos, nicks o nombres únicos) no se dupliquen.
-   **Validación en Actualización (`PUT`):** Las reglas de unicidad para las actualizaciones están diseñadas para excluir el propio registro que se está modificando, permitiendo cambios en otros campos sin generar falsos positivos.

---

## 1. Módulo de Usuarios (`UserValidator.js`)

### `POST /api/usuarios` (Creación)

-   **`perfil_id`**:
    -   `exists()`: Debe existir.
    -   `isInt()`: Debe ser un número entero.
    -   `custom()`: El `perfil_id` debe existir en la tabla de perfiles.
-   **`nombre`**:
    -   `exists()`: Debe existir.
    -   `not().isEmpty()`: No puede estar vacío.
    -   `trim()`: Se sanitiza.
-   **`apellidos`**:
    -   `exists()`: Debe existir.
    -   `not().isEmpty()`: No puede estar vacío.
    -   `trim()`: Se sanitiza.
-   **`nick`**:
    -   `exists()`: Debe existir.
    -   `not().isEmpty()`: No puede estar vacío.
    -   `trim()`: Se sanitiza.
    -   `custom()`: Debe ser único en la base de datos.
-   **`correo`**:
    -   `exists()`: Debe existir.
    -   `isEmail()`: Debe tener un formato de email válido.
    -   `trim()`: Se sanitiza.
    -   `normalizeEmail()`: Se estandariza el formato del email.
    -   `custom()`: Debe ser único en la base de datos.
-   **`contraseña`**:
    -   `exists()`: Debe existir.
    -   `isLength({ min: 8 })`: Debe tener al menos 8 caracteres.

### `PUT /api/usuarios/:id` (Actualización)

Todos los campos son opcionales (`optional()`), pero si se proporcionan, se aplican las siguientes reglas:

-   **`perfil_id`**: `isInt()`, `custom()` (debe existir en la tabla de perfiles).
-   **`nombre`**: `not().isEmpty()`, `trim()`.
-   **`apellidos`**: `not().isEmpty()`, `trim()`.
-   **`nick`**: `not().isEmpty()`, `trim()`, `custom()` (debe ser único, excluyendo al usuario actual).
-   **`correo`**: `isEmail()`, `trim()`, `normalizeEmail()`, `custom()` (debe ser único, excluyendo al usuario actual).

---

## 2. Módulo de Noticias (`NewValidator.js`)

### `POST /api/noticias` (Creación)

-   **`titulo`**: `exists()`, `not().isEmpty()`, `trim()`, `custom()` (debe ser único).
-   **`descripcion`**: `exists()`, `not().isEmpty()`, `trim()`.
-   **`contenido`**: `exists()`, `not().isEmpty()`, `trim()`.
-   **`fecha_publicacion`**: `exists()`, `isISO8601()` (formato de fecha estándar).
-   **`imagen`**: `exists()`, `not().isEmpty()`, `isURL()` (debe ser una URL válida).
-   **`categoria_id`**: `exists()`, `isInt()`, `custom()` (debe existir en la tabla de categorías).
-   **`estado_id`**: `exists()`, `isInt()`, `custom()` (debe existir en la tabla de estados).
-   **`usuario_id`**: `exists()`, `isInt()`, `custom()` (debe existir en la tabla de usuarios).

### `PUT /api/noticias/:id` (Actualización)

-   **`titulo`**: `optional()`, `not().isEmpty()`, `trim()`, `custom()` (único, excluyendo la noticia actual).
-   **`descripcion`**: `optional()`, `not().isEmpty()`, `trim()`.
-   **`contenido`**: `optional()`, `not().isEmpty()`, `trim()`.
-   **`categoria_id`**, **`estado_id`**, **`usuario_id`**: `optional()`, `isInt()`, `custom()` (deben existir en sus respectivas tablas).
-   **`fecha_publicacion`**: `optional()`, `isISO8601()`.
-   **`imagen`**: `optional()`, `isURL()`.

---

## 3. Módulo de Estados (`StateValidator.js`)

### `POST /api/estados` (Creación)

-   **`nombre`**: `exists()`, `not().isEmpty()`, `trim()`, `custom()` (debe ser único).
-   **`abreviacion`**: `exists()`, `not().isEmpty()`, `trim()`, `custom()` (debe ser única).

### `PUT /api/estados/:id` (Actualización)

-   **`nombre`**: `optional()`, `not().isEmpty()`, `trim()`, `custom()` (único, excluyendo el estado actual).
-   **`abreviacion`**: `optional()`, `not().isEmpty()`, `trim()`, `custom()` (única, excluyendo el estado actual).

---

## 4. Módulo de Perfiles (`ProfileValidator.js`)

### `POST /api/perfiles` (Creación)

-   **`nombre`**: `exists()`, `not().isEmpty()`, `trim()`, `custom()` (debe ser único).

### `PUT /api/perfiles/:id` (Actualización)

-   **`nombre`**: `optional()`, `not().isEmpty()`, `trim()`, `custom()` (único, excluyendo el perfil actual).

---

## 5. Módulo de Categorías (`CategoryValidator.js`)

### `POST /api/categorias` (Creación)

-   **`nombre`**: `exists()`, `not().isEmpty()`, `trim()`, `custom()` (debe ser único).
-   **`descripcion`**: `exists()`, `not().isEmpty()`, `trim()`.

### `PUT /api/categorias/:id` (Actualización)

-   **`nombre`**: `optional()`, `not().isEmpty()`, `trim()`, `custom()` (único, excluyendo la categoría actual).
-   **`descripcion`**: `optional()`, `not().isEmpty()`, `trim()`.
