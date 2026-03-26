import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { Sidebar } from "@/components/ui/sidebar";
import { Settings, LogOut, User } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser} from "@/lib/auth"; // adjust if needed



import {
  Database,
  PlusCircle,
  CheckCircle,
  XCircle,
  Clock,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useWorkspace } from "@/context/WorkspaceContext.jsx";
import WorkspaceModal from "@/components/workspace/WorkspaceModal.jsx";
import { DatabaseConnectionModal } from "@/components/workspace/DatabaseConnectionModal.jsx";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8000";

// Calls the local Express API to connect and extract schema.
const connectToDB = async (workspaceId, config) => {
  const res = await fetch(`${API_BASE}/api/workspaces/connect`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ workspaceId, ...config }),
  });

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.error || "Failed to connect database");
  }
  return data;
};

export default function WorkspaceSidebar({selectedQuery, onSelectQuery }) {
  const navigate = useNavigate();
  const user = getCurrentUser();

  const {
    workspaces,
    currentWorkspace,
    setCurrentWorkspace,
    addWorkspace,
    updateWorkspaceStatus,
    deleteWorkspace,
    history 
  } = useWorkspace();

  const [workspaceModalOpen, setWorkspaceModalOpen] = useState(false);
  const [dbModalOpen, setDbModalOpen] = useState(false);
  const [pendingWorkspaceId, setPendingWorkspaceId] = useState(null);

  // Workspace created
  const handleWorkspaceCreated = (newWorkspace) => {
    addWorkspace(newWorkspace);
    setPendingWorkspaceId(newWorkspace.id);
    setDbModalOpen(true);
  };

  // DB connected
  const handleDbConnected = async (config) => {
    if (!pendingWorkspaceId) return;

    setDbModalOpen(false);
    updateWorkspaceStatus(pendingWorkspaceId, "pending"); // show pending while connecting

    try {
      const connected = await connectToDB(pendingWorkspaceId, config);
      const { password, ...safeConfig } = config;

      updateWorkspaceStatus(pendingWorkspaceId, "connected", { dbConfig: safeConfig, schemaPreview: connected?.schemaPreview || "" });
      toast({
        title: "Connected!",
        description: `Workspace is now ready.`,
      });
      return true;
    } catch (err) {
      updateWorkspaceStatus(pendingWorkspaceId, "failed");
      toast({ title: "Connection Failed", description: err.message });
      return false;
    } finally {
      setPendingWorkspaceId(null);
    }
  };

  const getStatusIcon = (status) => {
    if (status === "connected") return <CheckCircle className="h-4 w-4 text-green-500" />;
    if (status === "failed") return <XCircle className="h-4 w-4 text-red-500" />;
    return <Clock className="h-4 w-4 text-yellow-500" />;
  };

  const handleLogout = () => {
  localStorage.removeItem("user"); // or token
  toast({
    title: "Logged out successfully",
  });
  navigate("/auth");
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
              <div key={ws.id} className="flex items-center justify-between group">
                <Button
                  variant="ghost"
                  size="sm"
                  className={`flex-1 justify-start ${
                    currentWorkspace?.id === ws.id ? "bg-purple-600/20" : ""
                  }`}
                  onClick={() => setCurrentWorkspace(ws)}
                >
                  <div className="flex items-center gap-2">
                    {getStatusIcon(ws.status)}
                    {ws.name}
                  </div>
                </Button>

                <Trash2
                  className="h-4 w-4 text-gray-500 hover:text-red-500 cursor-pointer opacity-0 group-hover:opacity-100 transition"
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
            ))}

            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start mt-2"
              onClick={() => setWorkspaceModalOpen(true)}
            >
              <PlusCircle className="h-4 w-4 mr-2" /> Create Workspace
            </Button>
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
            {user?.name || "User"}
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
