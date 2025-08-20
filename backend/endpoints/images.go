package endpoints

import (
	"fmt"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"santerilauta-backend/db"
	"strconv"
	"strings"

	"github.com/google/uuid"
)

func ImagesGetHandler(w http.ResponseWriter, r *http.Request) {
	println("in image handler")
	prefixthread := "/images/get/thread/"
	prefixpost := "/images/get/post/"
	baseDir := `C:\santerilauta\backend\db\images`

	if !strings.HasPrefix(r.URL.Path, prefixthread) && !strings.HasPrefix(r.URL.Path, prefixpost) {
		http.NotFound(w, r)

		return
	}

	if strings.HasPrefix(r.URL.Path, prefixthread) {
		handleThreadImage(w, r, baseDir, prefixthread)
	} else if strings.HasPrefix(r.URL.Path, prefixpost) {
		handlePostImage(w, r, baseDir, prefixpost)
	}

}

func handlePostImage(w http.ResponseWriter, r *http.Request, baseDir string, prefix string) {
	println("in image post")

	id := r.URL.Path[len(prefix):]
	i, err := strconv.Atoi(id)
	if err != nil {

	}

	imageBypostId, exist := db.GetImageByPostId(i)
	if !exist || i == 0 {
		http.NotFound(w, r)
		return
	}

	println("path gg:", imageBypostId.FilePath)
	println("THIS LINE SHOULD PRINT")
	fmt.Printf("DEBUG: %q\n", imageBypostId.FilePath)
	fmt.Printf("BYTES: %v\n", []byte(imageBypostId.FilePath))

	if strings.TrimSpace(imageBypostId.FilePath) == "" {
		println("vittu sitä ei ooo")
	}

	imageUrl := imageBypostId.FilePath
	fullPath := filepath.Join(baseDir, imageUrl)
	http.ServeFile(w, r, fullPath)

	// add 404 iamge therehttp.ServeFile(w, r, fullPath)
	println("image id", i)
}

func handleThreadImage(w http.ResponseWriter, r *http.Request, baseDir string, prefix string) {
	println("in image thread")

	id := r.URL.Path[len(prefix):]
	i, err := strconv.Atoi(id)
	if err != nil {

	}

	imageByThreadId, exist := db.GetImageByThreadId(i)
	if !exist || i == 0 {
		println("bruh")
		http.NotFound(w, r)
		return
	}

	println("path gg:", imageByThreadId.FilePath)

	println("THIS LINE SHOULD PRINT")
	fmt.Printf("DEBUG: %q\n", imageByThreadId.FilePath)
	fmt.Printf("BYTES: %v\n", []byte(imageByThreadId.FilePath))

	if strings.TrimSpace(imageByThreadId.FilePath) == "" {
		println("vittu sitä ei ooo")
		w.WriteHeader(http.StatusNoContent) // 204
		return
	}

	imageUrl := imageByThreadId.FilePath
	fullPath := filepath.Join(baseDir, imageUrl)
	http.ServeFile(w, r, fullPath)
	return

	// add 404 iamge therehttp.ServeFile(w, r, fullPath)

	println("image id", i)
}

func ImagesPostHandler(w http.ResponseWriter, r *http.Request) {
	println("in the image post handler!!")
	prefix := "/images/post/"
	println("Received method:", r.Method)
	if !strings.HasPrefix(r.URL.Path, prefix) {
		http.NotFound(w, r)
		println("wrong reques")
		return
	}
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		println("Method not allowed")
		return
	}
	threadIdString := r.FormValue("ThreadId")
	threadId, err := strconv.Atoi(threadIdString)
	if err != nil {
		http.Error(w, "Invalid threadId", http.StatusBadRequest)
		return
	}

	postIdString := r.FormValue("PostId")
	postId, err := strconv.Atoi(postIdString)
	if err != nil {
		http.Error(w, "Invalid postId", http.StatusBadRequest)
		return
	}
	println("joo")
	file, handler, err := r.FormFile("Image")
	if err != nil {
		http.Error(w, "Could not get uploaded file", http.StatusBadRequest)
		return
	}
	println("jooooo")
	defer file.Close()

	filename := handler.Filename
	println("Uploaded File: %+v\n", handler.Filename)
	println("File Size: %+v\n", handler.Size)
	println("MIME Header: %+v\n", handler.Header)
	println("thread id", threadId)
	println("postId", postId)

	extWithDot := filepath.Ext(filename)
	uniqueName := uuid.New().String() + extWithDot
	imageToDb := db.ImagePost{
		PostID:   postId,
		ThreadId: threadId,
		FilePath: uniqueName,
		MimeType: extWithDot,
		FileSize: handler.Size,
	}
	address := "db/images/" + uniqueName
	f, err := os.Create(address)
	if err != nil {
		w.WriteHeader(http.StatusBadRequest)
		return
	}

	defer f.Close()
	_, err = io.Copy(f, file)
	if err != nil {
		http.Error(w, "Could not save uploaded file", http.StatusInternalServerError)
		return
	}

	worked := db.AddImageToDb(imageToDb)

	if worked {
		w.WriteHeader(http.StatusBadRequest)
		return
	}
	w.WriteHeader(http.StatusCreated)
}
