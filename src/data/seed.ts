/** Everything the site knows about Reza. Edit here; the database, tiles and answers follow. */

export interface Project { name: string; about: string; stack: string; code: string; demo: string | null; image: string; note?: string; tile?: string }
export interface Skill { name: string; area: 'Web' | 'AI and Python' | 'Data' | 'Tools' }
export interface Chapter { name: string; years: string; about: string; tile?: string }
export interface Strength { name: string; proof: string }

export const projects: Project[] = [
  { name: 'PR Review Agent', about: 'Reviews a GitHub pull request against its assignment and returns a score, issues and suggestions.', stack: 'Python, Flask, OpenAI API, GitHub API, pytest', code: 'https://github.com/arpakraei/pr-review-agent', demo: null, image: 'pr-review-agent.webp', note: 'Shown with sample data', tile: 'Review Agent' },
  { name: 'ResQFood', about: 'Finds discounted surplus food in nearby stores. A team project: I built the store pages and data layer and handled deployment.', stack: 'Next.js, React, JavaScript, Vercel', code: 'https://github.com/hackYourFuture-CPH-ResQFood/ResQFood', demo: 'https://res-q-food-nine.vercel.app/', image: 'resqfood.webp' },
  { name: 'NiNO', about: 'A classroom prototype. A teacher generates a reading lesson with AI, edits it and publishes it to students.', stack: 'React, JavaScript, Node.js, Express, OpenAI API', code: 'https://github.com/arpakraei/Nino', demo: null, image: 'nino.webp', note: 'Shown with sample data' },
  { name: 'Danish Podcast Learner', about: 'Turns Danish podcasts into timed transcripts with Persian translation and a dictionary. I built it to learn Danish myself.', stack: 'JavaScript, Node.js, Express, OpenAI API', code: 'https://github.com/arpakraei/danish-podcast-learner', demo: null, image: 'podcast.webp', tile: 'Podcast Learner' },
  { name: 'Events Startup Platform', about: 'A ticketing app with login, cart, orders, search and filters.', stack: 'React, JavaScript, Node.js, Express, SQLite', code: 'https://github.com/arpakraei/mid-frontend-project', demo: 'https://event-startup-project.vercel.app/', image: 'events.webp', tile: 'Events Platform' },
  { name: 'ReMi Dansk Memory Game', about: 'A memory game for learning Danish words.', stack: 'JavaScript, Node.js, Express, SQLite', code: 'https://github.com/arpakraei/MemoryGame', demo: 'https://memory-game-1-sxsc.onrender.com/', image: 'remi-dansk.webp', tile: 'ReMi Dansk' },
]

export const skills: Skill[] = [
  { name: 'React', area: 'Web' }, { name: 'Next.js', area: 'Web' }, { name: 'Node.js', area: 'Web' }, { name: 'Express', area: 'Web' }, { name: 'JavaScript', area: 'Web' },
  { name: 'Python', area: 'AI and Python' }, { name: 'OpenAI API', area: 'AI and Python' },
  { name: 'SQL Server', area: 'Data' }, { name: 'Oracle', area: 'Data' }, { name: 'SQLite', area: 'Data' },
  { name: 'Git', area: 'Tools' },
]

export const chapters: Chapter[] = [
  { name: 'Computer services', years: 'From 2005', about: 'I started in university computer services, supporting people, machines and networks.' },
  { name: 'Databases', years: 'Over 15 years in IT', about: 'I administered SQL Server and Oracle in large university environments.' },
  { name: 'Hospital systems', years: 'Over 15 years in IT', about: 'I supported hospital information systems and the people who rely on them.' },
  { name: 'Teaching', years: 'Over 15 years in IT', about: 'I taught at university alongside my technical work.' },
  { name: 'HackYourFuture Denmark', years: '2026', about: 'I graduated from a 38-week full-stack web development program.', tile: 'Hack Your Future' },
]

export const strengths: Strength[] = [
  { name: 'Reliable', proof: 'I spent over 15 years keeping databases and hospital systems running.' },
  { name: 'Hands-on', proof: 'On ResQFood I built features and the data layer, and handled deployment.' },
  { name: 'Team player', proof: 'I work through feature branches, pull requests and reviews.' },
  { name: 'Always learning', proof: 'I’m learning AI agents and RAG with LangChain, TypeScript and automated testing.' },
]

export type Table = 'projects' | 'skills' | 'chapters' | 'strengths'
export interface TileRecord { table: Table; name: string; label: string }

const tiles = (table: Table, rows: { name: string; tile?: string }[]): TileRecord[] => rows.map(r => ({ table, name: r.name, label: r.tile ?? r.name }))

/** One tile per row in the database. */
export const records: TileRecord[] = [...tiles('projects', projects), ...tiles('skills', skills), ...tiles('chapters', chapters), ...tiles('strengths', strengths)]

export interface Question { ask: string; reply: string; sql: string }

export const questions: [Question, ...Question[]] = [
  { ask: 'What have you built?', reply: 'Six projects, from AI tools to a Danish memory game.', sql: 'SELECT name, about, stack, demo\nFROM projects;' },
  { ask: 'Can you work with AI?', reply: 'Yes. These three run on the OpenAI API.', sql: "SELECT name, about\nFROM projects\nWHERE stack LIKE '%OpenAI%';" },
  { ask: 'Where do you come from?', reply: 'University IT, databases and hospital systems. Then I retrained as a web developer.', sql: 'SELECT years, name, about\nFROM chapters;' },
  { ask: 'What do you know?', reply: 'Web development today, on top of years with databases.', sql: 'SELECT area, name\nFROM skills;' },
  { ask: 'Why should I hire you?', reply: 'You get a web developer who knows what it takes to keep systems running.', sql: 'SELECT name, proof\nFROM strengths;' },
]
