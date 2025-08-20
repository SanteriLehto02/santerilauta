// src/components/Sidebar.js
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AddThread from "./AddThread";
const Board = () => {
  const [threads,setThreads] = useState()
  const [createThread,setCreateThread] = useState(false)
  const {name} = useParams();
  const blobUrls = useRef([]);
  const navigate = useNavigate();
  useEffect(() => {
          getThreadInfo()
    }, [])

  useEffect(() => {
          
    }, [createThread])
  async function getThreadInfo() {
    console.log("get thread");
              const url = `http://localhost:8080/boards/get/${name}`;
              try {
              const response = await fetch(url);
              console.log(response);
              const data =  await response.json()
              
              console.log("data",data);
              await getImasgesToThreads(data)
              }catch{
                  
              }
  }

  async function getImasgesToThreads(data) {

    blobUrls.current.forEach(url => {
      URL.revokeObjectURL(url);
    });
    blobUrls.current = [];
    const updatedThreads = [];
    for (const thread of data) {
      if (thread.HasImage) {
          const url = `http://localhost:8080/images/get/thread/${thread.ID}`;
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
        updatedThreads.push({
        ...thread,
        image: imageUrl,
        });
      }else{
        console.log("does not have image");
        
        updatedThreads.push(thread)
      }
    }
    console.log("updated threads:",updatedThreads);
    
    setThreads(updatedThreads)
  }



  return (
    <div>
      <h1>{name}</h1>
      <button onClick={() => setCreateThread(true)}>Create Thread</button>
      {createThread && <AddThread></AddThread>}
      <div className="threadscontainer" >
      { threads != undefined && threads.length > 0 ? 
            (threads.map(thread => (
            <div className="threadsHome"
              onClick={() =>  navigate(`/thread/${thread.ID}`)}
              key={thread.ID} >
              {thread.Title}
              {(thread.image?.startsWith("http") || thread.image?.startsWith("blob:")) && (
                <img
                  src={thread.image}
                  //alt={thread.text || "Thread image"}
                  style={{ width: "100%", maxWidth: "400px", height: "auto" }}
                />
              )}
            </div>
          ))) : <p>no threads :/</p>}
        </div>
          <button onClick={() => console.log(threads)
          }></button>
    </div>
  );
};

export default Board;