package main

import (
	"fmt"
	"os"
)

// main es el punto de entrada de la CLI: lee los argumentos posicionales
// de la terminal y delega la validación y ejecución a runCLI.
func main() {
	storage := NewTaskStorage(defaultTasksFileName)
	service := NewTaskService(storage)

	ExecuteCLI(os.Args[1:], service)
}

// ExecuteCLI ejecuta el comando solicitado y termina con código 1 si
// ocurre un error, mostrando un mensaje claro por la salida de error.
func ExecuteCLI(rawArgs []string, service *TaskService) {
	if err := runCLI(rawArgs, service); err != nil {
		fmt.Fprintf(os.Stderr, "Error: %v\n", err)
		os.Exit(1)
	}
}

// runCLI valida el comando y sus parámetros (cantidad de argumentos,
// IDs numéricos y textos no vacíos) antes de llamar a la función
// correspondiente del servicio.
func runCLI(args []string, service *TaskService) error {
	if len(args) == 0 {
		printUsage()
		return fmt.Errorf("no se especificó ningún comando")
	}

	command := args[0]
	cmdArgs := args[1:]

	switch command {
	case "add":
		if len(cmdArgs) != 1 {
			return fmt.Errorf("uso incorrecto de 'add': se esperaba 1 argumento (<descripcion>)")
		}
		task, err := service.AddTask(cmdArgs[0])
		if err != nil {
			return err
		}
		fmt.Printf("Tarea agregada exitosamente (ID: %d)\n", task.ID)
		return nil

	case "update":
		if len(cmdArgs) != 2 {
			return fmt.Errorf("uso incorrecto de 'update': se esperaban 2 argumentos (<id> <nueva_descripcion>)")
		}
		id, err := ParseAndValidateID(cmdArgs[0])
		if err != nil {
			return err
		}
		task, err := service.UpdateTask(id, cmdArgs[1])
		if err != nil {
			return err
		}
		fmt.Printf("Tarea %d actualizada exitosamente\n", task.ID)
		return nil

	case "delete":
		if len(cmdArgs) != 1 {
			return fmt.Errorf("uso incorrecto de 'delete': se esperaba 1 argumento (<id>)")
		}
		id, err := ParseAndValidateID(cmdArgs[0])
		if err != nil {
			return err
		}
		if err := service.DeleteTask(id); err != nil {
			return err
		}
		fmt.Printf("Tarea %d eliminada exitosamente\n", id)
		return nil

	case "mark-in-progress":
		if len(cmdArgs) != 1 {
			return fmt.Errorf("uso incorrecto de 'mark-in-progress': se esperaba 1 argumento (<id>)")
		}
		id, err := ParseAndValidateID(cmdArgs[0])
		if err != nil {
			return err
		}
		task, err := service.MarkTask(id, StatusInProgress)
		if err != nil {
			return err
		}
		fmt.Printf("Tarea %d marcada como '%s'\n", task.ID, task.Status)
		return nil

	case "mark-done":
		if len(cmdArgs) != 1 {
			return fmt.Errorf("uso incorrecto de 'mark-done': se esperaba 1 argumento (<id>)")
		}
		id, err := ParseAndValidateID(cmdArgs[0])
		if err != nil {
			return err
		}
		task, err := service.MarkTask(id, StatusDone)
		if err != nil {
			return err
		}
		fmt.Printf("Tarea %d marcada como '%s'\n", task.ID, task.Status)
		return nil

	case "list":
		if len(cmdArgs) > 1 {
			return fmt.Errorf("uso incorrecto de 'list': se esperaba 0 o 1 argumento opcional ([todo|in-progress|done])")
		}
		filter := ""
		if len(cmdArgs) == 1 {
			filter = cmdArgs[0]
		}
		tasks, err := service.ListTasks(filter)
		if err != nil {
			return err
		}
		PrintTasks(os.Stdout, tasks, filter)
		return nil

	default:
		printUsage()
		return fmt.Errorf("comando desconocido '%s'", command)
	}
}

func printUsage() {
	fmt.Println("Uso: task-cli <comando> [argumentos]")
	fmt.Println("Comandos disponibles:")
	fmt.Println("  add \"<descripcion>\"              Agrega una nueva tarea")
	fmt.Println("  update <id> \"<descripcion>\"      Actualiza la descripción de una tarea")
	fmt.Println("  delete <id>                      Elimina una tarea por ID")
	fmt.Println("  mark-in-progress <id>            Marca una tarea como 'in-progress'")
	fmt.Println("  mark-done <id>                   Marca una tarea como 'done'")
	fmt.Println("  list [todo|in-progress|done]     Lista todas las tareas o filtra por estado")
}
