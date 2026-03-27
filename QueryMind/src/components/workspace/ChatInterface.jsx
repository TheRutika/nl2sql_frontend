import { useState } from "react";
import { useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Send, Copy, Check } from "lucide-react";
import { useWorkspace } from "@/context/WorkspaceContext.jsx";
import { toast } from "@/hooks/use-toast";
import { useAuth } from "@/context/AuthContext";

export function ChatInterface({ initialQuery }) {
  const { currentWorkspace, addHistory } = useWorkspace();
  const { authenticatedFetch } = useAuth();
  const [query, setQuery] = useState("");
  const [generatedSQL, setGeneratedSQL] = useState("");
  const [results, setResults] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedSQL, setEditedSQL] = useState("");
  const [copiedSQL, setCopiedSQL] = useState("");


  const formatSQL = (sql) => {
    return sql
      .replace(/\b(FROM|WHERE|SELECT|AND|OR|ORDER BY|GROUP BY|LIMIT|INSERT INTO|VALUES|UPDATE|SET|DELETE)\b/gi, "\n$1")
      .replace(/,/g, ",\n");
  };

  const handleCopySQL = async (sqlToCopy) => {
    try {
      await navigator.clipboard.writeText(sqlToCopy);
      setCopiedSQL(sqlToCopy);
      toast({
        title: "SQL Copied!",
        description: "SQL query copied to clipboard successfully.",
      });
      // Reset copied state after 2 seconds
      setTimeout(() => setCopiedSQL(""), 2000);
    } catch (err) {
      toast({
        title: "Copy Failed",
        description: "Failed to copy SQL to clipboard.",
        variant: "destructive",
      });
    }
  };

  const handleGenerate = async () => {
    if (!query.trim()) return;
    if (!currentWorkspace) {
      toast({ title: "No workspace selected" });
      return;
    }

    const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8000";

    setIsGenerating(true);
    setResults([]);

    try {
      const res = await authenticatedFetch(
        `${API_BASE}/api/workspaces/${currentWorkspace.id}/generate-sql`,
        {
          method: "POST",
          body: JSON.stringify({ question: query }),
        }
      );

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(data?.error || "Failed to generate SQL");
      }

      const sql = data?.sql;
      if (!sql) {
        throw new Error("AI service returned empty SQL");
      }

      setGeneratedSQL(sql);
      setEditedSQL(sql);
      addHistory(query, sql); // record to history
    } catch (err) {
      toast({ title: "SQL generation failed", description: err.message });
    } finally {
      setIsGenerating(false);
    }
  };

  useEffect(() => {
  if (initialQuery) {
    setQuery(initialQuery.question);
    setGeneratedSQL(initialQuery.sql);
    setResults([]); // optional clear results
  }
}, [initialQuery]);


  // Loading skeleton component
  const SQLLoadingSkeleton = () => (
    <Card className="glass-strong p-4 flex flex-col gap-4">
      <div className="flex justify-between items-center">
        <h3 className="font-semibold text-white text-lg">Generating SQL...</h3>
        <div className="flex gap-2">
          <Skeleton className="h-8 w-16" />
          <Skeleton className="h-8 w-16" />
        </div>
      </div>
      <div className="space-y-2">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>
    </Card>
  );

  return (
    <div className="flex-1 flex flex-col gap-6 p-6">
      {/* Query Input */}
      <Card className="glass-strong p-4">
        <Textarea
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Ask a question for ${currentWorkspace.name}`}
          className="glass border-gray-600 focus:border-purple-500"
        />
        <Button onClick={handleGenerate}  className="mt-2 w-auto px-4">
          {isGenerating ? "Generating..." : <><Send className="mr-2" /> Generate SQL</>}
        </Button>
      </Card>

      {/* Generated SQL and Results */}
      {isGenerating ? (
        <SQLLoadingSkeleton />
      ) : generatedSQL ? (
  <Card className="glass-strong p-4 flex flex-col gap-4">
    <div className="flex justify-between items-center">
      <h3 className="font-semibold text-white text-lg">Generated SQL</h3>

      <div className="flex gap-2">
        {/* Copy Button */}
        <Button
          size="sm"
          variant="outline"
          onClick={() => handleCopySQL(isEditing ? editedSQL : generatedSQL)}
          className="flex items-center gap-1"
        >
          {copiedSQL === (isEditing ? editedSQL : generatedSQL) ? (
            <>
              <Check className="h-3 w-3" />
              Copied!
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              Copy
            </>
          )}
        </Button>

        {!isEditing ? (
          <Button
            size="sm"
            variant="outline"
            onClick={() => setIsEditing(true)}
          >
            Edit
          </Button>
        ) : (
          <>
            <Button
              size="sm"
              onClick={() => {
                setGeneratedSQL(editedSQL);
                setIsEditing(false);
              }}
            >
              Save
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setEditedSQL(generatedSQL);
                setIsEditing(false);
              }}
            >
              Cancel
            </Button>
          </>
        )}
      </div>
    </div>

    {/* SQL Display OR Edit Mode */}
    {!isEditing ? (
      <pre className="bg-gray-900 p-3 rounded text-sm font-mono overflow-x-auto whitespace-pre-wrap">
        {formatSQL(generatedSQL)}
      </pre>
    ) : (
      <Textarea
        value={editedSQL}
        onChange={(e) => setEditedSQL(e.target.value)}
        className="bg-gray-900 font-mono text-sm"
      />
    )}

    {/* Results Table */}
    {results.length > 0 && (
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm text-white border-collapse">
          <thead className="bg-gray-800">
            <tr>
              {Object.keys(results[0]).map((key) => (
                <th key={key} className="px-3 py-2 text-left text-gray-300">
                  {key}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-700">
            {results.map((row) => (
              <tr key={row.id}>
                {Object.values(row).map((val, i) => (
                  <td key={i} className="px-3 py-2">
                    {val}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
  </Card>
      ) : null}
    </div>
  );
}
