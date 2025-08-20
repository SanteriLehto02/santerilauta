package general

import (
	"crypto/sha256"
	"encoding/base32"
	"fmt"
	"log"
	"os"

	"github.com/joho/godotenv"
)

func MakeOpHash(ip string, threadId string) string {

	err := godotenv.Load()
	if err != nil {
		log.Fatal("Error loading .env file")
	}

	salt := os.Getenv("SALT")

	println("salt", salt)

	data := fmt.Sprintf("%s_%s_%s", ip, threadId, salt)
	hash := sha256.Sum256([]byte(data))

	// Shorten the hash to 6 bytes for a short ID
	shortHash := hash[:6]

	// Base32 encode for a readable ID
	id := base32.StdEncoding.EncodeToString(shortHash)

	// Optional: trim padding and make lowercase
	return id[:10] // You can choose length

	/*
		h := sha256.New()

		h.Write([]byte(ip))

		opHash := h.Sum(nil)

		fmt.Printf("%x\n", opHash)
		op := string(opHash)
		return op
	*/

	return ""
}
