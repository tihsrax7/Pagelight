/** Subjects and lessons for the Library. Only names here: the short notes are written by AI when a lesson is opened. */
export type Subject = { id: string; name: string; lessons: string[] };

export const LIBRARY: Subject[] = [
  {
    id: "biology",
    name: "Biology",
    lessons: ["Life processes", "Control and coordination", "How organisms reproduce", "Heredity", "Our environment"],
  },
  {
    id: "physics",
    name: "Physics",
    lessons: ["Reflection and refraction of light", "The human eye", "Electricity", "Magnetic effects of electric current"],
  },
  {
    id: "chemistry",
    name: "Chemistry",
    lessons: ["Chemical reactions and equations", "Acids, bases and salts", "Metals and non-metals", "Carbon and its compounds"],
  },
  {
    id: "geography",
    name: "Geography",
    lessons: ["Resources and development", "Water resources", "Agriculture", "Minerals and energy resources"],
  },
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
