import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import { useWorkspace } from "@/context/WorkspaceContext";

export default function WorkspaceWithDbModal({ open, onClose, onWorkspaceCreated }) {
  const [step, setStep] = useState(1); // Step 1: Workspace name, Step 2: Database connection
  const [workspaceName, setWorkspaceName] = useState("");
  const [dbType, setDbType] = useState("postgresql");
  const [host, setHost] = useState("localhost");
  const [port, setPort] = useState("5432");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [database, setDatabase] = useState("");
  const [loading, setLoading] = useState(false);
  const { createWorkspace, testConnection } = useWorkspace();

  const handleContinueToDb = () => {
    if (!workspaceName.trim()) {
      toast({ title: "Please enter a workspace name" });
      return;
    }
    setStep(2);
  };

  const handlePortChange = (value) => {
    if (value === "") {
      setPort("");
      return;
    }
    
    const num = parseInt(value);
    if (!isNaN(num) && num > 0 && num <= 65535) {
      setPort(value);
    }
  };

  const handleCreateWorkspace = async () => {
    if (!host || !database) {
      toast({ title: "Please fill in all required fields." });
      return;
    }

    if (dbType !== "sqlite" && !username) {
      toast({ title: "Username is required for this database type." });
      return;
    }

    setLoading(true);
    try {
      // First test the connection
      const connectionConfig = {
        host,
        port: port ? parseInt(port) : undefined,
        database,
        username,
        password,
      };

      // For SQLite, we only need the database path
      if (dbType === "sqlite") {
        connectionConfig.dbPath = database;
        delete connectionConfig.host;
        delete connectionConfig.port;
        delete connectionConfig.username;
        delete connectionConfig.password;
      }

      const testResult = await testConnection(dbType, connectionConfig);
      
      if (!testResult.success) {
        toast({
          title: "Connection Failed",
          description: testResult.error || "Failed to connect to database.",
          variant: "destructive",
        });
        return;
      }

      // Create workspace with database connection
      const result = await createWorkspace({
        name: workspaceName.trim(),
        dbType,
        connectionConfig,
      });

      if (result.success) {
        toast({
          title: "Workspace Created Successfully",
          description: `${workspaceName.trim()} has been created and connected to the database.`,
        });
        
        setWorkspaceName("");
        setStep(1);
        onClose();
      } else {
        throw new Error(result.error || "Failed to create workspace");
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setWorkspaceName("");
    setStep(1);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="glass-card sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {step === 1 ? "Create New Workspace" : "Connect Database"}
          </DialogTitle>
        </DialogHeader>

        {step === 1 ? (
          // Step 1: Workspace Name
          <div className="space-y-4 py-4">
            <Label htmlFor="workspace-name">Workspace Name</Label>
            <Input
              id="workspace-name"
              value={workspaceName}
              maxLength={20}
              onChange={(e) => setWorkspaceName(e.target.value)}
              placeholder="e.g. Sales Analytics"
              className="glass-card"
            />
          </div>
        ) : (
          // Step 2: Database Connection
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="dbType">Database Type</Label>
              <Select value={dbType} onValueChange={setDbType}>
                <SelectTrigger>
                  <SelectValue placeholder="Select database type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="postgresql">PostgreSQL</SelectItem>
                  <SelectItem value="mysql">MySQL</SelectItem>
                  <SelectItem value="sqlite">SQLite</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {dbType === "sqlite" ? (
              <div className="space-y-2">
                <Label htmlFor="database">Database File Path</Label>
                <Input
                  id="database"
                  placeholder="/path/to/database.db"
                  value={database}
                  onChange={(e) => setDatabase(e.target.value)}
                />
              </div>
            ) : (
              <>
                <div className="space-y-2">
                  <Label htmlFor="host">Host</Label>
                  <Input
                    id="host"
                    placeholder="localhost"
                    value={host}
                    onChange={(e) => setHost(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="port">Port (Optional)</Label>
                  <Input
                    id="port"
                    type="number"
                    placeholder={dbType === "postgresql" ? "5432" : dbType === "mysql" ? "3306" : ""}
                    value={port}
                    onChange={(e) => handlePortChange(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="database">Database Name</Label>
                  <Input
                    id="database"
                    placeholder="database_name"
                    value={database}
                    onChange={(e) => setDatabase(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="username">Username</Label>
                  <Input
                    id="username"
                    placeholder="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </>
            )}
          </div>
        )}

        <DialogFooter>
          {step === 1 ? (
            <>
              <Button variant="outline" onClick={handleClose}>
                Cancel
              </Button>
              <Button onClick={handleContinueToDb}>
                Continue
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" onClick={() => setStep(1)}>
                Back
              </Button>
              <Button onClick={handleCreateWorkspace} disabled={loading}>
                {loading ? "Creating..." : "Create Workspace"}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
