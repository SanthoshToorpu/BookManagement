package controllers

import (
	"encoding/json"
	"net/http"
	"strconv"

	"github.com/gorilla/mux"
	"github.com/santhoshtoorpu/book_management/pkg/models"
	"github.com/santhoshtoorpu/book_management/pkg/utils"
)

// Helper to write JSON responses
func sendJSONResponse(w http.ResponseWriter, statusCode int, data interface{}) {
	res, _ := json.Marshal(data)
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(statusCode)
	_, _ = w.Write(res)
}

func CreateBook(w http.ResponseWriter, r *http.Request) {
	book := &models.Book{}
	utils.ParseBody(r, book)
	b := book.CreateBook()
	sendJSONResponse(w, http.StatusCreated, b)
}

func GetBookById(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	bookId := vars["id"]
	ID, err := strconv.ParseInt(bookId, 0, 0)
	if err != nil {
		sendJSONResponse(w, http.StatusBadRequest, map[string]string{"error": "Invalid book ID"})
		return
	}
	bookDetails, _ := models.GetBookById(ID)
	sendJSONResponse(w, http.StatusOK, bookDetails)
}

func GetAllBooks(w http.ResponseWriter, r *http.Request) {
	newBooks := models.GetAllBooks()
	sendJSONResponse(w, http.StatusOK, newBooks)
}

func UpdateBook(w http.ResponseWriter, r *http.Request) {
	var updateBook = &models.Book{}
	utils.ParseBody(r, updateBook)

	vars := mux.Vars(r)
	bookId := vars["id"]
	ID, err := strconv.ParseInt(bookId, 0, 0)
	if err != nil {
		sendJSONResponse(w, http.StatusBadRequest, map[string]string{"error": "Invalid book ID"})
		return
	}

	bookDetails, db := models.GetBookById(ID)
	
	// Update fields if provided in request
	if updateBook.BookName != "" {
		bookDetails.BookName = updateBook.BookName
	}
	if updateBook.Author != "" {
		bookDetails.Author = updateBook.Author
	}
	if updateBook.Publisher != "" {
		bookDetails.Publisher = updateBook.Publisher
	}
	if updateBook.Price != 0 {
		bookDetails.Price = updateBook.Price
	}

	db.Save(&bookDetails)
	sendJSONResponse(w, http.StatusOK, bookDetails)
}

func DeleteBook(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	bookId := vars["id"]
	ID, err := strconv.ParseInt(bookId, 0, 0)
	if err != nil {
		sendJSONResponse(w, http.StatusBadRequest, map[string]string{"error": "Invalid book ID"})
		return
	}
	book := models.DeleteBook(ID)
	sendJSONResponse(w, http.StatusOK, book)
}