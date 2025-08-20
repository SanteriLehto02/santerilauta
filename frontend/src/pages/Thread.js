import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "./Thread.css";


function Thread() {
  //aloitus postaus yms
  const [thread,setThread] = useState()
  const [imageUrl, setImageUrl] = useState(null);
  const [postToAnswer, setPostToAnswer] = useState(0);
  const [posts,setPosts] = useState([])
  const [postImageUrl, setPostImageUrl] = useState(null);
  const [image, setImage] = useState(null);
  const [text, setText] = useState("");
  const {id} = useParams();
  const blobUrls = useRef([]);
  const navigate = useNavigate();
  useEffect(() => {
        getThreadInfo(id)
        getPosts(id)
  }, [])

  async function getThreadInfo(id) {
    console.log("get thread");
              const url = `http://localhost:8080/threads/get/starting/${id}`;
              try {
              const response = await fetch(url);
              console.log(response);
              const data =  await response.json()
              if(data.HasImage == true){
                  let image = await  getThreadImage(id)
                  console.log("image data xd",image);
              }
              
              
              console.log("data",data);
              setThread(data)
              }catch{
                  
              }
  }

  async function getThreadImage(id) {
  console.log("get thread image called");

  const url = `http://localhost:8080/images/get/thread/${id}`;

  try {
    const response = await fetch(url);
    console.log(response);

    if (!response.ok) {
      throw new Error("Image not found");
    }

    const blob = await response.blob(); // <-- this is the key
    const imageUrl = URL.createObjectURL(blob);
    setImageUrl(imageUrl)
    console.log("Image URL", imageUrl);
    return imageUrl;
  } catch (error) {
    console.error("Failed to fetch image:", error);
  }

}

async function getPosts(id) {
      console.log("get Posts");
      const url = `http://localhost:8080/threads/get/${id}`;
      try {
          const response = await fetch(url);
          console.log(response);
          const data =  await response.json()

          console.log("posts",data);
          await  getPostsImage(data)
          //setPosts(data)
        }catch{
                  
        }
}
async function getPostsImage(data) {
  console.log("get post image called");
    blobUrls.current.forEach(url => {
      URL.revokeObjectURL(url);
    });

    blobUrls.current = [];
    const updatedPosts = [];

    for (const post of data) {
      console.log("has image",post.HasImage);
      
        if (post.HasImage) {
          console.log("fdsfdsfdsfdsfdsfdsfdsfdsfdsfdsfdfdsfdsfdsf");
          
          console.log("has image with id", post.Id);
          const url = `http://localhost:8080/images/get/post/${post.Id}`;
          let imageUrl = null;

          try {
            const response = await fetch(url);
            console.log("image response",response.status);
          
            if (!response.ok) {
              throw new Error("Image not found");
            }
            if (response.status === 200) {
              const blob = await response.blob();
              imageUrl = URL.createObjectURL(blob);
              blobUrls.current.push(imageUrl);
              console.log("Image URL", imageUrl);
            }
          
          } catch (error) {
            console.error("Failed to fetch image:", error);
          }
          updatedPosts.push({
          ...post,
          image: imageUrl,
          answerOpen: false,
          });
        }else{
        console.log("does not have image");
        
        updatedPosts.push({...post,answerOpen: false})
      }
    }

    console.log("updated posts", updatedPosts);
    
    setPosts(updatedPosts)
}
async function sendImage(id) {
    if (!image) {
            alert("Please select an image first.");
            return;
        }
        const formData = new FormData();
        const str = String(id);
        formData.append('ThreadId', 0);
        formData.append('PostId', str);
        formData.append('Image', image);
        
            const response = await fetch("http://localhost:8080/images/post/", {
        method: "POST",

        body: formData
        });
        if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
        }

        console.log("post image response",response);
}
/*
async function addPostToThread(id,answerpostId) {
      console.log("add post to thread");
        console.log(text);
        let replies = []
        if (answerpostId > 0) {
            replies.push(answerpostId)
        }
        if (id == "" || text == "") {
            alert("Fill up all fieds to create thread");
            return
        }
        let hasimage = "false"
        const formData = new FormData();
        formData.append('threadId', id);
        formData.append('Text', text);
        if (image == null) {
            formData.append('HasImage', "false");
            console.log("no image");
        }else{
            formData.append('HasImage', "true");
            console.log("has image");
            hasimage = "true"
        }

        if (replies && replies.length > 0) {
          formData.append('replies', JSON.stringify(replies));
          console.log("replies", replies);
        } else {
          formData.append('Replies', "[]"); // empty array
          console.log("no replies");
        }
        console.log("formdata",formData);
        
        const response = await fetch("http://localhost:8080/posts/post/", {
        method: "POST",

        body: formData
        });
        if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
        }

        const dataFromPost = await response.json();

        console.log(dataFromPost);
        console.log(hasimage);
        
        if (dataFromPost > 0 && hasimage == "true") {
            console.log("call send image");
            await sendImage(dataFromPost)
            
        }
    setText("")
    await getPosts(id)
}
 */
