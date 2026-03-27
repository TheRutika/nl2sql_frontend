import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { Sidebar } from "@/components/ui/sidebar";
import { Settings, LogOut, User } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";



import {
  Database,
  PlusCircle,
  CheckCircle,
  XCircle,
  Clock,
  RefreshCw,
  Plug,
  Unplug
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useWorkspace } from "@/context/WorkspaceContext.jsx";
import WorkspaceModal from "@/components/workspace/WorkspaceModal.jsx";
import { DatabaseConnectionModal } from "@/components/workspace/DatabaseConnectionModal.jsx";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8000";

export default function WorkspaceSidebar({selectedQuery, onSelectQuery }) {
  const navigate = useNavigate();
  const { user, logout, authenticatedFetch } = useAuth();

  const {
    workspaces,
    currentWorkspace,
    setCurrentWorkspace,
    createWorkspace,
    deleteWorkspace,
    updateWorkspaceStatus,
    toggleConnection,
    history 
  } = useWorkspace();

  const [workspaceModalOpen, setWorkspaceModalOpen] = useState(false);
  const [dbModalOpen, setDbModalOpen] = useState(false);
  const [refreshingWorkspaceId, setRefreshingWorkspaceId] = useState(null);

  const handleWorkspaceCreated = async (workspaceData) => {
    try {
      const result = await createWorkspace({
        name: workspaceData.name,
        dbType: null, // No database initially
        connectionConfig: null,
      });

      if (result.success) {
        toast({
          title: "Workspace created successfully",
          description: `${workspaceData.name} is ready! You can connect a database when needed.`,
        });
      }
    } catch (error) {
      toast({
        title: "Failed to create workspace",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const getStatusIcon = (status) => {
    if (status === "connected") return <CheckCircle className="h-4 w-4 text-green-500" />;
    if (status === "failed") return <XCircle className="h-4 w-4 text-red-500" />;
    if (status === "pending") return <RefreshCw className="h-4 w-4 text-yellow-500 animate-spin" />;
    return <Clock className="h-4 w-4 text-gray-500" />;
  };

  const getStatusText = (status) => {
    if (status === "connected") return "Connected";
    if (status === "failed") return "Connection Failed";
    if (status === "pending") return "Connecting...";
    return "Not Connected";
  };

  const handleLogout = () => {
    logout();
    toast({
      title: "Logged out successfully",
    });
    navigate("/auth");
  };

  // Database connection handler
  const handleDbConnected = async (config) => {
    if (!currentWorkspace) {
      console.log("No current workspace selected");
      return;
    }

    setDbModalOpen(false);
    updateWorkspaceStatus(currentWorkspace.id, 'pending');

    try {
      const response = await authenticatedFetch(
        `${API_BASE}/api/workspaces/${currentWorkspace.id}`,
        {
          method: "PUT",
          body: JSON.stringify({
            dbType: config.dbType,
            connectionConfig: config.connectionConfig,
          }),
        }
      );

      if (response.ok) {
        updateWorkspaceStatus(currentWorkspace.id, 'connected', {
          lastSchemaRefresh: new Date().toISOString(),
          // Keep UI in sync without full page reload.
          db_type: config.dbType,
        });
        
        toast({
          title: "Database connected successfully",
          description: `Connected to ${config.dbType.toUpperCase()} database!`,
        });
        
      } else {
        const error = await response.json();
        throw new Error(error.error || "Failed to connect database");
      }
    } catch (error) {
      console.error("Failed to connect database:", error);
      updateWorkspaceStatus(currentWorkspace.id, 'failed', { 
        lastError: error.message 
      });
      toast({
        title: "Failed to connect database",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  // Schema refresh function
  const handleRefreshSchema = async (workspaceId) => {
    if (!workspaceId) return;
    
    setRefreshingWorkspaceId(workspaceId);
    updateWorkspaceStatus(workspaceId, 'pending');
    
    try {
      const response = await authenticatedFetch(
        `${API_BASE}/api/workspaces/${workspaceId}/refresh-schema`,
        { method: "POST" }
      );

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || "Failed to refresh schema");
      }

      updateWorkspaceStatus(workspaceId, 'connected', { 
        lastSchemaRefresh: new Date().toISOString(),
        tableCount: data.tableCount 
      });

      toast({
        title: "Schema Refreshed!",
        description: `Updated ${data.tableCount} tables${data.chromaUpdated ? " and ChromaDB" : ""}`,
      });
    } catch (error) {
      console.error("Schema refresh error:", error);
      updateWorkspaceStatus(workspaceId, 'failed', { 
        lastError: error.message 
      });
      toast({
        title: "Refresh Failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setRefreshingWorkspaceId(null);
    }
  };


return (
  <Sidebar>
    <div className="h-full flex flex-col border-r bg-[#0F0F10] text-white">

      {/* Header */}
     <div
      className="p-4 border-b border-gray-800 font-bold text-lg flex items-center gap-2 text-purple-400 cursor-pointer hover:opacity-80 transition"
      onClick={() => {
        setCurrentWorkspace(null); // optional
        navigate("/");
      }}
>
  <Database className="h-5 w-5" />
  QueryMind
</div>


      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">

        {/* Workspaces */}
        <div>
          <h3 className="text-xs uppercase text-gray-400 mb-2">Workspaces</h3>
          <div className="space-y-1">
            {workspaces.map((ws) => (
              <div key={ws.id} className="flex flex-col mb-1 last:mb-0">
                <div className="flex items-center justify-between group">
                  <Button
                    variant="ghost"
                    size="sm"
                    className={`flex-1 justify-start ${
                      currentWorkspace?.id === ws.id ? "bg-purple-600/20" : ""
                    }`}
                    onClick={() => setCurrentWorkspace(ws)}
                  >
                    <div className="flex items-center gap-2 flex-1 overflow-hidden">
                      {getStatusIcon(ws.status)}
                      <div className="flex-1 text-left overflow-hidden">
                        <div className="text-sm font-medium truncate">{ws.name}</div>
                        <div className="text-xs text-gray-400 truncate">{getStatusText(ws.status)}</div>
                      </div>
                    </div>
                  </Button>

                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition pl-1 pr-2">
                    {/* Delete button */}
                    <Trash2
                      className="h-4 w-4 text-gray-500 hover:text-red-500 cursor-pointer"
                      onClick={() => {
                        if (confirm(`Delete workspace "${ws.name}"?`)) {
                          deleteWorkspace(ws.id);
                          toast({
                            title: "Workspace Deleted",
                            description: `${ws.name} has been removed.`,
                          });
                        }
                      }}
                    />
                  </div>
                </div>

                {/* Database folder view */}
                {ws.db_type && ws.db_type !== 'none' && (
                  <div className="pl-6 mt-[2px] mb-[4px] flex items-center justify-between group/db">
                    <div className="flex items-center gap-2 text-xs text-gray-300 overflow-hidden">
                      <div className="w-px h-3 bg-gray-600 ml-1"></div>
                      <div className="w-2 h-px bg-gray-600"></div>
                      <Database className={`h-3 w-3 shrink-0 ${ws.is_active ? 'text-blue-400' : 'text-gray-500'}`} />
                      <span className={`truncate ${!ws.is_active ? 'opacity-50 line-through' : ''}`}>
                        {ws.db_name || ws.db_type}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 opacity-0 group-hover/db:opacity-100 transition pr-2">
                      {/* Connect / Disconnect Toggle */}
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-6 w-6 p-0 hover:bg-white/10"
                        title={ws.is_active ? "Disconnect Database" : "Connect Database"}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleConnection(ws.id, !ws.is_active);
                        }}
                      >
                        {ws.is_active ? (
                          <Unplug className="h-3 w-3 text-red-400 cursor-pointer" />
                        ) : (
                          <Plug className="h-3 w-3 text-green-400 cursor-pointer" />
                        )}
                      </Button>

                      {/* Refresh schema - only available if active */}
                      {ws.is_active && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-6 w-6 p-0 hover:bg-white/10 cursor-pointer"
                          title="Refresh Schema"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRefreshSchema(ws.id);
                          }}
                          disabled={refreshingWorkspaceId === ws.id}
                        >
                          <RefreshCw 
                            className={`h-3 w-3 text-blue-400 ${refreshingWorkspaceId === ws.id ? 'animate-spin' : ''}`} 
                          />
                        </Button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}

            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start mt-2"
              onClick={() => setWorkspaceModalOpen(true)}
            >
              <PlusCircle className="h-4 w-4 mr-2" /> Create Workspace
            </Button>

            {currentWorkspace && (!currentWorkspace.db_type || currentWorkspace.db_type === 'none') && (
              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-start mt-1"
                onClick={() => setDbModalOpen(true)}
              >
                <Database className="h-4 w-4 mr-2" /> Connect Database
              </Button>
            )}
          </div>
        </div>

        {/* History */}
        <div className="mt-6">
          <h3 className="text-xs uppercase text-gray-400 mb-2">History</h3>
          <div className="space-y-1 max-h-48 overflow-y-auto">
            {history.filter((h) => h.workspaceId === currentWorkspace?.id).length > 0 ? (
              history
                .filter((h) => h.workspaceId === currentWorkspace?.id)
                .map((item) => (
                  <Button
                    key={item.id}
                    variant="ghost"
                    size="sm"
                    className={`w-full justify-start text-sm transition ${
                      selectedQuery?.id === item.id
                        ? "bg-purple-600/30 text-white"
                        : "text-gray-200 hover:text-white hover:bg-white/5"
                    }`}
                    onClick={() => onSelectQuery && onSelectQuery(item)}
                  >
                    {item.question || "Query"}
                  </Button>
                ))
            ) : (
              <p className="text-sm text-gray-500">History will be coming soon</p>
            )}
          </div>
        </div>

      </div>

      {/* Bottom Profile Section */}
      <div className="mt-auto border-t border-gray-800 p-4 space-y-2">
        <div className="flex items-center gap-2 text-sm text-gray-300">
          <User className="h-4 w-4" />
          <span className="truncate">
            {user?.username || user?.name || "User"}
          </span>
        </div>

        {/* <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start text-gray-300 hover:text-white"
          onClick={() => navigate("/profile")}
        >
          <Settings className="h-4 w-4 mr-2" />
          Profile
        </Button> */}

        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start text-red-400 hover:text-red-500"
          onClick={handleLogout}
        >
          <LogOut className="h-4 w-4 mr-2" />
          Logout
        </Button>
      </div>

      {/* Modals */}
      <WorkspaceModal
        open={workspaceModalOpen}
        onClose={() => setWorkspaceModalOpen(false)}
        onWorkspaceCreated={handleWorkspaceCreated}
      />

      <DatabaseConnectionModal
        open={dbModalOpen}
        onClose={() => setDbModalOpen(false)}
        onConnect={handleDbConnected}
      />

    </div>
  </Sidebar>
);

}
