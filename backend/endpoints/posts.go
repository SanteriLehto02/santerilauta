package endpoints

import (
	"encoding/json"
	"fmt"
	"net/http"
	"santerilauta-backend/db"
	"santerilauta-backend/general"
	"strconv"
	"strings"
)

func PostsGetHandler(w http.ResponseWriter, r *http.Request) {
	//theadid get all posts
	print("post get hanler")

	prefix := "/posts/get/"
	if !strings.HasPrefix(r.URL.Path, prefix) {
		//http.NotFound(w, r)
		println("get all th")
		return
	}
	threadId := r.URL.Path[len(prefix):]
	i, err := strconv.Atoi(threadId)
	if err != nil {

	}
	println("thread id", threadId)
	posts, success := db.GetAllPostsByThreadId(i)

	if !success {
		http.NotFound(w, r)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(posts)
}

func PostsPostHandler(w http.ResponseWriter, r *http.Request) {
	print("post post hanler")
	// threadId Text hasImage
	prefix := "/posts/post/"
	println("Received method:", r.Method)
	if !strings.HasPrefix(r.URL.Path, prefix) {
		http.NotFound(w, r)
		println("wrong reques")
		return
	}
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	var post db.Post
	decoder := json.NewDecoder(r.Body)

	err := decoder.Decode(&post)
	if err != nil {
		http.Error(w, "Invalid JSON", http.StatusBadRequest)
		return
	}
	fmt.Printf("Received post: %+v\n", post)
	ip := GetIP(r)
	opHash := general.MakeOpHash(ip, "7")
	post.SenderId = opHash
	worked, id := db.AddPostToDb(post)
	println("id post:", id)
	if worked {
		w.WriteHeader(http.StatusBadRequest)
		json.NewEncoder(w).Encode(id)
	}

	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(id)
}
