/**
 * ALL SITE CONTENT LIVES HERE.
 * Every section reads from this file — edit it to update the site.
 */

/** Public-folder URL that works at the site root and when the build is served from a sub-path. */
const asset = (file: string) => `${import.meta.env.BASE_URL}${file}`;

export const profile = {
  firstName: 'SRIRAM',
  lastName: 'SANJAY',
  initial: 'S',
  role: 'AI / ML & GENAI ENGINEER',
  roleLines: ['AI / ML &', 'GENAI ENGINEER'],
  city: 'Hyderabad, India',
  tagline:
    'I build production-ready Machine Learning and Generative AI systems — RAG, agents and computer vision — from data to deployment. AI/ML Engineer at TilesView.ai.',
  availability: 'Open to AI / ML & GenAI roles',
  portrait: asset('me-portrait.webp'), // colour cutout of me.jpg, upscaled + sharpened
  portraitFallback: asset('me.jpg'),
  email: '21.693sanjay@gmail.com',
  // file lives in /public; replace it there to update (VITE_RESUME_URL overrides it for preview builds)
  resume: (import.meta.env.VITE_RESUME_URL as string | undefined) ?? asset('Sriram_Sanjay_Resume.pdf'),
  contactNote: 'Open to AI/ML engineering roles, GenAI and agentic products, and LLM evaluation work.',
  year: 2026,
};

export const socials = [
  { label: 'GitHub', handle: 'sanjaypatel2889', href: 'https://github.com/sanjaypatel2889' },
  { label: 'LinkedIn', handle: 'in/sanjaypatel2889', href: 'https://www.linkedin.com/in/sanjaypatel2889' },
];

/** Small stats on the right edge of the hero. */
export const heroStats = [
  { value: '19', label: 'Public\nrepos' },
  { value: '07', label: 'Agents in\none system' },
  { value: "'25", label: 'B.Tech\nAI & ML' },
];

/** Numbers beside "WORK THAT SHIPS." */
export const workStats = [
  { value: '05', label: 'Flagship\nprojects' },
  { value: '10+', label: 'AI / ML\nbuilds' },
  { value: '92.7%', label: 'Best IoU\nscore' },
];

export const workIntro =
  'Production-minded AI: retrieval pipelines, multi-agent systems and vision models that run behind real APIs, in containers, on real clouds — not just in notebooks.';

export interface Project {
  id: string;
  name: string;
  tag: string;
  meta: string;
  summary: string;
  points: string[];
  stack: string[];
  github?: string;
  live?: string;
}

