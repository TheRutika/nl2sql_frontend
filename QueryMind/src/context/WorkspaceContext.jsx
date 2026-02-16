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

  // Add new workspace
  const addWorkspace = (workspace) => {
    const exists = workspaces.find((ws) => ws.name === workspace.name);
    if (exists) return;

    const newWorkspace = {
      id: Date.now(),
      name: workspace.name,
      status: "pending",
    };

    setWorkspaces((prev) => [...prev, newWorkspace]);
    setCurrentWorkspace(newWorkspace);
  };

  // Update workspace status
  const updateWorkspaceStatus = (id, status, extra = {}) => {
    setWorkspaces((prev) =>
      prev.map((ws) => {
        if (ws.id === id) {
          const updated = { ...ws, status, ...extra };
          if (currentWorkspace?.id === id) setCurrentWorkspace(updated);
          return updated;
        }
        return ws;
      })
    );
  };

  const deleteWorkspace = (workspaceId) => {
  setWorkspaces((prev) => {
    const updated = prev.filter((ws) => ws.id !== workspaceId);

    // If deleting current workspace → switch to first remaining
    if (currentWorkspace?.id === workspaceId) {
      setCurrentWorkspace(updated[0] || null);
    }

    return updated;
  });

  // Also remove its history
  setHistory((prev) =>
    prev.filter((item) => item.workspaceId !== workspaceId)
  );
};


  // Add query to history
  const addHistory = (question, sql) => {
  if (!currentWorkspace) return;

  setHistory((prev) => {
    const exists = prev.find(
      (h) =>
        h.workspaceId === currentWorkspace.id &&
        h.question === question
    );

    if (exists) return prev;

    const newEntry = {
      id: Date.now(),
      question,
      sql,
      workspaceId: currentWorkspace.id,
      timestamp: new Date().toISOString(),
    };

    return [newEntry, ...prev];
  });
};


  return (
    <WorkspaceContext.Provider
      value={{
        workspaces,
        currentWorkspace,
        setCurrentWorkspace,
        history,
        addHistory,
        addWorkspace,
        updateWorkspaceStatus,
        deleteWorkspace,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
};

export const useWorkspace = () => useContext(WorkspaceContext);
