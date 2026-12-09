package main

import (
	"errors"
	"fmt"
	"strings"
)

type TaskService struct {
	storage *TaskStorage
}

func NewTaskService(storage *TaskStorage) *TaskService {
	if storage == nil {
		storage = NewTaskStorage(defaultTasksFileName)
	}

	return &TaskService{
		storage: storage,
	}
}

func nextTaskID(tasks []Task) int {
	maxID := 0
	for _, task := range tasks {
		if task.ID > maxID {
			maxID = task.ID
		}
	}
	return maxID + 1
}

func (s *TaskService) AddTask(description string) (Task, error) {
	if s == nil || s.storage == nil {
		return Task{}, errors.New("el servicio de tareas no está inicializado")
	}

	cleanDesc, err := ValidateDescription(description)
	if err != nil {
		return Task{}, err
	}

	tasks, err := s.storage.Load()
	if err != nil {
		return Task{}, err
	}

	newTask := NewTask(nextTaskID(tasks), cleanDesc)
	tasks = append(tasks, newTask)

	if saveErr := s.storage.Save(tasks); saveErr != nil {
		return Task{}, saveErr
	}

	return newTask, nil
}

func (s *TaskService) UpdateTask(id int, description string) (Task, error) {
	if s == nil || s.storage == nil {
		return Task{}, errors.New("el servicio de tareas no está inicializado")
	}

	cleanDesc, err := ValidateDescription(description)
	if err != nil {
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

	tasks[idx].UpdateDescription(cleanDesc)

	if saveErr := s.storage.Save(tasks); saveErr != nil {
		return Task{}, saveErr
	}

	return tasks[idx], nil
}

func (s *TaskService) DeleteTask(id int) error {
	if s == nil || s.storage == nil {
		return errors.New("el servicio de tareas no está inicializado")
	}

	tasks, err := s.storage.Load()
	if err != nil {
		return err
	}

	idx, err := FindTaskIndexByID(tasks, id)
	if err != nil {
		return err
	}

	updatedTasks := append(tasks[:idx], tasks[idx+1:]...)
	if saveErr := s.storage.Save(updatedTasks); saveErr != nil {
		return fmt.Errorf("no se pudo guardar tras eliminar la tarea: %w", saveErr)
	}

	return nil
}

func (s *TaskService) updateTaskStatus(id int, targetStatus string) (Task, error) {
	if s == nil || s.storage == nil {
		return Task{}, errors.New("el servicio de tareas no está inicializado")
	}

	if err := ValidateStatus(targetStatus); err != nil {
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

	tasks[idx].SetStatus(targetStatus)

	if saveErr := s.storage.Save(tasks); saveErr != nil {
		return Task{}, saveErr
	}

	return tasks[idx], nil
}

func (s *TaskService) MarkInProgress(id int) (Task, error) {
	return s.updateTaskStatus(id, StatusInProgress)
}

func (s *TaskService) MarkDone(id int) (Task, error) {
	return s.updateTaskStatus(id, StatusDone)
}

func (s *TaskService) ListTasks(filterStatus string) ([]Task, error) {
	if s == nil || s.storage == nil {
		return nil, errors.New("el servicio de tareas no está inicializado")
	}

	normalizedFilter := strings.TrimSpace(filterStatus)
	filterAll := normalizedFilter == "" || normalizedFilter == "all"

	if !filterAll {
		if err := ValidateStatus(normalizedFilter); err != nil {
			return nil, err
		}
	}

	tasks, err := s.storage.Load()
	if err != nil {
		return nil, err
	}

	filtered := make([]Task, 0, len(tasks))
	for _, task := range tasks {
		if filterAll || task.Status == normalizedFilter {
			filtered = append(filtered, task)
		}
	}

	return filtered, nil
}