/** Flagship work — shown as the numbered project cards. */
export const projects: Project[] = [
  {
    id: 'kisanai',
    name: 'KisanAI',
    tag: 'Full-stack GenAI',
    meta: 'AI advisory platform',
    summary: 'An AI farmer advisory platform with 6 intelligent modules, from crop disease detection to government scheme matching.',
    points: [
      'Disease diagnosis with fuzzy crop matching, symptom scoring and Gemini 2.5 Flash vision — up to 99% confidence',
      'BUY / SELL / HOLD market signals from MSP, arrivals and seasonal price trends',
      'Pest early-warning risk model across 34 tracked pests; ICAR-standard soil analysis for 8 soil types',
    ],
    stack: ['React', 'Node.js', 'Express', 'SQLite', 'Gemini AI', 'Docker'],
    github: 'https://github.com/sanjaypatel2889/CROP-TO-DEVELOP',
    live: 'https://crop-to-develop.vercel.app',
  },
  {
    id: 'multi-agent',
    name: 'Multi AI Agent',
    tag: 'Agentic AI · LLMOps',
    meta: 'ReAct agent system',
    summary: 'A ReAct (Reasoning + Acting) agent on LangGraph and Groq that reasons in steps and uses tools on its own.',
    points: [
      'Real-time web search through Tavily with Llama 3, Mixtral and Gemma',
      'Sub-2-second responses on Groq inference',
      'Docker on AWS ECS Fargate with a Jenkins CI/CD pipeline and SonarQube quality gates',
    ],
    stack: ['LangGraph', 'LangChain', 'Groq', 'Tavily', 'FastAPI', 'AWS ECS'],
    github: 'https://github.com/sanjaypatel2889/MULTI-AI-AGENTS',
  },
  {
    id: 'enterprise-analyst',
    name: 'Enterprise AI Analyst',
    tag: 'Multi-agent RAG',
    meta: 'Autonomous analyst',
    summary: 'An autonomous business-analyst platform: a planner splits each question across specialised agents.',
    points: [
      '7 agents for retrieval, statistics, cross-dataset research, web search, memory and validation',
      'Critic agent scores confidence before an answer is returned',
      'Falls back to the web when local data is thin',
    ],
    stack: ['Python', 'Multi-agent', 'RAG', 'ChromaDB', 'SQLite', 'Streamlit'],
    github: 'https://github.com/sanjaypatel2889/Enterprise-Ai-Analyst',
  },
  {
    id: 'road-segmentation',
    name: 'Road Segmentation',
    tag: 'Computer vision',
    meta: 'TilesView.ai R&D',
    summary: 'Binary semantic segmentation of road surfaces on 1,019 real-world images, CNN vs Transformer.',
    points: [
      'U-Net + MobileNetV2 compared against SegFormer-B0',
      '92.7% IoU, 96.2% Dice and 98.8% pixel accuracy',
      'Built for the TilesView.ai surface-detection workflow',
    ],
    stack: ['PyTorch', 'U-Net', 'MobileNetV2', 'SegFormer'],
    github: 'https://github.com/sanjaypatel2889/AI-ML-Practical-Task-Image-Segmentation',
  },
  {
    id: 'resume-checker',
    name: 'Resume Relevance',
    tag: 'NLP · LLM',
    meta: 'Hybrid scoring',
    summary: 'Scores resumes against job descriptions with keyword matching plus embedding similarity, then explains the gaps.',
    points: [
      'Interpretable 0–100 relevance score',
      'LLM feedback on missing skills, a verdict and improvements',
      'PDF + DOCX parsing, deployed on Hugging Face',
    ],
    stack: ['Python', 'LangChain', 'Embeddings', 'Streamlit', 'Hugging Face'],
    github: 'https://github.com/sanjaypatel2889/Automated-Resume-Relevance-Checker',
  },
];

/** Smaller projects — shown as a compact list. */
export const archive: { name: string; desc: string; lang: string; category: string; href: string }[] = [
  {
    name: 'RAGnosis AI',
    desc: 'Medical RAG chatbot with citations and confidence scores, fully on CPU',
    lang: 'LangChain · FAISS · Flan-T5',
    category: 'GenAI / RAG',
    href: 'https://github.com/sanjaypatel2889/Medical-RAG-Assistant',
  },
  {
    name: 'AniMind',
    desc: 'Anime recommendations with RAG, semantic search and LLM summaries',
    lang: 'LangChain · ChromaDB · Groq',
    category: 'GenAI / RAG',
    href: 'https://github.com/sanjaypatel2889/AniMind-LLMOps',
  },
  {
    name: 'HCP AI CRM',
    desc: 'Pharma CRM where a LangGraph + Groq agent turns chat into records',
    lang: 'React · FastAPI · LangGraph',
    category: 'Agents',
    href: 'https://github.com/sanjaypatel2889/hcp-crm',
  },
  {
    name: 'LSTM Next Word',
    desc: "Next-word prediction trained on Shakespeare's Hamlet",
    lang: 'TensorFlow · LSTM',
    category: 'Deep learning',
    href: 'https://lstm-next-word-prediction.vercel.app',
  },
  {
    name: 'IMDB Sentiment',
    desc: 'Review sentiment with Simple RNN vs LSTM',
    lang: 'TensorFlow · Keras',
    category: 'Deep learning',
    href: 'https://github.com/sanjaypatel2889/Movie-Review-Sentiment-Analyzer',
  },
  {
    name: 'Lucky Biryani',
    desc: 'Restaurant platform: delivery, pickup, table booking and a rider app',
    lang: 'TypeScript · Next.js · Express',
    category: 'Full-stack',
    href: 'https://lucky-biryani-web.vercel.app',
  },
  {
    name: 'E-Commerce Dashboard',
    desc: 'Sales dashboard over 9,994 transactions and 18 SQL business questions',
    lang: 'Python · SQL · Plotly',
    category: 'Analytics',
    href: 'https://github.com/sanjaypatel2889/Ecommerce-Sales-Dashboard',
  },
];

