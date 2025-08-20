package main

//go build -o board.exe
import (
	"log"
	"net/http"
	"santerilauta-backend/db"
	"santerilauta-backend/endpoints"
)

func corsMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "http://localhost:3000")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
		if r.Method == "OPTIONS" {
			w.WriteHeader(http.StatusOK)
			return
		}
		next.ServeHTTP(w, r)
	})
}
func main() {

	println("start server for board")

	err := db.ConnectToDb()
	if err != nil {
		log.Fatalf("DB connect failed: %v", err)
	}

	mux := http.NewServeMux()
	mux.HandleFunc("/boards/get/", endpoints.BoardsGetHandler)

	mux.HandleFunc("/threads/get/", endpoints.ThreadsGetHandler)
	mux.HandleFunc("/threads/post/", endpoints.ThreadsPostHandler)

	mux.HandleFunc("/posts/get/", endpoints.PostsGetHandler)
	mux.HandleFunc("/posts/post/", endpoints.PostsPostHandler)

	mux.HandleFunc("/images/get/", endpoints.ImagesGetHandler)
	mux.HandleFunc("/images/post/", endpoints.ImagesPostHandler)
	println("Server running on http://localhost:8080")

	handler := corsMiddleware(mux)
	http.ListenAndServe(":8080", handler)

}
