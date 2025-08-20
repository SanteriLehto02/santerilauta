// models.go
package db

import (
	"database/sql"

	"gorm.io/datatypes"
)

func testModels() string {
	return "models work :)"
}

type Board struct {
	ID   int    `gorm:"primaryKey;autoIncrement"`
	Name string `gorm:"unique;not null"`
}

type Thread struct {
	ID       int          `gorm:"primaryKey;autoIncrement"`
	BoardID  int          `gorm:"index;not null"` // foreign key reference
	Title    string       `gorm:"not null"`
	Text     string       `gorm:"not null"` //new
	Op       string       `gorm:"not null"` // Original poster IP
	Posted   sql.NullTime `gorm:"default:CURRENT_TIMESTAMP"`
	HasImage bool
}

type Post struct {
	Id       int          `gorm:"primaryKey;autoIncrement"`
	ThreadID int          `gorm:"index;not null"` // foreign key reference
	Posted   sql.NullTime `gorm:"default:CURRENT_TIMESTAMP"`
	SenderId string       `gorm:"not null"` //ip hashattuna joku keu pitäs keksii ja varmaan laittaa env
	Text     string
	HasImage bool
	Replies  datatypes.JSON `gorm:"type:json"`
}

type ImagePost struct {
	ID       int          `gorm:"primaryKey;autoIncrement"`
	PostID   int          `gorm:"index;"`
	ThreadId int          `gorm:"index;"`
	FilePath string       `gorm:"not null"`
	MimeType string       `gorm:"not null"`
	FileSize int64        `gorm:"not null"`
	Posted   sql.NullTime `gorm:"default:CURRENT_TIMESTAMP"`
}
