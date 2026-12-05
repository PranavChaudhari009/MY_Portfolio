export interface ProjectTech {
  name: string;
  icon: string;
}

export interface Project {
  slug: string;
  id: string;
  category: string;
  title: string;
  image: string;
  problem: string;
  role: string;
  built: string[];
  result?: string;
  tech: ProjectTech[];
  liveUrl?: string | null;
  githubUrl: string;
  status?: "Live" | "Building";
}

export const PROJECTS: Project[] = [
  {
    slug: "ai-browser-tracker",
    id: "ai-browser-tracker",
    category: "Full Stack / AI",
    title: "AI Browser Tracker & Analytics Dashboard",
    image: "/images/ai-browser-tracker.png",
    problem:
      "Users lose track of their browsing history and can't easily query it with natural language.",
    role: "Full-stack developer — designed architecture, built backend API, implemented RAG pipeline, and created the dashboard UI.",
    built: [
      "Dual-engine query router that routes natural language to PostgreSQL (exact/date/count) or ChromaDB Vector RAG (semantic/topic), synthesized by Google Gemini AI.",
      "Real-time analytics dashboard: total visits, unique domains, hourly heatmap, browsing streaks, top websites bar chart, category pie chart, AI-generated insights.",
      "ChatGPT-inspired dark/light UI with persistent chat context and automatic SQL vs. Vector search routing.",
    ],
    result:
      "Enabled users to query months of browsing history in seconds instead of manual scrolling.",
    tech: [
      { name: "Python", icon: "/images/tech/python.svg" },
      { name: "FastAPI", icon: "/images/tech/fastapi.svg" },
      { name: "PostgreSQL", icon: "/images/tech/postgresql.svg" },
      { name: "ChromaDB", icon: "/images/tech/chromadb.svg" },
      { name: "Google Gemini AI", icon: "/images/tech/gemini.svg" },
      { name: "React", icon: "/images/tech/react.svg" },
      { name: "TailwindCSS", icon: "/images/tech/tailwindcss.svg" },
      { name: "Recharts", icon: "/images/tech/recharts.svg" },
    ],
    liveUrl: null,
    githubUrl: "https://github.com/PranavChaudhari009/BrowseTracker-AI-.git",
    status: "Building",
  },
  {
    slug: "predictlab",
    id: "predictlab",
    category: "Machine Learning",
    title: "PredictLab: End-to-End ML Platform",
    image: "/images/predictlab.png",
    problem:
      "Students and practitioners need a unified way to run classification, regression, NLP, and time-series experiments without juggling notebooks.",
    role: "Sole developer — built all model pipelines, evaluation logic, and the Streamlit interface.",
    built: [
      "Classification (Loan Approval), Regression (House Price), NLP Studio (Spam Detection, Sentiment, Fake News), Time Series (Apple Stock Direction).",
      "Unified Streamlit interface with real-time prediction forms and automatic best-model recommendation.",
      "Model persistence with Joblib; evaluation metrics computed per task type.",
    ],
    result: "Reduced experiment setup time from hours to minutes for coursework and prototyping.",
    tech: [
      { name: "Python", icon: "/images/tech/python.svg" },
      { name: "Scikit-learn", icon: "/images/tech/scikit-learn.svg" },
      { name: "Pandas", icon: "/images/tech/pandas.svg" },
      { name: "NumPy", icon: "/images/tech/numpy.svg" },
      { name: "Streamlit", icon: "/images/tech/streamlit.svg" },
      { name: "Joblib", icon: "/images/tech/joblib.svg" },
    ],
    liveUrl: "https://predictlab9.streamlit.app/",
    githubUrl: "https://github.com/PranavChaudhari009/Predict-LAB-.git",
    status: "Live",
  },
  {
    slug: "gamerhub-api",
    id: "gamerhub-api",
    category: "Backend",
    title: "GamerHUB API",
    image: "/images/gamerhub-api.png",
    problem:
      "Need a robust REST API for game discovery, reviews, and user management with proper authentication.",
    role: "Backend developer — built the complete REST API with authentication and documentation.",
    built: [
      "Game discovery endpoints",
      "Reviews, review likes and favorites",
      "Secure account management with JWT authentication",
    ],
    result: "A complete REST API with auto-generated Swagger docs.",
    tech: [
      { name: "Python", icon: "/images/tech/python.svg" },
      { name: "FastAPI", icon: "/images/tech/fastapi.svg" },
      { name: "PostgreSQL", icon: "/images/tech/postgresql.svg" },
      { name: "SQLAlchemy", icon: "/images/tech/sqlalchemy.svg" },
      { name: "JWT", icon: "/images/tech/jwt.svg" },
    ],
    liveUrl: null,
    githubUrl: "https://github.com/PranavChaudhari009/GamerHUB.git",
    status: "Building",
  },
];
