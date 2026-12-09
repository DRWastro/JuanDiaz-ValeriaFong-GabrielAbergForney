package main

import (
	"os"
	"path/filepath"
	"testing"
)

func TestValidators(t *testing.T) {
	if _, err := ParseAndValidateID(""); err == nil {
		t.Fatalf("se esperaba error con ID vacío")
	}
	if _, err := ParseAndValidateID("abc"); err == nil {
		t.Fatalf("se esperaba error con ID no numérico")
	}
	if _, err := ParseAndValidateID("0"); err == nil {
		t.Fatalf("se esperaba error con ID cero")
	}
	if _, err := ParseAndValidateID("-5"); err == nil {
		t.Fatalf("se esperaba error con ID negativo")
	}

	id, err := ParseAndValidateID(" 12 ")
	if err != nil || id != 12 {
		t.Fatalf("se esperaba ID 12 sin error, obtenido id=%d err=%v", id, err)
	}

	if _, err := ValidateDescription("   "); err == nil {
		t.Fatalf("se esperaba error con descripción vacía")
	}
	desc, err := ValidateDescription("  Completar reporte  ")
	if err != nil || desc != "Completar reporte" {
		t.Fatalf("se esperaba descripción 'Completar reporte', obtenido '%s' err=%v", desc, err)
	}

	if err := ValidateStatus(StatusTodo); err != nil {
		t.Fatalf("se esperaba estado válido '%s', err=%v", StatusTodo, err)
	}
	if err := ValidateStatus(StatusInProgress); err != nil {
		t.Fatalf("se esperaba estado válido '%s', err=%v", StatusInProgress, err)
	}
	if err := ValidateStatus(StatusDone); err != nil {
		t.Fatalf("se esperaba estado válido '%s', err=%v", StatusDone, err)
	}
	if err := ValidateStatus("invalid"); err == nil {
		t.Fatalf("se esperaba error con estado inválido")
	}

	tasks := []Task{
		NewTask(1, "Primera"),
		NewTask(3, "Tercera"),
	}
	idx, err := FindTaskIndexByID(tasks, 3)
	if err != nil || idx != 1 {
		t.Fatalf("se esperaba índice 1 para ID 3, obtenido idx=%d err=%v", idx, err)
	}
	if _, err := FindTaskIndexByID(tasks, 99); err == nil {
		t.Fatalf("se esperaba error al buscar ID inexistente")
	}
}

func TestTaskStorage(t *testing.T) {
	jsonPath := filepath.Join(t.TempDir(), "tasks.json")
	store := NewTaskStorage(jsonPath)

	loaded, err := store.Load()
	if err != nil {
		t.Fatalf("error al cargar archivo inexistente: %v", err)
	}
	if len(loaded) != 0 {
		t.Fatalf("se esperaba lista vacía inicialmente, obtenido %d", len(loaded))
	}

	if err := os.WriteFile(jsonPath, []byte("   \n\t  "), 0o644); err != nil {
		t.Fatalf("error escribiendo archivo en blanco: %v", err)
	}
	loadedBlank, err := store.Load()
	if err != nil || len(loadedBlank) != 0 {
		t.Fatalf("se esperaba normalizar archivo vacío a lista vacía, len=%d err=%v", len(loadedBlank), err)
	}

	sample := []Task{NewTask(1, "Tarea persistida")}
	if err := store.Save(sample); err != nil {
		t.Fatalf("error guardando tareas: %v", err)
	}
	loadedSaved, err := store.Load()
	if err != nil || len(loadedSaved) != 1 || loadedSaved[0].Description != "Tarea persistida" {
		t.Fatalf("error leyendo tarea guardada: len=%d err=%v", len(loadedSaved), err)
	}

	if err := os.WriteFile(jsonPath, []byte("{corrupt-json"), 0o644); err != nil {
		t.Fatalf("error escribiendo JSON corrupto: %v", err)
	}
	if _, err := store.Load(); err == nil {
		t.Fatalf("se esperaba error al cargar JSON corrupto")
	}
}

