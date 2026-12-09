package main

import "os"

func main() {
	storage := NewTaskStorage(defaultTasksFileName)
	service := NewTaskService(storage)
	args := os.Args[1:]

	ExecuteCLI(args, service)
}
