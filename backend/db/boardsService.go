package db

// board
func GetBoardByName(name string) (Board, bool) {
	var board Board
	if err := DB.Where("name = ?", name).First(&board).Error; err != nil {
		return board, false
	}

	return board, true
}

func GetBoards() ([]Board, bool) {
	var board []Board
	if err := DB.Order("id").Find(&board).Error; err != nil {
		return board, false
	}

	return board, true
}
