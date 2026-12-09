# Task Tracker (Golang)

Aplicación de línea de comandos (CLI) en Go para administrar tareas:
registra lo que falta por hacer (`todo`), lo que está en curso
(`in-progress`) y lo que ya se completó (`done`).

Toda la información se almacena en un archivo `tasks.json` en el
directorio actual, que se crea automáticamente si no existe. Solo se
usa la biblioteca estándar de Go, sin librerías ni marcos externos.

## Requisitos

- Go 1.21 o superior.

## Compilación

```bash
go build -o task-cli .
```

## Uso

```bash
./task-cli add "Estudiar Go"
./task-cli update 1 "Repasar CLI"
./task-cli mark-in-progress 1
./task-cli mark-done 1
./task-cli list
./task-cli list todo
./task-cli list in-progress
./task-cli list done
./task-cli delete 1
```

Cada tarea guarda `id`, `description`, `status`, `createdAt` y
`updatedAt`. Los IDs se generan automáticamente y las marcas de tiempo
se actualizan al modificar o cambiar el estado de una tarea.

Los errores de uso (ID inexistente o no numérico, descripción vacía,
comando desconocido o archivo JSON corrupto) se muestran con un mensaje
claro y código de salida distinto de cero.

## Pruebas

```bash
go test ./...
```

## Estructura

- `main.go`: punto de entrada, lectura de argumentos posicionales y
  validación de comandos.
- `filters.go`: cambio de estado (`MarkTask`) y listados con filtro en
  formato tabular (`ListTasks` / `PrintTasks`).
- `service.go`: operaciones de agregar, actualizar y eliminar tareas.
- `storage.go`: lectura y escritura de `tasks.json`.
- `models.go`: estructura de datos de cada tarea y constantes de estado.
- `validators.go`: validaciones de ID, descripción y estado.
