import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { SidebarProvider } from "@/components/ui/sidebar";
import WorkspaceSidebar from "@/components/workspace/WorkspaceSidebar";
import { ChatInterface } from "@/components/workspace/ChatInterface";
import { getCurrentUser } from "@/lib/auth";
import { DatabaseConnectionModal } from "@/components/workspace/DatabaseConnectionModal.jsx";
import { Button } from "@/components/ui/button";
import { useWorkspace } from "@/context/WorkspaceContext.jsx";
import { toast } from "@/hooks/use-toast";
import { SidebarTrigger } from "@/components/ui/sidebar";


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

export default function Workspace() {
  const navigate = useNavigate();
  const [user, setUser] = useState(getCurrentUser());
  // const [history, setHistory] = useState([]);
  const [selectedQuery, setSelectedQuery] = useState(null);
  const [dbModalOpen, setDbModalOpen] = useState(false);

  const { currentWorkspace, updateWorkspaceStatus } = useWorkspace();

  useEffect(() => {
    if (!user) navigate("/auth");
  }, [user, navigate]);

  if (!user) return null;

  // Add query to history
  // const handleAddToHistory = ({ english, sql, db }) => {
  //   setHistory((prev) => [{ id: Date.now(), english, sql, db }, ...prev]);
  // };

  // Called when user clicks "Connect Database"
  const handleDbConnected = async (config) => {
    if (!currentWorkspace) return;

    setDbModalOpen(false);
    // Show pending status while connecting
    updateWorkspaceStatus(currentWorkspace.id, "pending");

    try {
      const connected = await connectToDB(currentWorkspace.id, config);
      const { password, ...safeConfig } = config;

      // Update workspace to connected
      updateWorkspaceStatus(currentWorkspace.id, "connected", {
        dbConfig: safeConfig,
        schemaPreview: connected?.schemaPreview || "",
      });

      toast({
        title: "Connected!",
        description: `${currentWorkspace.name} is now ready.`,
      });
      return true;
    } catch (err) {
      updateWorkspaceStatus(currentWorkspace.id, "failed");
      toast({ title: "Connection Failed", description: err.message });
      return false;
    }
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <WorkspaceSidebar 
        selectedQuery={selectedQuery}
        onSelectQuery={(item) => setSelectedQuery(item)}
        />

        <div className="flex-1 flex flex-col">
          <motion.header className="flex items-center justify-between p-4 border-b">
            <div className="flex items-center gap-3">
              <SidebarTrigger />
              <h1 className="text-lg font-semibold">Workspace</h1>
            </div>
          </motion.header>


          <main className="flex-1 overflow-hidden p-4">
            {currentWorkspace?.status === "connected" ? (
              <ChatInterface
                initialQuery={selectedQuery}
              />
            ) : (
              <div className="flex flex-col items-center justify-center h-full space-y-3 text-gray-400">
                <p>Workspace not connected to a database</p>
                <Button
                  onClick={() => setDbModalOpen(true)}
                  className="bg-primary hover:bg-primary/90"
                >
                  Connect Database
                </Button>
              </div>
            )}
          </main>

          {/* Database Connection Modal */}
          <DatabaseConnectionModal
            open={dbModalOpen}
            onClose={() => setDbModalOpen(false)}
            onConnect={handleDbConnected}
          />
        </div>
      </div>
    </SidebarProvider>
  );
}
