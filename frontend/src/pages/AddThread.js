
import { useEffect, useState } from "react";
import { useNavigate } from 'react-router-dom';
import "./AddThread.css";

function AddThread() {
    const navigate = useNavigate();
    const [boards,setBoards] = useState()
    const [selectedThread, setSelectedThread] = useState("");
    const [image, setImage] = useState(null);
    const [text, setText] = useState("");
    const [title, setTitle] = useState("");
    useEffect(() => {
            getBoards()
    }, [])

    async function getBoards(){
        const url = "http://localhost:8080/boards/get/all";
                try {
                const response = await fetch(url);
                console.log(response);
                const data =  await response.json()
    
                console.log("data",data);
                setBoards(data)
                }catch{
                
                }
        }
async function createNewThread() {
    console.log(selectedThread);
    console.log(title);
    console.log(text);

    if (selectedThread === "" || title === "" || text === "") {
        alert("Fill up all fields to create thread");
        return;
    }

    const hasImage = image != null;

    const payload = {
        BoardID: Number(selectedThread), 
        Title: title,
        Text: text,
        HasImage: hasImage
    };

    console.log("payload", payload);

    const response = await fetch("http://localhost:8080/threads/post/", {
        method: "POST",
        headers: {
        "Content-Type": "application/json"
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

    navigate(`/thread/${dataFromPost}`);
    }

    async function sendImage(threadId) {
        if (!image) {
            alert("Please select an image first.");
            return;
        }
        const formData = new FormData();
        const str = String(threadId);
        formData.append('ThreadId', str);
        formData.append('PostId', 0);
        formData.append('Image', image);
        
            const response = await fetch("http://localhost:8080/images/post/", {
        method: "POST",

        body: formData
        });
        if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
        }

        //const dataFromPost = await response.json();

        console.log("post image response",response);
    }
    const iamgeOnChange = (e) => {
        
        const file = e.target.files[0];
        if (file) {
            setImage(file);
        }
    };
    return(
        <div className="addThreadcontainer">
            <h1>add thread</h1>
        {boards != undefined ? 
            <select
        value={selectedThread}
        onChange={(e) => setSelectedThread(e.target.value)}
        >
        <option value="">-- Select a thread --</option>
        {boards.map((board) => (
            <option key={board.ID} value={board.ID}>
            {board.Name}
            </option>
            ))}
        </select>
        
         : <h2>No boards</h2>  }

        <input
        type="title"
        placeholder="Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        />
        <input
        type="text"
        placeholder="Text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        />
        <input type="file" accept="image/*" onChange={iamgeOnChange} />
        <button onClick={() => createNewThread()}>create thread</button>
        </div>

    )

}


export default AddThread;