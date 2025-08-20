package db

import "fmt"

func GetImageByPostId(id int) (ImagePost, bool) {
	var image ImagePost
	println("get image by post id called from image service with id ", id)
	if err := DB.Where("post_id = ?", id).Find(&image).Error; err != nil {
		return image, false
	}

	return image, true
}

func GetImageByThreadId(id int) (ImagePost, bool) {
	var image ImagePost
	println("get image by post id called from image service with id ", id)
	if err := DB.Where("thread_id = ?", id).Find(&image).Error; err != nil {
		return image, false
	}
	fmt.Println("iamge was found", image)
	return image, true
}

func AddImageToDb(image ImagePost) bool {
	println("in add image to db")
	result := DB.Create(&image)
	if result.Error != nil {
		return true
	}

	return false
}
