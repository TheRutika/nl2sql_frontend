import React, { useState } from "react";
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

export function DatabaseConnectionModal({ open, onClose, onConnect }) {
  const [dbType, setDbType] = useState("postgresql");
  const [host, setHost] = useState("localhost");
  const [port, setPort] = useState("5432");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [database, setDatabase] = useState("");
  const [loading, setLoading] = useState(false);
  const { testConnection } = useWorkspace();

  const handleTestConnection = async () => {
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

      const result = await testConnection(dbType, connectionConfig);
      
      if (result.success) {
        toast({
          title: "Connection Successful",
          description: `Successfully connected to ${dbType.toUpperCase()} database.`,
        });
        
        // Call onConnect with the connection details
        if (onConnect) {
          await onConnect({
            dbType,
            connectionConfig,
          });
        }
        
        onClose();
      } else {
        toast({
          title: "Connection Failed",
          description: result.error || "Failed to connect to database.",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Connection Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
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

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Connect to Database</DialogTitle>
        </DialogHeader>
        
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

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleTestConnection} disabled={loading}>
            {loading ? "Testing..." : "Test Connection"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
