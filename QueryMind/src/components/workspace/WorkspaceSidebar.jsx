import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Database, PlusCircle, Settings, LogOut, CheckCircle, XCircle, Clock } from "lucide-react";
import { toast } from "@/hooks/use-toast"; 
import { useWorkspace } from "@/context/WorkspaceContext.jsx";

export default function WorkspaceSidebar() {
  const navigate = useNavigate();
  const { workspaces, currentWorkspace, setCurrentWorkspace, history } = useWorkspace();

  const handleSignOut = () => {
    localStorage.removeItem("token");
    sessionStorage.removeItem("user");
    toast({
      title: "Signed Out",
      description: "You have successfully signed out.",
      duration: 2000,
    });
    setTimeout(() => navigate("/auth", { replace: true }), 300);
  };

  const handleSelectWorkspace = (ws) => setCurrentWorkspace(ws);

  const getStatusIcon = (status) => {
    if (status === "connected") return <CheckCircle className="h-4 w-4 text-green-500" />;
    if (status === "failed") return <XCircle className="h-4 w-4 text-red-500" />;
    return <Clock className="h-4 w-4 text-yellow-500" />;
  };

  return (
    <div className="h-full w-64 border-r bg-[#0F0F10] flex flex-col shadow-md text-white">
      {/* Header */}
      <div className="p-4 border-b border-gray-800 font-bold text-lg flex items-center gap-2 text-purple-400">
        <Database className="h-5 w-5" /> QueryMind
      </div>

      {/* Workspaces */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div>
          <h3 className="text-xs uppercase text-gray-400 mb-2">Workspaces</h3>
          <div className="space-y-1">
            {workspaces.map((ws) => (
              <Button
                key={ws.id}
                variant="ghost"
                size="sm"
                className={`w-full justify-between ${currentWorkspace.id === ws.id ? "bg-purple-600/20" : ""}`}
                onClick={() => handleSelectWorkspace(ws)}
              >
                <div className="flex items-center gap-2">
                  <Database className="h-4 w-4 text-gray-400" />
                  {ws.name}
                </div>
                {getStatusIcon(ws.status)}
              </Button>
            ))}
          </div>
        </div>

        <Button variant="ghost" size="sm" className="w-full justify-start" onClick={() => navigate("/workspaces/create")}>
          <PlusCircle className="h-4 w-4 mr-2" /> Create Workspace
        </Button>

        {/* History */}
        <div className="mt-6">
          <h3 className="text-xs uppercase text-gray-400 mb-2">History</h3>
          <div className="space-y-1 max-h-48 overflow-y-auto">
            {history.length > 0 ? (
              history.map((item) => (
                <Button
                  key={item.id}
                  variant="ghost"
                  size="sm"
                  className="w-full justify-start text-sm text-gray-200 hover:text-white"
                >
                  {item.question}
                </Button>
              ))
            ) : (
              <p className="text-sm text-gray-500">No history yet</p>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-gray-800 p-4 space-y-2">
        <Button variant="ghost" size="sm" className="w-full justify-start">
          <Settings className="h-4 w-4 mr-2" /> Settings
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start text-red-500 hover:text-red-600"
          onClick={handleSignOut}
        >
          <LogOut className="h-4 w-4 mr-2" /> Sign Out
        </Button>
      </div>
    </div>
  );
}
