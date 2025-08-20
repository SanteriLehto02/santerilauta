package endpoints

import (
	"encoding/json"
	"net"
	"net/http"
	"santerilauta-backend/db"
	"santerilauta-backend/general"
	"strconv"
	"strings"
)

func ThreadsGetHandler(w http.ResponseWriter, r *http.Request) {
	println("threas get handler called")

	prefix := "/threads/get/"
	if !strings.HasPrefix(r.URL.Path, prefix) {
		//http.NotFound(w, r)
		println("get all th")
		return
	}
	id := r.URL.Path[len(prefix):]
	if id == "newest" {
		getNewestThreads(w, r)
		return
	} else if strings.HasPrefix(id, "starting/") {
		threadId := strings.TrimPrefix(id, "starting/")

		i, err := strconv.Atoi(threadId)
		if err != nil {

		}

		getStartingPost(w, r, i)
		return
	}
	i, err := strconv.Atoi(id)
	if err != nil {

	}
	thread, exist := db.GetThreadById(i)

	if !exist {
		http.NotFound(w, r)
		return
	}

	threadId := thread.ID
	println("thread id", threadId)
	posts, success := db.GetAllPostsByThreadId(threadId)

	if !success {
		http.NotFound(w, r)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(posts)
}
func getStartingPost(w http.ResponseWriter, r *http.Request, id int) {
	thread, exist := db.GetThreadById(id)

	if !exist {
		http.NotFound(w, r)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(thread)
}
func getNewestThreads(w http.ResponseWriter, r *http.Request) {
	thread, exist := db.Get50NewestThreads()

	if !exist {
		http.NotFound(w, r)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(thread)
}

func ThreadsPostHandler(w http.ResponseWriter, r *http.Request) {
	println("in the threads post handler!!")
	prefix := "/threads/post/"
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

	var thread db.Thread
	decoder := json.NewDecoder(r.Body)

	err := decoder.Decode(&thread)
	if err != nil {
		http.Error(w, "Invalid JSON", http.StatusBadRequest)
		return
	}
	ip := GetIP(r)
	opHash := general.MakeOpHash(ip, "7")
	thread.Op = opHash

	worked, id := db.AddThreadToDb(thread)
	if worked {
		w.WriteHeader(http.StatusBadRequest)
		json.NewEncoder(w).Encode(id)
	}

	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(id)
}

func GetIP(r *http.Request) string {
	ip := r.RemoteAddr
	host, _, err := net.SplitHostPort(ip)
	if err != nil {
		return ip // fallback if parsing fails
	}
	return host
}