/** The stack marquee in "BUILT FAST. SHIPPED REAL." */
export const stackRow = [
  'Python',
  'PyTorch',
  'LangGraph',
  'LangChain',
  'FastAPI',
  'Docker',
  'AWS',
  'Hugging Face',
  'Pinecone',
  'Groq',
  'TensorFlow',
  'Kubernetes',
];

export const timeline = [
  {
    role: 'AI / ML Engineer',
    org: 'A3 Bees Innovations · TilesView.ai',
    detail: 'Computer vision for room surface detection and tile rendering; Python features and REST APIs; production debugging.',
    date: '2025 — Now',
  },
  {
    role: 'B.Tech · CSE (AI & ML)',
    org: 'Jyothishmathi College of Engineering & Technology',
    detail: 'Computer Science and Engineering with a specialisation in Artificial Intelligence and Machine Learning.',
    date: '2021 — 2025',
  },
  {
    role: 'Independent builder',
    org: 'GenAI, agents & computer vision',
    detail: '19 public repositories: RAG assistants, multi-agent systems, segmentation models and full-stack AI apps.',
    date: 'Ongoing',
  },
];

export const bigStat = {
  value: '07',
  label: 'specialised agents orchestrated in one multi-agent RAG system, with a critic that checks every answer.',
};

export const about = {
  intro: [
    "I'm an AI/ML engineer from Hyderabad working on TilesView.ai, an AI tile-visualisation SaaS, where I build computer-vision workflows and the Python APIs behind them.",
    'Most days that means RAG and agent pipelines with LangChain and LangGraph, vision models in PyTorch, FastAPI services in Docker, and deployments on AWS, Azure or GCP — measured, monitored and cost-aware.',
  ],
  education: { title: 'B.Tech · CSE (AI & ML)', detail: 'Jyothishmathi College · 2021 – 2025' },
  skillRows: [
    { label: 'GenAI', value: 'RAG, LangChain, LangGraph, LlamaIndex, CrewAI, LoRA/PEFT' },
    { label: 'LLMs', value: 'OpenAI GPT, Groq, Hugging Face, Pinecone, hybrid retrieval' },
    { label: 'ML / DL', value: 'PyTorch, TensorFlow, scikit-learn, CNNs, Transformers' },
    { label: 'Backend', value: 'Python, SQL, FastAPI, Flask, REST APIs' },
    { label: 'Cloud', value: 'Docker, Kubernetes, AWS, Azure, GCP, CI/CD' },
    { label: 'Data', value: 'Pandas, NumPy, statistics, Power BI' },
  ],
  howIWork: [
    { title: 'Data before models', body: 'Clean data and a clear metric first. The model is the easy part.' },
    { title: 'Measure everything', body: 'IoU, Dice, latency, confidence — if it is not measured, it is not done.' },
    { title: 'Ship, then iterate', body: 'Docker, CI/CD and a live URL early; refine with real feedback.' },
    { title: 'Keep learning', body: 'Agents, RAG and LLMOps move every week. I build to keep up.' },
  ],
  quote: 'Ship the model. Then build the eval that proves it won’t silently drift.',
};
