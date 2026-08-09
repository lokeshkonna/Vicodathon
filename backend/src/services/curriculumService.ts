import fs from 'fs';
import path from 'path';
import { Curriculum, CurriculumDay } from '../types/index.js';

let cachedCurriculum: Curriculum | null = null;

export function getCurriculum(): Curriculum {
  if (cachedCurriculum) {
    return cachedCurriculum;
  }

  // Paths to search
  const possiblePaths = [
    path.resolve(process.cwd(), '../curriculum.json'),
    path.resolve(process.cwd(), 'curriculum.json'),
    path.resolve(process.cwd(), 'data/curriculum.json'),
    path.resolve(process.cwd(), '../data/curriculum.json'),
    'C:/Users/lokes/OneDrive/Pictures/Desktop/vicodathon/curriculum.json'
  ];

  for (const filePath of possiblePaths) {
    if (fs.existsSync(filePath)) {
      try {
        const raw = fs.readFileSync(filePath, 'utf-8');
        cachedCurriculum = JSON.parse(raw);
        return cachedCurriculum!;
      } catch (err) {
        console.error(`Error loading curriculum from ${filePath}:`, err);
      }
    }
  }

  throw new Error('curriculum.json could not be loaded from any expected path.');
}

export function getDayByNumber(dayNum: number): CurriculumDay | undefined {
  const curr = getCurriculum();
  return curr.days.find((d) => d.day === dayNum);
}

export function getDayByTitle(title: string): CurriculumDay | undefined {
  const curr = getCurriculum();
  return curr.days.find((d) => d.title.toLowerCase().includes(title.toLowerCase()));
}

export function getAllTopics(): Array<{ day: number; title: string; type: string; tools: string[]; objectives: string[] }> {
  const curr = getCurriculum();
  return curr.days.map((d) => ({
    day: d.day,
    title: d.title,
    type: d.type,
    tools: d.tools,
    objectives: d.objectives
  }));
}

export function getCurriculumContextForTopic(topicName: string): { day?: number; title: string; tools: string[]; objectives: string[] } {
  const curr = getCurriculum();
  const matchedDay = curr.days.find(
    (d) =>
      d.title.toLowerCase().includes(topicName.toLowerCase()) ||
      d.tools.some((t) => t.toLowerCase().includes(topicName.toLowerCase())) ||
      d.objectives.some((o) => o.toLowerCase().includes(topicName.toLowerCase()))
  );

  if (matchedDay) {
    return {
      day: matchedDay.day,
      title: matchedDay.title,
      tools: matchedDay.tools,
      objectives: matchedDay.objectives
    };
  }

  return {
    title: topicName,
    tools: ['Python', 'LLM API', 'RAG Framework'],
    objectives: [`Understand core concepts of ${topicName}`, `Apply ${topicName} in production AI applications`]
  };
}
