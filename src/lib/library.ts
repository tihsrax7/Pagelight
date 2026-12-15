/**
 * The Library: streams -> subjects -> lessons. Only names live here (Class 11 and 12, NCERT-style chapter names,
 * plus Class 10 for younger students). The short notes are written by AI when a lesson is opened.
 */
export type Subject = { id: string; name: string; lessons: string[] };
export type Stream = { id: string; name: string; full: string; subjects: string[] };

export const SUBJECTS: Record<string, Subject> = {
  physics: {
    id: "physics",
    name: "Physics",
    lessons: [
      "Units and measurement", "Motion in a straight line", "Laws of motion", "Work, energy and power", "Gravitation",
      "Thermodynamics", "Oscillations and waves", "Electric charges and fields", "Current electricity",
      "Moving charges and magnetism", "Electromagnetic induction", "Alternating current", "Ray optics and optical instruments",
      "Wave optics", "Dual nature of radiation and matter", "Atoms and nuclei", "Semiconductor electronics",
    ],
  },
  chemistry: {
    id: "chemistry",
    name: "Chemistry",
    lessons: [
      "Some basic concepts of chemistry", "Structure of atom", "Classification of elements and periodicity",
      "Chemical bonding and molecular structure", "Thermodynamics (chemistry)", "Equilibrium", "Redox reactions",
      "Organic chemistry: basic principles", "Hydrocarbons", "Solutions", "Electrochemistry", "Chemical kinetics",
      "The d- and f-block elements", "Coordination compounds", "Haloalkanes and haloarenes",
      "Alcohols, phenols and ethers", "Aldehydes, ketones and carboxylic acids", "Amines", "Biomolecules",
    ],
  },
  maths: {
    id: "maths",
    name: "Mathematics",
    lessons: [
      "Sets", "Relations and functions", "Trigonometric functions", "Complex numbers", "Permutations and combinations",
      "Binomial theorem", "Sequences and series", "Straight lines", "Conic sections", "Limits and derivatives",
      "Statistics", "Probability", "Matrices", "Determinants", "Continuity and differentiability",
      "Applications of derivatives", "Integrals", "Differential equations", "Vector algebra", "Three dimensional geometry",
      "Linear programming",
    ],
  },
  biology: {
    id: "biology",
    name: "Biology",
    lessons: [
      "The living world", "Biological classification", "Plant kingdom", "Animal kingdom", "Cell: the unit of life",
      "Cell cycle and cell division", "Photosynthesis in higher plants", "Respiration in plants", "Breathing and exchange of gases",
      "Body fluids and circulation", "Excretory products and their elimination", "Neural control and coordination",
      "Sexual reproduction in flowering plants", "Human reproduction", "Principles of inheritance and variation",
      "Molecular basis of inheritance", "Evolution", "Human health and disease", "Biotechnology: principles and processes",
      "Organisms and populations", "Ecosystem", "Biodiversity and conservation",
    ],
  },
  accountancy: {
    id: "accountancy",
    name: "Accountancy",
    lessons: [
      "Introduction to accounting", "Theory base of accounting", "Recording of transactions", "Bank reconciliation statement",
      "Trial balance and rectification of errors", "Depreciation, provisions and reserves", "Financial statements",
      "Accounting for partnership firms", "Admission of a partner", "Retirement and death of a partner",
      "Accounting for share capital", "Issue and redemption of debentures", "Analysis of financial statements", "Cash flow statement",
    ],
  },
  business: {
    id: "business",
    name: "Business Studies",
    lessons: [
      "Business, trade and commerce", "Forms of business organisation", "Private, public and global enterprises",
      "Business services", "Social responsibility of business", "Nature and significance of management",
      "Principles of management", "Planning", "Organising", "Staffing", "Directing", "Controlling", "Financial management",
      "Marketing", "Consumer protection",
    ],
  },
  economics: {
    id: "economics",
    name: "Economics",
    lessons: [
      "Introduction to microeconomics", "Theory of consumer behaviour", "Production and costs", "Perfect competition",
      "National income accounting", "Money and banking", "Determination of income and employment", "Government budget",
      "Balance of payments", "Indian economy on the eve of independence", "Liberalisation, privatisation and globalisation",
      "Poverty", "Human capital formation", "Employment", "Statistics for economics",
    ],
  },
  appliedMaths: {
    id: "appliedMaths",
    name: "Applied Mathematics",
    lessons: [
      "Numbers and quantification", "Algebra: matrices", "Calculus basics", "Probability distributions",
      "Index numbers and time series", "Financial mathematics: interest and annuities", "Linear programming",
    ],
  },
  history: {
    id: "history",
    name: "History",
    lessons: [
      "Writing and city life", "An empire across three continents", "Bricks, beads and bones (Harappan civilisation)",
      "Kings, farmers and towns", "Kinship, caste and class", "Thinkers, beliefs and buildings", "Through the eyes of travellers",
      "Bhakti and Sufi traditions", "An imperial capital: Vijayanagara", "Peasants, zamindars and the state",
      "Colonialism and the countryside", "Rebels and the Raj (1857)", "Mahatma Gandhi and the national movement",
      "Framing the Constitution",
    ],
  },
  geography: {
    id: "geography",
    name: "Geography",
    lessons: [
      "Geography as a discipline", "The origin and evolution of the earth", "Interior of the earth", "Landforms and their evolution",
      "Composition and structure of atmosphere", "Water (oceans)", "Biodiversity and conservation (geography)",
      "Population: distribution and growth", "Human settlements", "Primary activities", "Transport and communication",
      "Land resources and agriculture", "Water resources", "Mineral and energy resources", "Planning and sustainable development",
    ],
  },
  polsci: {
    id: "polsci",
    name: "Political Science",
    lessons: [
      "Constitution: why and how", "Rights in the Indian Constitution", "Election and representation", "Executive", "Legislature",
      "Judiciary", "Federalism", "Political theory: freedom, equality, justice", "The Cold War era", "The end of bipolarity",
      "Contemporary centres of power", "Challenges of nation building", "Era of one-party dominance", "India's external relations",
    ],
  },
  sociology: {
    id: "sociology",
    name: "Sociology",
    lessons: [
      "Sociology and society", "Terms, concepts and their use in sociology", "Understanding social institutions",
      "Culture and socialisation", "The demographic structure of Indian society", "Social institutions: continuity and change",
      "Patterns of social inequality and exclusion", "The challenges of cultural diversity", "Social change and development in India",
    ],
  },
  psychology: {
    id: "psychology",
    name: "Psychology",
    lessons: [
      "What is psychology?", "Human development", "Sensory, attentional and perceptual processes", "Learning",
      "Human memory", "Thinking", "Motivation and emotion", "Variations in psychological attributes", "Self and personality",
      "Meeting life challenges", "Psychological disorders", "Therapeutic approaches",
    ],
  },
  english: {
    id: "english",
    name: "English",
    lessons: [
      "Reading comprehension skills", "Note making and summarising", "Letter writing", "Article and report writing",
      "Poetry: figures of speech", "Debate and speech writing",
    ],
  },
  class10sci: {
    id: "class10sci",
    name: "Science",
    lessons: [
      "Chemical reactions and equations", "Acids, bases and salts", "Metals and non-metals", "Carbon and its compounds",
      "Life processes", "Control and coordination", "How organisms reproduce", "Heredity", "Light: reflection and refraction",
      "The human eye and the colourful world", "Electricity", "Magnetic effects of electric current", "Our environment",
    ],
  },
  class10maths: {
    id: "class10maths",
    name: "Mathematics",
    lessons: [
      "Real numbers", "Polynomials", "Pair of linear equations in two variables", "Quadratic equations", "Arithmetic progressions",
      "Triangles", "Coordinate geometry", "Introduction to trigonometry", "Circles", "Areas related to circles",
      "Surface areas and volumes", "Statistics", "Probability",
    ],
  },
  class10sst: {
    id: "class10sst",
    name: "Social Science",
    lessons: [
      "The rise of nationalism in Europe", "Nationalism in India", "Resources and development", "Water resources", "Agriculture",
      "Minerals and energy resources", "Power sharing", "Federalism (Class 10)", "Development", "Money and credit",
    ],
  },
};

export const STREAMS: Stream[] = [
  { id: "pcm", name: "PCM", full: "Physics, Chemistry, Maths", subjects: ["physics", "chemistry", "maths", "english"] },
  { id: "pcb", name: "PCB", full: "Physics, Chemistry, Biology", subjects: ["physics", "chemistry", "biology", "english"] },
  { id: "pcmb", name: "PCMB", full: "Physics, Chemistry, Maths, Biology", subjects: ["physics", "chemistry", "maths", "biology", "english"] },
  { id: "commerce", name: "Commerce", full: "Accounts, Business, Economics", subjects: ["accountancy", "business", "economics", "appliedMaths", "english"] },
  { id: "arts", name: "Arts", full: "Humanities", subjects: ["history", "geography", "polsci", "economics", "sociology", "psychology", "english"] },
  { id: "class10", name: "Class 10", full: "All Class 10 subjects", subjects: ["class10sci", "class10maths", "class10sst", "english"] },
];

export type Notes = {
  title: string;
  subject: string;
  notes: string[];
  keyTerms: { term: string; meaning: string }[];
  trap: { wrong: string; right: string } | null;
  quiz: { question: string; options: string[]; answer: number }[];
  diagramTip: string;
};
