package main

import "time"

const (
	StatusTodo       = "todo"
	StatusInProgress = "in-progress"
	StatusDone       = "done"
)

type Task struct {
	ID          int    `json:"id"`
	Description string `json:"description"`
	Status      string `json:"status"`
	CreatedAt   string `json:"createdAt"`
	UpdatedAt   string `json:"updatedAt"`
}

func NewTask(id int, description string) Task {
	now := time.Now().Format(time.RFC3339)
	return Task{
		ID:          id,
		Description: description,
		Status:      StatusTodo,
		CreatedAt:   now,
		UpdatedAt:   now,
	}
}

func (t *Task) UpdateDescription(description string) {
	t.Description = description
	t.UpdatedAt = time.Now().Format(time.RFC3339)
}

func (t *Task) SetStatus(status string) {
	t.Status = status
	t.UpdatedAt = time.Now().Format(time.RFC3339)
}

func (t *Task) MarkInProgress() {
	t.SetStatus(StatusInProgress)
}

func (t *Task) MarkDone() {
	t.SetStatus(StatusDone)
}
