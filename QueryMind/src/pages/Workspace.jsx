import { useState } from "react";
import { motion } from "framer-motion";
import { SidebarProvider } from "@/components/ui/sidebar";
import WorkspaceSidebar from "@/components/workspace/WorkspaceSidebar";
import { ChatInterface } from "@/components/workspace/ChatInterface";
import { DatabaseConnectionModal } from "@/components/workspace/DatabaseConnectionModal.jsx";
import { Button } from "@/components/ui/button";
import { useWorkspace } from "@/context/WorkspaceContext.jsx";
import { toast } from "@/hooks/use-toast";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useAuth } from "@/context/AuthContext";


const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8000";

export default function Workspace() {
  const [selectedQuery, setSelectedQuery] = useState(null);
  const [dbModalOpen, setDbModalOpen] = useState(false);

  const { currentWorkspace, updateWorkspaceStatus } = useWorkspace();

  const { authenticatedFetch } = useAuth();

  // Database connection handler
  const handleDbConnected = async (config) => {
    if (!currentWorkspace) return;

    setDbModalOpen(false);
    updateWorkspaceStatus(currentWorkspace.id, "pending");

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
        updateWorkspaceStatus(currentWorkspace.id, "connected", {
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
    } catch (err) {
      updateWorkspaceStatus(currentWorkspace.id, "failed");
      toast({ 
        title: "Connection Failed", 
        description: err.message,
        variant: "destructive"
      });
    }
  };

  // Check if workspace has a successful database connection
  const hasValidConnection = currentWorkspace && currentWorkspace.db_type && currentWorkspace.db_type !== "none";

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
            {currentWorkspace ? (
              hasValidConnection ? (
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
              )
            ) : (
              <div className="flex flex-col items-center justify-center h-full space-y-3 text-gray-400">
                <p>Select or create a workspace to get started</p>
                <p className="text-sm">Use the sidebar to manage your workspaces</p>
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
