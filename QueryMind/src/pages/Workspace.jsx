import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import  WorkspaceSidebar  from "@/components/workspace/WorkspaceSidebar";
import { ChatInterface } from "@/components/workspace/ChatInterface";
import { getCurrentUser } from "@/lib/auth";
import { Database } from "lucide-react";

export default function Workspace(){
  const navigate = useNavigate();
  const [user, setUser] = useState(getCurrentUser());
  const [history, setHistory] = useState([]);
  const [selectedQuery, setSelectedQuery] = useState(null);

  useEffect(() => {
    if (!user) {
      navigate("/auth");
    }
  }, [user, navigate]);

  if (!user) return null;

  // Add new query to history
  const handleAddToHistory = ({ english, sql, db }) => {
  setHistory((prev) => [
    { id: Date.now(), english, sql, db },
    ...prev,
  ]);
};

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        {/* Sidebar with query history */}
        <WorkspaceSidebar 
          history={history} 
          onSelectQuery={setSelectedQuery} 
        />

        <div className="flex-1 flex flex-col">
          <motion.header
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="h-16 border-b border-border/50 flex items-center px-6 gap-4 glass-strong backdrop-blur-xl sticky top-0 z-10"
          >
            <SidebarTrigger />
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Database className="h-5 w-5 text-primary" />
              </div>
              <h1 className="font-bold text-xl gradient-text">QueryMind</h1>
            </div>
          </motion.header>

          <main className="flex-1 overflow-hidden">
            <ChatInterface 
              onNewQuery={handleAddToHistory} 
              initialQuery={selectedQuery}
            />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};
