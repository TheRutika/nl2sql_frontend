import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";

import { Send, Sparkles, Database } from "lucide-react";
import { useWorkspace } from "@/context/WorkspaceContext.jsx";

export function ChatInterface() {
  const { currentWorkspace, addHistory } = useWorkspace();
  const [query, setQuery] = useState("");
  const [generatedSQL, setGeneratedSQL] = useState("");
  const [results, setResults] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = () => {
    if (!query.trim()) return;

    setIsGenerating(true);

    // Simulate AI generating SQL
    setTimeout(() => {
      const mockSQL = `SELECT * FROM users WHERE name LIKE '%${query}%'`;
      const mockResults = [
        { id: 1, name: "Alice", last_login: "2023-03-15" },
        { id: 2, name: "Bob", last_login: "2023-02-20" },
      ];

      setGeneratedSQL(mockSQL);
      setResults(mockResults);
      addHistory(query, mockSQL); // record to history
      setIsGenerating(false);
    }, 1000);
  };

  return (
    <div className="flex-1 flex flex-col gap-6 p-6">
      <Card className="glass-strong p-4">
        <Textarea
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Ask a question for ${currentWorkspace.name}`}
          className="glass border-gray-600 focus:border-purple-500"
        />
        <Button onClick={handleGenerate} className="mt-2">
          {isGenerating ? "Generating..." : <><Send className="mr-2" /> Generate SQL</>}
        </Button>
      </Card>

      {generatedSQL && (
        <Card className="glass-strong p-4">
          <div className="flex justify-between mb-2">
            <h3 className="font-semibold text-white">Generated SQL</h3>
            <span className="text-sm text-gray-400">{currentWorkspace.name}</span>
          </div>
          <pre className="bg-gray-900 p-3 rounded text-sm font-mono overflow-x-auto">{generatedSQL}</pre>
          {results.length > 0 && (
            <div className="mt-2 overflow-x-auto">
              <table className="min-w-full text-sm text-white">
                <thead>
                  <tr>
                    {Object.keys(results[0]).map((key) => (
                      <th key={key} className="px-2 py-1 text-left">{key}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {results.map((row) => (
                    <tr key={row.id} className="border-t border-gray-700">
                      {Object.values(row).map((val, i) => (
                        <td key={i} className="px-2 py-1">{val}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
