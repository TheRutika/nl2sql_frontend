import { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";
import { toast } from "@/hooks/use-toast";

const WorkspaceContext = createContext();

export const WorkspaceProvider = ({ children }) => {
  const [workspaces, setWorkspaces] = useState([]);
  const [currentWorkspace, setCurrentWorkspace] = useState(null);
  const [loading, setLoading] = useState(true);
  const [history, setHistory] = useState([]);
  const { authenticatedFetch, isAuthenticated } = useAuth();

  const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8000";

  // Load workspaces from backend
  useEffect(() => {
    if (isAuthenticated) {
      fetchWorkspaces();
    } else {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const fetchWorkspaces = async () => {
    try {
      const response = await authenticatedFetch(`${API_BASE}/api/workspaces`);
      const data = await response.json();
      setWorkspaces(data);
      
      // Set current workspace if none selected and workspaces exist
      if (!currentWorkspace && data.length > 0) {
        setCurrentWorkspace(data[0]);
      }
    } catch (error) {
      console.error("Failed to fetch workspaces:", error);
      toast({
        title: "Error",
        description: "Failed to load workspaces",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const createWorkspace = async (workspaceData) => {
    try {
      console.log("Creating workspace with data:", workspaceData);
      const response = await authenticatedFetch(`${API_BASE}/api/workspaces`, {
        method: "POST",
        body: JSON.stringify(workspaceData),
      });

      console.log("Workspace creation response status:", response.status);

      if (!response.ok) {
        const error = await response.json();
        console.error("Workspace creation error:", error);
        throw new Error(error.error || "Failed to create workspace");
      }

      const newWorkspace = await response.json();
      console.log("New workspace created:", newWorkspace);
      setWorkspaces(prev => [newWorkspace, ...prev]);
      setCurrentWorkspace(newWorkspace);
      
      toast({
        title: "Success",
        description: "Workspace created successfully",
      });
      
      return { success: true, workspace: newWorkspace };
    } catch (error) {
      console.error("Create workspace error:", error);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
      return { success: false, error: error.message };
    }
  };

  const deleteWorkspace = async (workspaceId) => {
    try {
      const response = await authenticatedFetch(`${API_BASE}/api/workspaces/${workspaceId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to delete workspace');
      }

      setWorkspaces(prev => prev.filter(w => w.id !== workspaceId));
      
      if (currentWorkspace?.id === workspaceId) {
        const remainingWorkspaces = workspaces.filter(w => w.id !== workspaceId);
        setCurrentWorkspace(remainingWorkspaces[0] || null);
      }
      
      toast({
        title: 'Success',
        description: 'Workspace deleted successfully',
      });
      
      return { success: true };
    } catch (error) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
      return { success: false };
    }
  };

  const updateWorkspaceStatus = (workspaceId, status, additionalData = {}) => {
    setWorkspaces(prev => prev.map(w => 
      w.id === workspaceId 
        ? { ...w, status, ...additionalData, updated_at: new Date().toISOString() }
        : w
    ));
    
    if (currentWorkspace?.id === workspaceId) {
      setCurrentWorkspace(prev => prev ? { ...prev, status, ...additionalData } : null);
    }
  };

  const toggleConnection = async (workspaceId, isActive) => {
    try {
      const response = await authenticatedFetch(`${API_BASE}/api/workspaces/${workspaceId}/toggle-connection`, {
        method: 'PUT',
        body: JSON.stringify({ isActive })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to toggle connection');
      }

      const result = await response.json();
      
      setWorkspaces(prev => prev.map(w =>
        w.id === workspaceId ? { ...w, is_active: result.is_active } : w
      ));

      if (currentWorkspace?.id === workspaceId) {
        setCurrentWorkspace(prev => prev ? { ...prev, is_active: result.is_active } : null);
      }

      toast({
        title: 'Success',
        description: result.message,
      });

      return { success: true };
    } catch (error) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
      return { success: false };
    }
  };

  const testConnection = async (dbType, connectionConfig) => {
    try {
      // Backend requires JWT for this endpoint, so use authenticatedFetch.
      const response = await authenticatedFetch(`${API_BASE}/api/workspaces/connect`, {
        method: "POST",
        body: JSON.stringify({ dbType, connectionConfig }),
      });

      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || "Connection test failed");
      }

      return { success: true, ...result };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const getWorkspaceSchema = async (workspaceId) => {
    try {
      const response = await authenticatedFetch(`${API_BASE}/api/workspaces/${workspaceId}/schema`);
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to get schema");
      }

      return await response.json();
    } catch (error) {
      console.error("Failed to get workspace schema:", error);
      return null;
    }
  };

  const generateSQL = async (workspaceId, question) => {
    try {
      const response = await authenticatedFetch(`${API_BASE}/api/workspaces/${workspaceId}/generate-sql`, {
        method: "POST",
        body: JSON.stringify({ question }),
      });

      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || "Failed to generate SQL");
      }

      return result;
    } catch (error) {
      console.error("Failed to generate SQL:", error);
      return { sql: "", error: error.message };
    }
  };

  const getQueryHistory = async (workspaceId, page = 1, limit = 20) => {
    try {
      const response = await authenticatedFetch(`${API_BASE}/api/workspaces/${workspaceId}/history?page=${page}&limit=${limit}`);
      
      if (!response.ok) {
        throw new Error("Failed to fetch query history");
      }

      return await response.json();
    } catch (error) {
      console.error("Failed to fetch query history:", error);
      return { history: [], total: 0, page: 1, totalPages: 0 };
    }
  };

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
        loading,
        setCurrentWorkspace,
        createWorkspace,
        deleteWorkspace,
        updateWorkspaceStatus,
        toggleConnection,
        testConnection,
        getWorkspaceSchema,
        generateSQL,
        getQueryHistory,
        fetchWorkspaces,
        history,
        addHistory,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
};

export const useWorkspace = () => useContext(WorkspaceContext);
