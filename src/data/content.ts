/**
 * ALL SITE CONTENT LIVES HERE.
 * Every section reads from this file — edit it to update the site.
 */

export const profile = {
  firstName: 'SRIRAM',
  lastName: 'SANJAY',
  initials: 'SS',
  role: 'AI / ML & GENAI ENGINEER',
  city: 'HYDERABAD, IN',
  timeZone: 'Asia/Kolkata',
  timeZoneLabel: 'IST',
  tagline:
    'I build production-ready Machine Learning and Generative AI systems — RAG, agents and computer vision — from data to deployment.',
  availability: 'OPEN TO AI / ML & GENAI OPPORTUNITIES',
  portrait: '/me.jpg',
  email: '21.693sanjay@gmail.com',
  resume: '/Sriram_Sanjay_Resume.pdf', // file lives in /public; replace it there to update
  bookingLink: '', // optional Cal.com / Google Calendar link for the "LET'S BUILD" button
  contactNote: 'Open to AI / ML and Generative AI roles, ambitious products, and interesting problems.',
};

export const socials = [
  { label: 'GITHUB', href: 'https://github.com/sanjaypatel2889' },
  { label: 'LINKEDIN', href: 'https://www.linkedin.com/in/sanjaypatel2889' },
];

export const statement =
  'Machine Learning and Generative AI, end to end: data preparation, RAG and agentic pipelines, ' +
  'APIs, containers and cloud. Built to be reliable, scalable, and cost-efficient in production.';

export const stats = [
  { value: 19, suffix: '', label: 'public repositories' },
  { value: 10, suffix: '+', label: 'AI / ML projects built' },
  { value: 7, suffix: '', label: 'agents in one multi-agent system' },
  { value: 3, suffix: '', label: 'clouds · AWS, Azure, GCP' },
];

export interface Project {
  id: string;
  name: string;
  tag: string;
  award?: string;
  problem: string;
  metrics: string[];
  stack: string[];
  github?: string;
  live?: string;
}

/** Flagship work — shown as large stacking cards. */
export const projects: Project[] = [
  {
    id: 'kisanai',
    name: 'KisanAI',
    tag: 'Full-Stack GenAI',
    problem:
      'An AI farmer advisory platform with 6 intelligent modules: crop disease detection, market pricing, soil analysis, pest warning, weather forecasting and government scheme matching. Disease diagnosis combines fuzzy crop matching, multi-factor symptom scoring and Gemini 2.5 Flash vision.',
    metrics: ['6 AI modules', 'up to 99% diagnosis confidence', '34 pests tracked', '8 soil types · ICAR standards'],
    stack: ['React', 'Node.js', 'Express', 'SQLite', 'Gemini AI', 'Docker'],
    github: 'https://github.com/sanjaypatel2889/CROP-TO-DEVELOP',
    live: 'https://crop-to-develop.vercel.app',
  },
  {
    id: 'multi-agent',
    name: 'Multi AI Agent System',
    tag: 'Agentic AI · LLMOps',
    problem:
      'A ReAct (Reasoning + Acting) agent built with LangGraph and Groq that reasons in multiple steps and uses tools autonomously, with real-time web search through Tavily and support for Llama 3, Mixtral and Gemma.',
    metrics: ['sub-2s response latency', '3 LLMs supported', 'Jenkins CI/CD + SonarQube gates'],
    stack: ['LangGraph', 'LangChain', 'Groq', 'Tavily', 'FastAPI', 'Docker', 'AWS ECS'],
    github: 'https://github.com/sanjaypatel2889/MULTI-AI-AGENTS',
  },
  {
    id: 'enterprise-analyst',
    name: 'Enterprise AI Analyst',
    tag: 'Multi-Agent RAG',
    problem:
      'An autonomous business-analyst platform that answers complex questions about company data. A planner breaks down each query and hands it to specialised agents for retrieval, statistics, cross-dataset research, web search, memory and output validation.',
    metrics: ['7 specialised agents', 'critic agent with confidence scoring', 'web fallback when local data is thin'],
    stack: ['Python', 'Multi-Agent', 'RAG', 'ChromaDB', 'SQLite', 'Streamlit'],
    github: 'https://github.com/sanjaypatel2889/Enterprise-Ai-Analyst',
  },
  {
    id: 'road-segmentation',
    name: 'Road Segmentation',
    tag: 'Computer Vision',
    problem:
      'Binary semantic segmentation of road areas on 1,019 real-world images, comparing a CNN (U-Net + MobileNetV2) against a Transformer (SegFormer-B0) for the TilesView.ai surface-detection workflow.',
    metrics: ['92.7% IoU', '96.2% Dice score', '98.8% pixel accuracy'],
    stack: ['PyTorch', 'U-Net', 'MobileNetV2', 'SegFormer', 'Python'],
    github: 'https://github.com/sanjaypatel2889/AI-ML-Practical-Task-Image-Segmentation',
  },
  {
    id: 'resume-checker',
    name: 'Resume Relevance Checker',
    tag: 'NLP · LLM',
    problem:
      'Scores resumes against job descriptions with a hybrid pipeline: keyword hard-matching plus embedding-based semantic similarity, then an LLM explains missing skills, gives a verdict and suggests improvements.',
    metrics: ['0–100 interpretable score', 'PDF + DOCX parsing', 'deployed on Hugging Face'],
    stack: ['Python', 'LangChain', 'Embeddings', 'Streamlit', 'Hugging Face'],
    github: 'https://github.com/sanjaypatel2889/Automated-Resume-Relevance-Checker',
  },
];

