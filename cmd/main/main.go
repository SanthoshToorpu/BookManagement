package main

import (
	"log"
	"net/http"

	"github.com/gorilla/mux"
	"github.com/santhoshtoorpu/book_management/pkg/routes"
)

func main() {
	r := mux.NewRouter()
	
	// Register API routes first
	routes.RegisterRoutes(r)
	
	// Serve static UI assets for any other routes
	fileServer := http.FileServer(http.Dir("./static"))
	r.PathPrefix("/").Handler(fileServer)
	
	log.Println("Starting server on port 9010...")
	log.Fatal(http.ListenAndServe("localhost:9010", r))
}
