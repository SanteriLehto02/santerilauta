package endpoints

import (
	"encoding/json"
	"net/http"
	"santerilauta-backend/db"
	"strings"
)

func BoardsGetHandler(w http.ResponseWriter, r *http.Request) {
	println("board get handler")

	prefix := "/boards/get/"
	if !strings.HasPrefix(r.URL.Path, prefix) {
		http.NotFound(w, r)

		return
	}
	name := r.URL.Path[len(prefix):] // This will be "123" for "/boards/get/123"
	if name == "all" {
		getAllBoards(w, r)
		return
	}
	board, exist := db.GetBoardByName(name)

	if !exist {
		http.NotFound(w, r)
		return
	}
	id := board.ID
	threads, success := db.GetThreadsFromBoard(id)

	if !success {
		http.NotFound(w, r)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(threads)
}
func getAllBoards(w http.ResponseWriter, r *http.Request) {
	println("all boards called :)")

	boards, exist := db.GetBoards()

	if !exist {
		http.NotFound(w, r)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(boards)
}
func BoardsPostHandler(w http.ResponseWriter, r *http.Request) {
	println("board post handler")

	//prefix := "/boards/post/"

}