/** Smaller projects — shown in the filterable grid. Filters are built from the categories used here. */
export const archive: { name: string; desc: string; lang: string; category: string; href: string }[] = [
  {
    name: 'RAGnosis AI',
    desc: 'Medical RAG chatbot with source citations and confidence scores, running fully on CPU',
    lang: 'LangChain · FAISS · Flan-T5',
    category: 'GenAI / RAG',
    href: 'https://github.com/sanjaypatel2889/Medical-RAG-Assistant',
  },
  {
    name: 'AniMind',
    desc: 'Anime recommendation system using RAG with semantic search and LLM summaries',
    lang: 'LangChain · ChromaDB · Groq',
    category: 'GenAI / RAG',
    href: 'https://github.com/sanjaypatel2889/AniMind-LLMOps',
  },
  {
    name: 'HCP AI CRM',
    desc: 'AI-first pharma CRM: a LangGraph + Groq agent with 5 tools turns chat into structured records',
    lang: 'React · FastAPI · LangGraph',
    category: 'GenAI / RAG',
    href: 'https://github.com/sanjaypatel2889/hcp-crm',
  },
  {
    name: 'LSTM Next Word',
    desc: "Next-word prediction trained on Shakespeare's Hamlet, with confidence scores",
    lang: 'TensorFlow · LSTM',
    category: 'Deep Learning',
    href: 'https://lstm-next-word-prediction.vercel.app',
  },
  {
    name: 'IMDB Sentiment',
    desc: 'Movie review sentiment analysis comparing Simple RNN and LSTM models',
    lang: 'TensorFlow · Keras',
    category: 'Deep Learning',
    href: 'https://github.com/sanjaypatel2889/Movie-Review-Sentiment-Analyzer',
  },
  {
    name: 'Lucky Biryani',
    desc: 'Restaurant platform with delivery, pickup, table booking and a rider app',
    lang: 'TypeScript · Next.js · Express',
    category: 'Full-Stack',
    href: 'https://lucky-biryani-web.vercel.app',
  },
  {
    name: 'E-Commerce Dashboard',
    desc: 'Sales dashboard over 9,994 transactions with 18 SQL business questions',
    lang: 'Python · SQL · Plotly',
    category: 'Data Analytics',
    href: 'https://github.com/sanjaypatel2889/Ecommerce-Sales-Dashboard',
  },
  {
    name: 'Myntra Fashion EDA',
    desc: 'Exploratory data analysis of the Myntra fashion clothing dataset',
    lang: 'Python · Pandas',
    category: 'Data Analytics',
    href: 'https://github.com/sanjaypatel2889/EDA-Myntra-Fashion-Dataset',
  },
];

export const experience = [
  {
    role: 'AI / ML Engineer',
    org: 'A3 Bees Innovations · TilesView.ai',
    date: 'AUG 2025 – PRESENT',
    points: [
      'Working on TilesView.ai, an AI tile-visualization SaaS that lets manufacturers, dealers and buyers preview tiles on walls and floors of real room photos.',
      'Computer vision and image-processing workflows for room surface detection and tile rendering: dataset preparation, model testing and output quality validation.',
      'Building and testing Python features and REST APIs for the visualization pipeline, and debugging issues reported from production.',
      'Agile delivery with product and engineering: sprints, daily stand-ups and Git code reviews.',
    ],
    stack: ['Python', 'Computer Vision', 'REST APIs', 'Git'],
  },
  {
    role: 'B.Tech, CSE (AI & ML)',
    org: 'Jyothishmathi College of Engineering & Technology',
    date: '2021 – 2025',
    points: ['Computer Science and Engineering with a specialisation in Artificial Intelligence and Machine Learning.'],
    stack: [],
  },
];

/** Full skill set from the resume, grouped the same way. */
export const skills = [
  {
    label: 'Generative AI & LLMOps',
    items: [
      'Prompt Engineering',
      'RAG (Traditional & Agentic)',
      'Embeddings',
      'LangChain',
      'LangGraph',
      'LangSmith',
      'LlamaIndex',
      'CrewAI',
      'LoRA & PEFT',
    ],
  },
  {
    label: 'LLMs & Vector Search',
    items: ['OpenAI GPT Models', 'Groq', 'Hugging Face Transformers', 'Pinecone Vector DB', 'ANN Indexing', 'Hybrid Retrieval'],
  },
  {
    label: 'Machine Learning & Deep Learning',
    items: ['CNNs', 'Transformers', 'Attention Mechanisms', 'Tokenization', 'PyTorch', 'TensorFlow', 'scikit-learn'],
  },
  {
    label: 'Programming & Backend',
    items: ['Python', 'SQL', 'FastAPI', 'Flask', 'REST APIs'],
  },
  {
    label: 'Data Analytics',
    items: ['EDA', 'NumPy', 'Pandas', 'Matplotlib', 'Seaborn', 'Advanced Statistics', 'SQL Joins & Subqueries', 'Power BI'],
  },
  {
    label: 'DevOps, Cloud & MLOps',
    items: ['Docker', 'Kubernetes (EKS, GKE)', 'AWS', 'Azure', 'GCP', 'GitHub Actions', 'Jenkins', 'Grafana', 'CI/CD', 'Monitoring'],
  },
];
