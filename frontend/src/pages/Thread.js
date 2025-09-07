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
          let datawihtimages = await  getPostsImage(data)

          console.log("before calling replies data", datawihtimages);
          await setUpReplies(datawihtimages)
          //setPosts(data)
        }catch{
                  
        }


        

        
}
async function setUpReplies(data) {
    let updatedPosts = []
    console.log("data before setUpReplies", data);
    
    for (let index = 0; index < data.length; index++) {
      const element = data[index];
      if (Array.isArray(element.Replies) && element.Replies.length > 0) {
          let repliePost = getPostById(data,element.Replies[0])
          console.log("sasasdsa");

          updatedPosts.push({
          ...element,
          repliePost: repliePost,
          });
      }else{
            updatedPosts.push(element)
      }
    }
    console.log("with replies?",updatedPosts);
    
    setPosts(updatedPosts)
}
function getPostById(posts, id) {
  return posts.find(post => post.Id === id) || null;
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
    
    

    return updatedPosts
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


  const payload = {
    threadId: Number(id),   
    Text: text,
    hasImage: hasImage,
    replies: replies        
  };

  console.log("payload", payload);

  const response = await fetch("http://localhost:8080/posts/post/", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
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

  return(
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
              >
                <div className="topBar">
                  {post.Id}
                  <button onClick={() => {
                  setPosts(posts.map(p =>
                    p.Id === post.Id ? { ...p, answerOpen: !p.answerOpen } : p
                  ));
                  setPostToAnswer(post.Id);
                  console.log("answer open clicked");
                  
                  }}>Answer</button>
                </div>
                {post.Replies != null && post.Replies.length > 0 && post.repliePost != null &&
                <div className="postToAnswer">
                    <div className="postToAnswerId">
                      <h6>{post.repliePost.Id}</h6>
                    </div>

                    <div className="postToAnswerRow">
                      {(post.repliePost.image?.startsWith("http") || post.repliePost.image?.startsWith("blob:")) && (
                        <img
                          src={post.repliePost.image}
                          style={{ width: "20%", maxWidth: "100px", height: "auto" }}
                        />
                      )}
                      <h6>{post.repliePost.Text}</h6>
                    </div>
                  </div>}
                <div className="postContent">
                  {(post.image?.startsWith("http") || post.image?.startsWith("blob:")) && (
                
                  <img
                    src={post.image}
                    //alt={thread.text || "Thread image"}
                    style={{ width: "50%", maxWidth: "200px", height: "auto" }}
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
              </div>)))  : <p>no post :/</p>}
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
  ) /*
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
              > {post.Replies != null && post.Replies.length > 0 && post.repliePost != null &&
                <div className="postToAnswer">
                  {(post.repliePost.image?.startsWith("http") || post.repliePost.image?.startsWith("blob:")) && (
                    <img
                      src={post.repliePost.image}
                      //alt={thread.text || "Thread image"}
                      style={{ width: "20%", maxWidth: "100", height: "auto" }}
                    />
                  )}
                  <h6>{post.repliePost.Id}</h6>
                  <h6>{post.repliePost.Text}</h6>
                </div>}
              
                <button onClick={() => {
                  setPosts(posts.map(p =>
                    p.Id === post.Id ? { ...p, answerOpen: !p.answerOpen } : p
                  ));
                  setPostToAnswer(post.Id);
                  console.log("answer open clicked");
                  
                }}
              >Answer</button>
                <h4>{post.Id}</h4>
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
  */
}

export default Thread;