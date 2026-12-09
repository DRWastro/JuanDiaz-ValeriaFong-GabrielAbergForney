package main

import (
	"errors"
	"fmt"
	"io"
	"strings"
	"text/tabwriter"
)

// MarkTask cambia el estado de la tarea con el ID indicado (por ejemplo,
// a in-progress o done), actualiza su marca de tiempo y guarda el cambio
// en el archivo JSON. Devuelve un error claro si el estado no es válido
// o si no existe una tarea con ese ID.
func (s *TaskService) MarkTask(id int, status string) (Task, error) {
	if s == nil || s.storage == nil {
		return Task{}, errors.New("el servicio de tareas no está inicializado")
	}

	if err := ValidateStatus(status); err != nil {
		return Task{}, err
	}

	tasks, err := s.storage.Load()
	if err != nil {
		return Task{}, err
	}

	idx, err := FindTaskIndexByID(tasks, id)
	if err != nil {
		return Task{}, err
	}

	tasks[idx].SetStatus(status)

	if saveErr := s.storage.Save(tasks); saveErr != nil {
		return Task{}, saveErr
	}

	return tasks[idx], nil
}

// MarkInProgress marca la tarea indicada como en curso.
func (s *TaskService) MarkInProgress(id int) (Task, error) {
	return s.MarkTask(id, StatusInProgress)
}

// MarkDone marca la tarea indicada como realizada.
func (s *TaskService) MarkDone(id int) (Task, error) {
	return s.MarkTask(id, StatusDone)
}

// ListTasks carga las tareas desde el JSON y devuelve solo las que
// coinciden con el filtro de estado elegido. Un filtro vacío (o "all")
// devuelve todas las tareas.
func (s *TaskService) ListTasks(filterStatus string) ([]Task, error) {
	if s == nil || s.storage == nil {
		return nil, errors.New("el servicio de tareas no está inicializado")
	}

	tasks, err := s.storage.Load()
	if err != nil {
		return nil, err
	}

	return FilterTasks(tasks, filterStatus)
}

// FilterTasks filtra una lista de tareas por estado: todo, in-progress
// o done. Un filtro vacío (o "all") devuelve la lista completa.
func FilterTasks(tasks []Task, filterStatus string) ([]Task, error) {
	normalizedFilter := strings.TrimSpace(filterStatus)
	filterAll := normalizedFilter == "" || normalizedFilter == "all"

	if !filterAll {
		if err := ValidateStatus(normalizedFilter); err != nil {
			return nil, err
		}
	}

	filtered := make([]Task, 0, len(tasks))
	for _, task := range tasks {
		if filterAll || task.Status == normalizedFilter {
			filtered = append(filtered, task)
		}
	}

	return filtered, nil
}

// PrintTasks imprime las tareas en formato tabular. Si la lista está
// vacía, muestra un mensaje según el filtro aplicado.
func PrintTasks(w io.Writer, tasks []Task, filter string) {
	normalizedFilter := strings.TrimSpace(filter)
	if len(tasks) == 0 {
		if normalizedFilter == "" || normalizedFilter == "all" {
			fmt.Fprintln(w, "No hay tareas registradas.")
		} else {
			fmt.Fprintf(w, "No hay tareas con estado '%s'.\n", normalizedFilter)
		}
		return
	}

	writer := tabwriter.NewWriter(w, 0, 0, 2, ' ', 0)
	fmt.Fprintln(writer, "ID\tESTADO\tDESCRIPCIÓN\tCREADA\tACTUALIZADA")
	for _, task := range tasks {
		fmt.Fprintf(writer, "%d\t%s\t%s\t%s\t%s\n",
			task.ID, task.Status, task.Description, task.CreatedAt, task.UpdatedAt)
	}
	writer.Flush()
}
