import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
import { AuthProvider } from "./context/AuthContext.jsx"; // import auth context
import { WorkspaceProvider } from "./context/WorkspaceContext.jsx"; // import workspace context

createRoot(document.getElementById("root")).render(
  <AuthProvider>
    <WorkspaceProvider>
      <App />
    </WorkspaceProvider>
  </AuthProvider>
);
