package main

import (
	"bytes"
	"path/filepath"
	"strings"
	"testing"
)

func TestMarkTaskAndListFilters(t *testing.T) {
	jsonPath := filepath.Join(t.TempDir(), "tasks.json")
	svc := NewTaskService(NewTaskStorage(jsonPath))

	for _, description := range []string{"Primera", "Segunda", "Tercera"} {
		if _, err := svc.AddTask(description); err != nil {
			t.Fatalf("fallo al agregar tarea %q: %v", description, err)
		}
	}

	inProgress, err := svc.MarkTask(2, StatusInProgress)
	if err != nil || inProgress.Status != StatusInProgress {
		t.Fatalf("fallo en MarkTask in-progress: task=%+v err=%v", inProgress, err)
	}
	done, err := svc.MarkTask(3, StatusDone)
	if err != nil || done.Status != StatusDone {
		t.Fatalf("fallo en MarkTask done: task=%+v err=%v", done, err)
	}
	if _, err := svc.MarkTask(1, "invalid"); err == nil {
		t.Fatalf("se esperaba error al marcar con un estado inválido")
	}
	if _, err := svc.MarkTask(99, StatusDone); err == nil {
		t.Fatalf("se esperaba error al marcar un ID inexistente")
	}

	cases := []struct {
		filter string
		wantID int
	}{
		{filter: StatusTodo, wantID: 1},
		{filter: StatusInProgress, wantID: 2},
		{filter: StatusDone, wantID: 3},
	}
	for _, tc := range cases {
		filtered, err := svc.ListTasks(tc.filter)
		if err != nil || len(filtered) != 1 || filtered[0].ID != tc.wantID {
			t.Fatalf("fallo en ListTasks(%q): tasks=%+v err=%v", tc.filter, filtered, err)
		}
	}

	for _, filter := range []string{"", "all"} {
		all, err := svc.ListTasks(filter)
		if err != nil || len(all) != 3 {
			t.Fatalf("fallo en ListTasks(%q): len=%d err=%v", filter, len(all), err)
		}
	}
	if _, err := svc.ListTasks("invalid"); err == nil {
		t.Fatalf("se esperaba error con un filtro inválido")
	}
}

func TestPrintTasksTabular(t *testing.T) {
	var output bytes.Buffer
	PrintTasks(&output, []Task{NewTask(1, "Estudiar Go")}, "")

	text := output.String()
	for _, expected := range []string{"ID", "ESTADO", "DESCRIPCIÓN", "Estudiar Go", StatusTodo} {
		if !strings.Contains(text, expected) {
			t.Fatalf("se esperaba %q en la salida tabular:\n%s", expected, text)
		}
	}

	output.Reset()
	PrintTasks(&output, nil, StatusDone)
	if !strings.Contains(output.String(), "No hay tareas con estado 'done'.") {
		t.Fatalf("mensaje inesperado para lista vacía: %q", output.String())
	}
}

func TestRunCLIValidationErrors(t *testing.T) {
	jsonPath := filepath.Join(t.TempDir(), "tasks.json")
	svc := NewTaskService(NewTaskStorage(jsonPath))

	invalidCommands := [][]string{
		{"add", "   "},
		{"add", "una", "extra"},
		{"update", "abc", "Nueva descripción"},
		{"update", "1", ""},
		{"delete", "0"},
		{"delete", "no-es-numero"},
		{"mark-in-progress", "99"},
		{"mark-done", "-1"},
		{"list", "invalid"},
		{"list", "done", "extra"},
		{"comando-desconocido"},
	}
	for _, args := range invalidCommands {
		if err := runCLI(args, svc); err == nil {
			t.Fatalf("se esperaba error para el comando %v", args)
		}
	}
}
