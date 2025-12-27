export interface Project {
  id: string;
  title: string;
  description: string;
  technologies: string[];
  link?: string;
  github?: string;
  year: number;
}

export const projects: Project[] = [
  {
    id: "1",
    title: "Sample Project 1",
    description: "A brief description of your project. What problem does it solve? What technologies did you use?",
    technologies: ["React", "TypeScript", "Next.js"],
    link: "https://example.com",
    github: "https://github.com/username/project",
    year: 2024,
  },
  {
    id: "2",
    title: "Sample Project 2",
    description: "Another project description. Keep it concise and impactful.",
    technologies: ["Python", "Django", "PostgreSQL"],
    year: 2023,
  },
  // Add more projects here
];

