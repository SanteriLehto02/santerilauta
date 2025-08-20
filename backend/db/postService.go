package db

func GetAllPostsByThreadId(ThreadID int) ([]Post, bool) {
	var posts []Post
	if err := DB.Where("thread_id = ?", ThreadID).Find(&posts).Error; err != nil {
		return posts, false
	}

	return posts, true
}

func AddPostToDb(post Post) (bool, int) {
	result := DB.Create(&post)
	if result.Error != nil {
		return true, 0
	}

	return false, post.Id
}