func TestTaskServiceCRUDAndFilters(t *testing.T) {
	jsonPath := filepath.Join(t.TempDir(), "tasks.json")
	svc := NewTaskService(NewTaskStorage(jsonPath))

	t1, err := svc.AddTask("Escribir pruebas")
	if err != nil || t1.ID != 1 || t1.Status != StatusTodo {
		t.Fatalf("fallo en AddTask #1: task=%+v err=%v", t1, err)
	}
	t2, err := svc.AddTask("Documentar CLI")
	if err != nil || t2.ID != 2 || t2.Status != StatusTodo {
		t.Fatalf("fallo en AddTask #2: task=%+v err=%v", t2, err)
	}

	updated, err := svc.UpdateTask(1, "Escribir pruebas unitarias")
	if err != nil || updated.Description != "Escribir pruebas unitarias" {
		t.Fatalf("fallo en UpdateTask: task=%+v err=%v", updated, err)
	}

	inProg, err := svc.MarkInProgress(1)
	if err != nil || inProg.Status != StatusInProgress {
		t.Fatalf("fallo en MarkInProgress: task=%+v err=%v", inProg, err)
	}
	doneTask, err := svc.MarkDone(2)
	if err != nil || doneTask.Status != StatusDone {
		t.Fatalf("fallo en MarkDone: task=%+v err=%v", doneTask, err)
	}

	all, err := svc.ListTasks("all")
	if err != nil || len(all) != 2 {
		t.Fatalf("fallo en ListTasks('all'): len=%d err=%v", len(all), err)
	}
	inProgList, err := svc.ListTasks(StatusInProgress)
	if err != nil || len(inProgList) != 1 || inProgList[0].ID != 1 {
		t.Fatalf("fallo en ListTasks('in-progress'): len=%d err=%v", len(inProgList), err)
	}
	doneList, err := svc.ListTasks(StatusDone)
	if err != nil || len(doneList) != 1 || doneList[0].ID != 2 {
		t.Fatalf("fallo en ListTasks('done'): len=%d err=%v", len(doneList), err)
	}

	if err := svc.DeleteTask(2); err != nil {
		t.Fatalf("fallo en DeleteTask(2): %v", err)
	}
	afterDelete, err := svc.ListTasks("")
	if err != nil || len(afterDelete) != 1 || afterDelete[0].ID != 1 {
		t.Fatalf("fallo tras DeleteTask(2): len=%d err=%v", len(afterDelete), err)
	}
}

func TestRunCLIFlowAndErrors(t *testing.T) {
	jsonPath := filepath.Join(t.TempDir(), "tasks.json")
	svc := NewTaskService(NewTaskStorage(jsonPath))

	if err := runCLI([]string{}, svc); err == nil {
		t.Fatalf("se esperaba error sin argumentos")
	}
	if err := runCLI([]string{"add", "Tarea desde CLI"}, svc); err != nil {
		t.Fatalf("fallo en comando add: %v", err)
	}
	if err := runCLI([]string{"update", "1", "Tarea actualizada CLI"}, svc); err != nil {
		t.Fatalf("fallo en comando update: %v", err)
	}
	if err := runCLI([]string{"mark-in-progress", "1"}, svc); err != nil {
		t.Fatalf("fallo en comando mark-in-progress: %v", err)
	}
	if err := runCLI([]string{"mark-done", "1"}, svc); err != nil {
		t.Fatalf("fallo en comando mark-done: %v", err)
	}
	if err := runCLI([]string{"list", "done"}, svc); err != nil {
		t.Fatalf("fallo en comando list done: %v", err)
	}
	if err := runCLI([]string{"delete", "1"}, svc); err != nil {
		t.Fatalf("fallo en comando delete: %v", err)
	}
	if err := runCLI([]string{"comando-inexistente"}, svc); err == nil {
		t.Fatalf("se esperaba error ante comando desconocido")
	}
}
