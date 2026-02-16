import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  Database,
  Sparkles,
  Zap,
  Shield,
  ArrowRight,
  Code2,
  Brain,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth";

const Index = () => {
  const navigate = useNavigate();
  const user = getCurrentUser();

  const handleStart = () => {
    if (user) {
      navigate("/workspace");
    } else {
      navigate("/auth");
    }
  };

  const features = [
    {
      icon: Sparkles,
      title: "Natural Language to SQL",
      description:
        "Convert plain English queries into structured SQL commands instantly.",
    },
    {
      icon: Zap,
      title: "Multi-Database Support",
      description:
        "Compatible with MySQL, PostgreSQL, SQLite and scalable database systems.",
    },
    {
      icon: Shield,
      title: "Query Validation",
      description:
        "Prevents unsafe or destructive queries using built-in validation logic.",
    },
    {
      icon: Code2,
      title: "Smart Suggestions",
      description:
        "Provides contextual query recommendations to improve efficiency.",
    },
    {
      icon: Brain,
      title: "AI-Assisted Optimization",
      description:
        "Enhances query structure and suggests performance improvements.",
    },
    {
      icon: Database,
      title: "Workspace-Based History",
      description:
        "Maintain structured query history across multiple workspaces.",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 relative overflow-hidden">

      {/* Background Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-primary/20 blur-3xl"
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 8, repeat: Infinity }}
        />
      </div>

      <div className="text-center max-w-6xl relative z-10">

        {/* Logo */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-3 mb-6"
        >
          <div className="p-4 rounded-2xl glass-strong glow">
            <Database className="h-14 w-14 text-primary" />
          </div>
        </motion.div>

        {/* Title */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-6 text-6xl md:text-7xl font-extrabold gradient-text"
        >
          QueryMind
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-xl md:text-2xl text-muted-foreground mb-12 max-w-3xl mx-auto"
        >
          An AI-powered Natural Language to SQL Translation System 
          designed for efficient database interaction and query management.
        </motion.p>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mb-16"
        >
          <Button
            onClick={handleStart}
            className="px-8 py-6 text-lg font-semibold rounded-xl glow group"
          >
            {user ? "Go to Workspace" : "Get Started"}
            <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
          </Button>
        </motion.div>

        {/* Features */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto"
        >
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              whileHover={{ scale: 1.03 }}
              transition={{ duration: 0.3 }}
              className="glass p-6 rounded-2xl border border-border/50 hover:border-primary/50 transition-all"
            >
              <div className="p-3 rounded-xl bg-primary/10 w-fit mb-4">
                <feature.icon className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">
                {feature.title}
              </h3>
              <p className="text-sm text-muted-foreground">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </motion.div>

        {/* Footer CTA */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="mt-16 text-muted-foreground"
        >
          Developed as a structured AI-assisted database query management system.
        </motion.p>

      </div>
    </div>
  );
};

export default Index;