async function addPostToThread(id, answerpostId) {
  console.log("add post to thread");
  console.log(text);

  if (id === "" || text === "") {
    alert("Fill up all fields to create thread");
    return;
  }

  let replies = [];
  if (answerpostId > 0) {
    replies.push(answerpostId);
  }

  const hasImage = image != null;

  // Create a JSON object instead of FormData
  const payload = {
    threadId: Number(id),    // make sure this is a number
    Text: text,
    hasImage: hasImage,
    replies: replies         // this is already an array
  };

  console.log("payload", payload);

  const response = await fetch("http://localhost:8080/posts/post/", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),  // send JSON string
  });

  if (!response.ok) {
    throw new Error(`HTTP error! Status: ${response.status}`);
  }

  const dataFromPost = await response.json();

  console.log(dataFromPost);
  console.log(hasImage);

  if (dataFromPost > 0 && hasImage) {
    console.log("call send image");
    await sendImage(dataFromPost);
  }

  setText("");
  await getPosts(id);
}

    const iamgeOnChange = (e) => {
        
        const file = e.target.files[0];
        if (file) {
            setImage(file);
        }
    };

    
  return (
    <div className="Thread">
        <h1>Thread</h1>
        {thread == null ? 
          <h2>no original post</h2> 
      : <div className="StartingPost">
        <h4>AP</h4>
          {imageUrl && <img src={imageUrl} alt="Thread Image" />}
          <h2>{thread.Title}</h2>
          <h3>{thread.Text}</h3>
          
        </div> 
        }
      
      <div className="Posts">
          { posts != undefined || posts.length > 0 ? 
              (posts.map(post => (
              <div className="post"
                key={post.Id} 
              > {post.Replies != null && post.Replies.length > 0 && <h5>replies to post{post.Replies}</h5>}
              
                <button onClick={() => {
                  setPosts(posts.map(p =>
                    p.Id === post.Id ? { ...p, answerOpen: !p.answerOpen } : p
                  ));
                  setPostToAnswer(post.Id);
                  console.log("answer open clicked");
                  
                }}
              >Answer</button>
                {post.SenderId === thread.op ? <h4>AP</h4> : <h4>{post.SenderId}</h4>}
                {(post.image?.startsWith("http") || post.image?.startsWith("blob:")) && (
                <img
                  src={post.image}
                  //alt={thread.text || "Thread image"}
                  style={{ width: "100%", maxWidth: "400px", height: "auto" }}
                />
              )}
                {post.Text}
                {post.answerOpen && postToAnswer == post.Id && 
                  <div className="postAnswer">
                    <input
                      type="text"
                      placeholder="Text"
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      />

                      <input type="file" accept="image/*" onChange={iamgeOnChange} />
                   <button onClick={() => addPostToThread(id,post.Id)}>Answer</button>
                  </div>
                }
  
              </div>
            ))) : <p>no post :/</p>}
      </div>

      <div className="addPostToThread">

        <input
        type="text"
        placeholder="Text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        />

        <input type="file" accept="image/*" onChange={iamgeOnChange} />
        <button className="addPostButton" onClick={() =>addPostToThread(id,null) }>Add post</button>
      </div>
    </div>

  );
}

export default Thread;