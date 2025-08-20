package db

func GetThreadsFromBoard(BoardID int) ([]Thread, bool) {
	var threads []Thread
	if err := DB.Where("board_id = ?", BoardID).Find(&threads).Error; err != nil {
		return nil, false
	}

	return threads, true
}

func GetThreadById(id int) (Thread, bool) {
	var thread Thread
	println("get thread by id called from thread service with id ", id)
	if err := DB.Where("id = ?", id).Find(&thread).Error; err != nil {
		return thread, false
	}

	return thread, true
}

func Get50NewestThreads() ([]Thread, bool) {
	var threads []Thread
	if err := DB.Order("posted DESC").Limit(50).Find(&threads).Error; err != nil {
		return nil, false
	}

	return threads, true
}

func AddThreadToDb(thread Thread) (bool, int) {
	result := DB.Create(&thread)
	if result.Error != nil {
		return true, 0
	}

	return false, thread.ID
}
