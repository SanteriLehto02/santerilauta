import { useEffect, useState } from "react";
import { useNavigate } from 'react-router-dom';
import './Home.css';
function Home() {
    const navigate = useNavigate();
    const [boards,setBoards] = useState()
    const [threads,setThreads] = useState([])
    useEffect(() => {
        getNewestThreads()
    }, [])

    async function getNewestThreads() {
        console.log("get threads");
            const url = `http://localhost:8080/threads/get/newest`;
            try {
            const response = await fetch(url);
            console.log(response);
            const data =  await response.json()
            
            setThreads(data)
            console.log("data",data);
            
            }catch{
                
            }
    }
    return (
      <div >
          <h1>Home gg</h1>
        <div className="threadscontainer" >
          { threads != undefined || threads.length > 0 ? 
              (threads.map(thread => (
              <div className="threadsHome"
                onClick={() =>  navigate(`/thread/${thread.ID}`)}
                key={thread.ID} 
              >
                {thread.Title}
              
              </div>
            ))) : <p>no threads :/</p>}
      </div>
          <button onClick={() => console.log(threads)
          }>
          
      test threads
      </button>
    </div>
    );
}

export default Home;