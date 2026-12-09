package main

import (
	"errors"
	"fmt"
	"strconv"
	"strings"
)

func ParseAndValidateID(rawID string) (int, error) {
	trimmed := strings.TrimSpace(rawID)
	if trimmed == "" {
		return 0, errors.New("el ID de la tarea no puede estar vacío")
	}

	id, err := strconv.Atoi(trimmed)
	if err != nil {
		return 0, fmt.Errorf("el ID '%s' debe ser un número entero válido", rawID)
	}

	if id <= 0 {
		return 0, fmt.Errorf("el ID %d debe ser un número entero positivo mayor que cero", id)
	}

	return id, nil
}

func ValidateDescription(description string) (string, error) {
	cleaned := strings.TrimSpace(description)
	if cleaned == "" {
		return "", errors.New("la descripción de la tarea no puede estar vacía")
	}

	return cleaned, nil
}

func ValidateStatus(status string) error {
	switch status {
	case StatusTodo, StatusInProgress, StatusDone:
		return nil
	default:
		return fmt.Errorf("estado '%s' no válido; los estados permitidos son: %s, %s, %s",
			status, StatusTodo, StatusInProgress, StatusDone)
	}
}

func FindTaskIndexByID(tasks []Task, id int) (int, error) {
	if id <= 0 {
		return -1, fmt.Errorf("el ID %d no es válido", id)
	}

	for i, task := range tasks {
		if task.ID == id {
			return i, nil
		}
	}

	return -1, fmt.Errorf("no se encontró ninguna tarea con el ID %d", id)
}
