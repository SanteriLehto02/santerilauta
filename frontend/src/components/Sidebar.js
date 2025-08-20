// src/components/Sidebar.js
import { useEffect, useState } from "react";
import './Sidebar.css';




const Sidebar = () => {

    const [boards,setBoards] = useState()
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
  return (
    <div className="sidebar">
    <a href="http://localhost:3000/">
      <h2>SanteriLauta</h2>
    </a>
      <nav>
        {boards != undefined ? (boards.map(board => (
        <li key={board.ID}>
          <a href={`/board/${board.Name}`}>{board.Name}</a>
        </li>
      ))) : <p>no boards</p>}
      </nav>
    </div>
  );
};

export default Sidebar;
