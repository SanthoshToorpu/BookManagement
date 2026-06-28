package models

import(
	"gorm.io/gorm"
	"github.com/santhoshtoorpu/book_management/pkg/config"
)

var db *gorm.DB

type Book struct {
	gorm.Model
	BookName  string  `json:"name"`
	Author    string  `json:"author"`
	Publisher string  `json:"publisher"`
	Price     float32 `json:"price"`
}

func init() {
	config.Connect()
	db = config.GetDB()
	db.AutoMigrate(&Book{})
}

func (b *Book) CreateBook() *Book {
	db.Create(b)
	return b
}

func GetAllBooks() []Book {
	var books []Book
	db.Find(&books)
	return books
}

func GetBookById(Id int64) (*Book, *gorm.DB) {
	var book Book
	db := db.Where("ID=?", Id).Find(&book)
	return &book, db
}

func DeleteBook(Id int64) Book {
	var book Book
	db.Where("ID=?", Id).Delete(&book)
	return book
}