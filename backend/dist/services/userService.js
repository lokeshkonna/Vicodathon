"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.loadUsers = loadUsers;
exports.saveUsers = saveUsers;
exports.registerUser = registerUser;
exports.loginUser = loginUser;
exports.getUserById = getUserById;
exports.updateUserProfile = updateUserProfile;
exports.getAllDynamicCandidates = getAllDynamicCandidates;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const curriculumService_1 = require("./curriculumService");
const password_1 = require("../utils/password");
const jwt_1 = require("../utils/jwt");
const DB_PATH = path_1.default.resolve(process.cwd(), 'data/users.json');
function ensureDbExists() {
    const dir = path_1.default.dirname(DB_PATH);
    if (!fs_1.default.existsSync(dir)) {
        fs_1.default.mkdirSync(dir, { recursive: true });
    }
    if (!fs_1.default.existsSync(DB_PATH)) {
        fs_1.default.writeFileSync(DB_PATH, JSON.stringify([], null, 2), 'utf-8');
    }
}
function loadUsers() {
    ensureDbExists();
    try {
        const raw = fs_1.default.readFileSync(DB_PATH, 'utf-8');
        return JSON.parse(raw);
    }
    catch (err) {
        console.error('Error reading users.json:', err);
        return [];
    }
}
function saveUsers(users) {
    ensureDbExists();
    fs_1.default.writeFileSync(DB_PATH, JSON.stringify(users, null, 2), 'utf-8');
}
async function registerUser(params) {
    const users = loadUsers();
    const lowerEmail = params.email.toLowerCase().trim();
    if (users.some((u) => u.email.toLowerCase() === lowerEmail)) {
        throw new Error('An account with this email address already exists.');
    }
    const userId = `user_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const candidateId = `cand_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const curriculum = (0, curriculumService_1.getCurriculum)();
    const completedSet = new Set(params.completedDays || [1, 2, 3, 4, 5, 7, 8, 10, 11, 12, 13, 16, 21, 22, 23]);
    const skippedSet = new Set(params.skippedDays || []);
    const attemptedSet = new Set(params.attemptedDays || []);
    const missions = curriculum.days.map((d) => {
        if (skippedSet.has(d.day)) {
            return { day: d.day, title: d.title, skipped: true };
        }
        const isCompleted = completedSet.has(d.day);
        const isAttempted = attemptedSet.has(d.day);
        return {
            day: d.day,
            title: d.title,
            passed: isCompleted,
            attempts: isCompleted ? (d.day % 2 === 0 ? 1 : 2) : isAttempted ? 3 : undefined
        };
    });
    const passedCount = missions.filter((m) => m.passed).length;
    const firstTryCount = missions.filter((m) => m.passed && m.attempts === 1).length;
    const dynamicCandidate = {
        member: {
            id: candidateId,
            name: params.name.trim(),
            jobRole: params.jobRole || 'AI Engineer',
            yearsExperience: Number(params.yearsOfExperience) || 3,
            education: params.education || 'BS Computer Science',
            status: 'COMPLETED'
        },
        missions,
        signals: {
            commitDays: Math.min(31, passedCount + 2),
            missionsCompleted: passedCount,
            missionsFirstTry: firstTryCount
        }
    };
    const hashedPassword = await (0, password_1.hashPassword)(params.password);
    const now = new Date().toISOString();
    const newUser = {
        id: userId,
        name: params.name.trim(),
        email: lowerEmail,
        passwordHash: hashedPassword,
        candidateId,
        candidate: dynamicCandidate,
        createdAt: now,
        updatedAt: now
    };
    users.push(newUser);
    saveUsers(users);
    const token = (0, jwt_1.generateToken)({
        userId: newUser.id,
        email: newUser.email,
        candidateId: newUser.candidateId
    });
    const { passwordHash, ...safeUser } = newUser;
    return { user: safeUser, token };
}
async function loginUser(email, password) {
    const users = loadUsers();
    const lowerEmail = email.toLowerCase().trim();
    const user = users.find((u) => u.email.toLowerCase() === lowerEmail);
    if (!user) {
        throw new Error('Invalid email or password.');
    }
    const isMatch = await (0, password_1.comparePassword)(password, user.passwordHash);
    if (!isMatch) {
        throw new Error('Invalid email or password.');
    }
    const token = (0, jwt_1.generateToken)({
        userId: user.id,
        email: user.email,
        candidateId: user.candidateId
    });
    const { passwordHash, ...safeUser } = user;
    return { user: safeUser, token };
}
function getUserById(userId) {
    const users = loadUsers();
    const user = users.find((u) => u.id === userId || u.candidateId === userId || u.candidate.member.id === userId);
    if (!user)
        return undefined;
    const { passwordHash, ...safeUser } = user;
    return safeUser;
}
async function updateUserProfile(userId, params) {
    const users = loadUsers();
    const index = users.findIndex((u) => u.id === userId || u.candidateId === userId);
    if (index === -1) {
        throw new Error('User not found.');
    }
    const user = users[index];
    if (params.jobRole)
        user.candidate.member.jobRole = params.jobRole;
    if (params.yearsOfExperience !== undefined)
        user.candidate.member.yearsExperience = Number(params.yearsOfExperience);
    if (params.education)
        user.candidate.member.education = params.education;
    if (params.completedDays || params.skippedDays || params.attemptedDays) {
        const curriculum = (0, curriculumService_1.getCurriculum)();
        const completedSet = new Set(params.completedDays || []);
        const skippedSet = new Set(params.skippedDays || []);
        const attemptedSet = new Set(params.attemptedDays || []);
        user.candidate.missions = curriculum.days.map((d) => {
            if (skippedSet.has(d.day)) {
                return { day: d.day, title: d.title, skipped: true };
            }
            const isCompleted = completedSet.has(d.day);
            const isAttempted = attemptedSet.has(d.day);
            return {
                day: d.day,
                title: d.title,
                passed: isCompleted,
                attempts: isCompleted ? 1 : isAttempted ? 3 : undefined
            };
        });
        const passedCount = user.candidate.missions.filter((m) => m.passed).length;
        const firstTryCount = user.candidate.missions.filter((m) => m.passed && m.attempts === 1).length;
        user.candidate.signals = {
            commitDays: Math.min(31, passedCount + 2),
            missionsCompleted: passedCount,
            missionsFirstTry: firstTryCount
        };
    }
    user.updatedAt = new Date().toISOString();
    users[index] = user;
    saveUsers(users);
    const { passwordHash, ...safeUser } = user;
    return safeUser;
}
function getAllDynamicCandidates() {
    const users = loadUsers();
    return users.map((u) => u.candidate);
}
