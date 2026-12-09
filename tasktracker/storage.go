package main

import (
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"strings"
)

const defaultTasksFileName = "tasks.json"

type TaskStorage struct {
	FilePath string
}

func NewTaskStorage(filePath string) *TaskStorage {
	cleaned := strings.TrimSpace(filePath)
	if cleaned == "" {
		cleaned = defaultTasksFileName
	}

	return &TaskStorage{
		FilePath: cleaned,
	}
}

func (s *TaskStorage) ensureFileExists() error {
	if s == nil || strings.TrimSpace(s.FilePath) == "" {
		return errors.New("la ruta del archivo de tareas no está configurada")
	}

	dir := filepath.Dir(s.FilePath)
	if dir != "" && dir != "." {
		if err := os.MkdirAll(dir, 0o755); err != nil {
			return fmt.Errorf("no se pudo crear el directorio '%s': %w", dir, err)
		}
	}

	_, err := os.Stat(s.FilePath)
	if err == nil {
		return nil
	}

	if !errors.Is(err, os.ErrNotExist) {
		return fmt.Errorf("no se pudo inspeccionar el archivo '%s': %w", s.FilePath, err)
	}

	emptyList := []Task{}
	data, marshalErr := json.MarshalIndent(emptyList, "", "  ")
	if marshalErr != nil {
		return fmt.Errorf("no se pudo inicializar el contenido JSON inicial: %w", marshalErr)
	}
	data = append(data, '\n')

	if writeErr := os.WriteFile(s.FilePath, data, 0o644); writeErr != nil {
		return fmt.Errorf("no se pudo crear el archivo '%s': %w", s.FilePath, writeErr)
	}

	return nil
}

func (s *TaskStorage) Load() ([]Task, error) {
	if err := s.ensureFileExists(); err != nil {
		return nil, err
	}

	content, err := os.ReadFile(s.FilePath)
	if err != nil {
		return nil, fmt.Errorf("no se pudo leer el archivo '%s': %w", s.FilePath, err)
	}

	trimmed := bytes.TrimSpace(content)
	if len(trimmed) == 0 {
		emptyTasks := []Task{}
		if saveErr := s.Save(emptyTasks); saveErr != nil {
			return nil, saveErr
		}
		return emptyTasks, nil
	}

	var tasks []Task
	if unmarshalErr := json.Unmarshal(trimmed, &tasks); unmarshalErr != nil {
		return nil, fmt.Errorf("el archivo '%s' contiene JSON inválido o corrupto: %w", s.FilePath, unmarshalErr)
	}

	if tasks == nil {
		tasks = []Task{}
	}

	return tasks, nil
}

func (s *TaskStorage) Save(tasks []Task) error {
	if s == nil || strings.TrimSpace(s.FilePath) == "" {
		return errors.New("la ruta del archivo de tareas no está configurada")
	}

	if tasks == nil {
		tasks = []Task{}
	}

	formattedJSON, err := json.MarshalIndent(tasks, "", "  ")
	if err != nil {
		return fmt.Errorf("no se pudo serializar las tareas a JSON: %w", err)
	}
	formattedJSON = append(formattedJSON, '\n')

	if writeErr := os.WriteFile(s.FilePath, formattedJSON, 0o644); writeErr != nil {
		return fmt.Errorf("no se pudo guardar el archivo '%s': %w", s.FilePath, writeErr)
	}

	return nil
}
