"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCurriculum = getCurriculum;
exports.getDayByNumber = getDayByNumber;
exports.getDayByTitle = getDayByTitle;
exports.getAllTopics = getAllTopics;
exports.getCurriculumContextForTopic = getCurriculumContextForTopic;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
let cachedCurriculum = null;
function getCurriculum() {
    if (cachedCurriculum) {
        return cachedCurriculum;
    }
    // Paths to search
    const possiblePaths = [
        path_1.default.resolve(process.cwd(), '../curriculum.json'),
        path_1.default.resolve(process.cwd(), 'curriculum.json'),
        path_1.default.resolve(process.cwd(), 'data/curriculum.json'),
        path_1.default.resolve(process.cwd(), '../data/curriculum.json'),
        'C:/Users/lokes/OneDrive/Pictures/Desktop/vicodathon/curriculum.json'
    ];
    for (const filePath of possiblePaths) {
        if (fs_1.default.existsSync(filePath)) {
            try {
                const raw = fs_1.default.readFileSync(filePath, 'utf-8');
                cachedCurriculum = JSON.parse(raw);
                return cachedCurriculum;
            }
            catch (err) {
                console.error(`Error loading curriculum from ${filePath}:`, err);
            }
        }
    }
    throw new Error('curriculum.json could not be loaded from any expected path.');
}
function getDayByNumber(dayNum) {
    const curr = getCurriculum();
    return curr.days.find((d) => d.day === dayNum);
}
function getDayByTitle(title) {
    const curr = getCurriculum();
    return curr.days.find((d) => d.title.toLowerCase().includes(title.toLowerCase()));
}
function getAllTopics() {
    const curr = getCurriculum();
    return curr.days.map((d) => ({
        day: d.day,
        title: d.title,
        type: d.type,
        tools: d.tools,
        objectives: d.objectives
    }));
}
function getCurriculumContextForTopic(topicName) {
    const curr = getCurriculum();
    const matchedDay = curr.days.find((d) => d.title.toLowerCase().includes(topicName.toLowerCase()) ||
        d.tools.some((t) => t.toLowerCase().includes(topicName.toLowerCase())) ||
        d.objectives.some((o) => o.toLowerCase().includes(topicName.toLowerCase())));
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
