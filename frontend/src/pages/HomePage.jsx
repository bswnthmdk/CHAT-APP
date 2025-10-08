import React from "react";
import ChatBox from "../components/ChatBox";
import RightSidebar from "../components/RightSidebar";
import Sidebar from "../components/Sidebar";
function HomePage() {
  return (
    <>
      <Sidebar />
      <ChatBox />
      <RightSidebar />
    </>
  );
}

export default HomePage;
