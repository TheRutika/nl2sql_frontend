import { createContext, useContext, useState, useEffect } from "react";

const WorkspaceContext = createContext();

export const WorkspaceProvider = ({ children }) => {
  const [workspaces, setWorkspaces] = useState([
    { id: 1, name: "Default Workspace", status: "connected" },
    { id: 2, name: "Analytics", status: "connected" },
  ]);

  const [currentWorkspace, setCurrentWorkspace] = useState(workspaces[0]);
  const [history, setHistory] = useState([]);

  // Load history from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("queryHistory");
    if (saved) setHistory(JSON.parse(saved));
  }, []);

  // Save history to localStorage
  useEffect(() => {
    localStorage.setItem("queryHistory", JSON.stringify(history));
  }, [history]);

  // Add a query to history
  const addHistory = (question, sql) => {
    const newEntry = {
      id: Date.now(),
      question,
      sql,
      workspaceId: currentWorkspace.id,
      timestamp: new Date().toISOString(),
    };
    setHistory([newEntry, ...history]);
  };

  return (
    <WorkspaceContext.Provider
      value={{
        workspaces,
        currentWorkspace,
        setCurrentWorkspace,
        history,
        addHistory,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
};

export const useWorkspace = () => useContext(WorkspaceContext);
