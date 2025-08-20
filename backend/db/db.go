package db

import (
	"fmt"

	"github.com/glebarez/sqlite"
	"gorm.io/gorm"
)

var DB *gorm.DB

func TestDb() string {
	models := testModels()
	fmt.Print(models)
	return "test db"
}

func ConnectToDb() error {
	var err error
	println("connet to db called")
	DB, err = gorm.Open(sqlite.Open("db/board.db"), &gorm.Config{})

	if err != nil {
		return fmt.Errorf("failed to connect to DB: %w", err)
	}

	err = DB.AutoMigrate(&Board{}, &Thread{}, &Post{}, &ImagePost{})
	if err != nil {
		return fmt.Errorf("failed to auto migrate: %w", err)
	}

	return nil
}
