package routes

import (
	"github.com/gorilla/mux"
	"github.com/santhoshtoorpu/book_management/pkg/controllers"
)

func RegisterRoutes(r *mux.Router){
	//Create Book Route
	r.HandleFunc("/books", controllers.CreateBook).Methods("POST")

	r.HandleFunc("/books/{id}", controllers.GetBookById).Methods("GET")

	r.HandleFunc("/books", controllers.GetAllBooks).Methods("GET")

	r.HandleFunc("/books/{id}", controllers.UpdateBook).Methods("PUT")

	r.HandleFunc("/books/{id}", controllers.DeleteBook).Methods("DELETE")
}