"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.startInterviewSession = startInterviewSession;
exports.processAnswerTurn = processAnswerTurn;
exports.getSessionState = getSessionState;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const generative_ai_1 = require("@google/generative-ai");
const dotenv_1 = __importDefault(require("dotenv"));
const curriculumService_1 = require("./curriculumService");
const candidateService_1 = require("./candidateService");
const evaluatorService_1 = require("./evaluatorService");
const intentClassifier_1 = require("./intentClassifier");
dotenv_1.default.config();
const INTERVIEWS_DB = path_1.default.resolve(process.cwd(), 'data/interviews.json');
const REPORTS_DB = path_1.default.resolve(process.cwd(), 'data/reports.json');
const MAX_QUESTION_GENERATION_ATTEMPTS = 5;
function ensureDbFiles() {
    const dir = path_1.default.dirname(INTERVIEWS_DB);
    if (!fs_1.default.existsSync(dir)) {
        fs_1.default.mkdirSync(dir, { recursive: true });
    }
    if (!fs_1.default.existsSync(INTERVIEWS_DB)) {
        fs_1.default.writeFileSync(INTERVIEWS_DB, JSON.stringify({}, null, 2), 'utf-8');
    }
    if (!fs_1.default.existsSync(REPORTS_DB)) {
        fs_1.default.writeFileSync(REPORTS_DB, JSON.stringify({}, null, 2), 'utf-8');
    }
}
function loadInterviewsFromDisk() {
    ensureDbFiles();
    try {
        const raw = fs_1.default.readFileSync(INTERVIEWS_DB, 'utf-8');
        return JSON.parse(raw);
    }
    catch (err) {
        return {};
    }
}
function saveInterviewToDisk(sessionId, state) {
    ensureDbFiles();
    const all = loadInterviewsFromDisk();
    all[sessionId] = state;
    fs_1.default.writeFileSync(INTERVIEWS_DB, JSON.stringify(all, null, 2), 'utf-8');
}
function saveReportToDisk(sessionId, report) {
    ensureDbFiles();
    try {
        const raw = fs_1.default.readFileSync(REPORTS_DB, 'utf-8');
        const all = JSON.parse(raw);
        all[sessionId] = report;
        fs_1.default.writeFileSync(REPORTS_DB, JSON.stringify(all, null, 2), 'utf-8');
    }
    catch (err) {
        console.warn('Error saving report to disk:', err);
    }
}
const sessionsStore = new Map(Object.entries(loadInterviewsFromDisk()));
const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || process.env.AI_API_KEY;
let genAI = null;
if (apiKey) {
    try {
        genAI = new generative_ai_1.GoogleGenerativeAI(apiKey);
    }
    catch (err) {
        console.warn('Failed to initialize GoogleGenerativeAI client:', err);
    }
}
async function startInterviewSession(sessionId, rawCandidateData) {
    let candidateObj;
    if (rawCandidateData && rawCandidateData.member && rawCandidateData.member.name) {
        candidateObj = rawCandidateData;
    }
    else if (rawCandidateData && typeof rawCandidateData === 'string') {
        candidateObj = (0, candidateService_1.getCandidateById)(rawCandidateData) || (0, candidateService_1.getCandidateById)('CAND-001');
    }
    else {
        candidateObj = (0, candidateService_1.getCandidateById)('CAND-001');
    }
    const analysis = (0, candidateService_1.analyzeCandidateProfile)(candidateObj);
    const availableTopics = [
        'Retrieval-Augmented Generation (RAG)',
        'Embeddings Explained',
        'Vector Databases Overview',
        'Prompt Engineering Fundamentals',
        'Multi-Agent Orchestration',
        'Model Context Protocol (MCP)',
        'Docker & Kubernetes Deployment',
        'Security, Privacy & Guardrails'
    ];
    const selectedTopics = Array.from(new Set([...analysis.priorityTopics, ...availableTopics])).slice(0, 6);
    const initialTopic = selectedTopics[0] || 'Retrieval-Augmented Generation (RAG)';
    const candidateName = candidateObj.name || candidateObj.member?.name || 'Candidate';
    const welcomeContent = `Hello ${candidateName}! 👋 Welcome to your adaptive AI technical interview. I'll ask questions based on your cohort learning journey. Whenever you're ready, let me know!`;
    const initialMessage = {
        role: 'assistant',
        content: welcomeContent,
        timestamp: new Date().toISOString()
    };
    const newState = {
        sessionId,
        interviewId: `int_${sessionId}`,
        candidateId: candidateObj.member.id,
        candidate: candidateObj,
        stage: 'WAITING_FOR_READY',
        priorityTopics: selectedTopics,
        strengthTopics: analysis.strengthTopics,
        weakTopics: analysis.weakTopics,
        currentTopic: initialTopic,
        currentConcept: 'RAG problem',
        coveredTopics: [initialTopic],
        testedConcepts: [],
        questionFingerprints: [],
        difficulty: 'intermediate',
        questionsAsked: 0,
        questionCount: 0,
        history: [],
        conversationHistory: [initialMessage],
        questions: [],
        answers: [],
        evaluations: [],
        missingConcepts: [],
        strengths: [],
        weaknesses: [],
        interviewStartedAt: new Date().toISOString(),
        status: 'active'
    };
    sessionsStore.set(sessionId, newState);
    saveInterviewToDisk(sessionId, newState);
    console.log(`\n[INTERVIEW SESSION STARTED] SessionId: ${sessionId}, Stage: WAITING_FOR_READY, Candidate: ${candidateName}`);
    return {
        reply: welcomeContent,
        done: false,
        intent: 'GREETING',
        stage: 'WAITING_FOR_READY',
        data: {
            sessionId,
            currentQuestion: undefined,
            topic: initialTopic,
            difficulty: 'intermediate',
            questionNumber: 0
        }
    };
}
async function processAnswerTurn(sessionId, candidateMessage, messageId) {
    let state = sessionsStore.get(sessionId) || loadInterviewsFromDisk()[sessionId];
    if (!state) {
        await startInterviewSession(sessionId);
        state = sessionsStore.get(sessionId);
    }
    // Idempotency Protection: Ignore duplicate message processing
    if (messageId && state.lastProcessedMessageId === messageId) {
        console.log(`[IDEMPOTENCY] Duplicate messageId ${messageId} ignored.`);
        const lastMsg = state.conversationHistory?.slice(-1)[0]?.content || state.lastAIMessage || '';
        return { reply: lastMsg, done: state.status === 'completed', stage: state.stage };
    }
    if (messageId)
        state.lastProcessedMessageId = messageId;
    if (state.status === 'completed' && state.feedback) {
        return {
            reply: 'Interview completed. Here is your final assessment.',
            done: true,
            stage: 'COMPLETED',
            feedback: {
                summary: state.feedback.summary,
                strengths: state.feedback.strengths,
                gaps: state.feedback.gaps,
                next: state.feedback.next
            }
        };
    }
    if (!state.conversationHistory)
        state.conversationHistory = [];
    const userMsg = {
        role: 'user',
        content: candidateMessage,
        timestamp: new Date().toISOString(),
        messageId
    };
    state.conversationHistory.push(userMsg);
    const formattedHistory = state.conversationHistory.map((m) => ({
        role: m.role,
        content: m.content
    }));
    const currentQuestionText = state.history.length > 0 ? state.history[state.history.length - 1].question : undefined;
    // STEP 1: Context-Aware Intent Classification
    const classification = await (0, intentClassifier_1.classifyUserIntent)({
        message: candidateMessage,
        history: formattedHistory,
        currentState: state.stage || 'WAITING_FOR_READY',
        currentQuestion: currentQuestionText,
        currentTopic: state.currentTopic
    });
    state.lastUserIntent = classification.intent;
    userMsg.intent = classification.intent;
    const candidateName = state.candidate.name || state.candidate.member?.name || 'Candidate';
    // BACKEND ROUTER LOGGING
    console.log(`\n========================================================`);
    console.log(`[INTERVIEW ROUTER]`);
    console.log(`USER MESSAGE:       "${candidateMessage}"`);
    console.log(`CURRENT STATE:      ${state.stage}`);
    console.log(`DETECTED INTENT:    ${classification.intent}`);
    // STEP 2: READY_CONFIRMATION HANDLER (Fix for "YES i am ready" bug - ONLY in WAITING_FOR_READY stage!)
    if (state.stage === 'WAITING_FOR_READY' && (classification.intent === 'READY_CONFIRMATION' || state.questionsAsked === 0)) {
        console.log(`ROUTED HANDLER:     startInterview()`);
        console.log(`TECHNICAL EVALUATOR: NOT CALLED`);
        const q1Question = "In your own words, what problem does RAG solve in modern AI systems?";
        const firstTurn = {
            turnId: `q_1_${Date.now()}`,
            topic: state.currentTopic,
            concept: 'RAG problem',
            difficulty: 'intermediate',
            prefix: "Great! Let's get started. 🚀 We'll begin with Retrieval-Augmented Generation (RAG).",
            question: q1Question,
            questionMetadata: {
                questionId: `q_1_${Date.now()}`,
                question: q1Question,
                prefix: "Great! Let's get started. 🚀 We'll begin with Retrieval-Augmented Generation (RAG).",
                topic: state.currentTopic,
                concept: 'RAG problem',
                subConcept: 'RAG definition',
                difficulty: 'intermediate',
                questionType: 'conceptual',
                focusConcepts: ['RAG definition', 'external knowledge retrieval'],
                purpose: 'Establish baseline understanding of RAG concept',
                reason: 'Initial technical question to establish baseline understanding'
            },
            timestamp: new Date().toISOString()
        };
        state.stage = 'WAITING_FOR_ANSWER';
        state.questionsAsked = 1;
        state.questionCount = 1;
        state.history = [firstTurn];
        state.currentConcept = 'RAG problem';
        if (!state.testedConcepts)
            state.testedConcepts = [];
        state.testedConcepts.push('RAG problem');
        if (!state.questionFingerprints)
            state.questionFingerprints = [];
        state.questionFingerprints.push({
            topic: state.currentTopic,
            concept: 'RAG problem',
            subConcept: 'RAG definition',
            purpose: 'Establish baseline understanding'
        });
        if (!state.questions)
            state.questions = [];
        state.questions.push(firstTurn.questionMetadata);
        const replyStr = `Great! Let's get started. 🚀\n\nWe'll begin with Retrieval-Augmented Generation (RAG).\n\nIn your own words, what problem does RAG solve in modern AI systems?`;
        addAssistantMessage(state, replyStr);
        saveInterviewToDisk(sessionId, state);
        console.log(`NEW STATE:          ${state.stage}`);
        console.log(`QUESTION NUMBER:    1`);
        console.log(`========================================================\n`);
        return {
            reply: replyStr,
            done: false,
            intent: 'READY_CONFIRMATION',
            stage: 'WAITING_FOR_ANSWER',
            data: { sessionId, currentQuestion: q1Question, questionNumber: 1 }
        };
    }
    // STEP 3: NON-TECHNICAL INTENT HANDLERS
    if (classification.intent === 'GREETING') {
        console.log(`ROUTED HANDLER:     handleGreeting()`);
        console.log(`TECHNICAL EVALUATOR: NOT CALLED`);
        const greetingReply = `Hello ${candidateName}! 👋 Whenever you're ready, just let me know and we'll begin.`;
        addAssistantMessage(state, greetingReply);
        state.stage = 'WAITING_FOR_READY';
        saveInterviewToDisk(sessionId, state);
        return { reply: greetingReply, done: false, intent: 'GREETING', stage: state.stage, data: { questionNumber: state.questionsAsked } };
    }
    if (classification.intent === 'THANK_YOU') {
        console.log(`ROUTED HANDLER:     handleThankYou()`);
        console.log(`TECHNICAL EVALUATOR: NOT CALLED`);
        const thankReply = `You're very welcome, ${candidateName}! ${currentQuestionText ? `Let's continue: "${currentQuestionText}"` : "Let's keep going!"}`;
        addAssistantMessage(state, thankReply);
        saveInterviewToDisk(sessionId, state);
        return { reply: thankReply, done: false, intent: 'THANK_YOU', stage: state.stage, data: { questionNumber: state.questionsAsked } };
    }
    if (classification.intent === 'REPEAT_REQUEST') {
        console.log(`ROUTED HANDLER:     repeatCurrentQuestion()`);
        console.log(`TECHNICAL EVALUATOR: NOT CALLED`);
        const repeatReply = `Sure!\n\n${currentQuestionText || 'In your own words, what problem does Retrieval-Augmented Generation (RAG) solve in modern AI systems?'}`;
        addAssistantMessage(state, repeatReply);
        saveInterviewToDisk(sessionId, state);
        return { reply: repeatReply, done: false, intent: 'REPEAT_REQUEST', stage: state.stage, data: { questionNumber: state.questionsAsked } };
    }
    if (classification.intent === 'CONFUSION' || classification.intent === 'CLARIFICATION_REQUEST') {
        console.log(`ROUTED HANDLER:     clarifyCurrentQuestion()`);
        console.log(`TECHNICAL EVALUATOR: NOT CALLED`);
        const confusionReply = `No problem. Let me put it another way.\n\nImagine an LLM needs information that isn't available in its static training data. How could we retrieve and provide relevant information to the model before it generates an answer?`;
        addAssistantMessage(state, confusionReply);
        saveInterviewToDisk(sessionId, state);
        return { reply: confusionReply, done: false, intent: 'CONFUSION', stage: state.stage, data: { questionNumber: state.questionsAsked } };
    }
    if (classification.intent === 'DON\'T_KNOW') {
        console.log(`ROUTED HANDLER:     handleDontKnow()`);
        console.log(`TECHNICAL EVALUATOR: NOT CALLED`);
        state.difficulty = 'beginner';
        const dontKnowReply = `No problem. Let's make it simpler.\n\nWhat do you think an embedding is used for in a semantic search system?`;
        addAssistantMessage(state, dontKnowReply);
        saveInterviewToDisk(sessionId, state);
        return { reply: dontKnowReply, done: false, intent: 'DON\'T_KNOW', stage: state.stage, data: { questionNumber: state.questionsAsked } };
    }
    if (classification.intent === 'TECHNICAL_EXPLANATION_REQUEST') {
        console.log(`ROUTED HANDLER:     answerCandidateQuestion()`);
        console.log(`TECHNICAL EVALUATOR: NOT CALLED`);
        const explanationReply = `Vector search finds information based on semantic similarity rather than relying only on exact keyword matches.\n\nWith that in mind, how could vector search help retrieve documents for a RAG system?`;
        addAssistantMessage(state, explanationReply);
        saveInterviewToDisk(sessionId, state);
        return { reply: explanationReply, done: false, intent: 'TECHNICAL_EXPLANATION_REQUEST', stage: state.stage, data: { questionNumber: state.questionsAsked } };
    }
    if (classification.intent === 'GENERAL_CONVERSATION') {
        console.log(`ROUTED HANDLER:     handleGeneralConversation()`);
        console.log(`TECHNICAL EVALUATOR: NOT CALLED`);
        const generalReply = `I'm doing great, thank you! More importantly, take a deep breath — think of this as a collaborative technical discussion rather than an exam. Take your time.\n\n${currentQuestionText ? `Ready to answer: "${currentQuestionText}"?` : 'Ready to begin?'}`;
        addAssistantMessage(state, generalReply);
        saveInterviewToDisk(sessionId, state);
        return { reply: generalReply, done: false, intent: 'GENERAL_CONVERSATION', stage: state.stage, data: { questionNumber: state.questionsAsked } };
    }
    if (classification.intent === 'OFF_TOPIC') {
        console.log(`ROUTED HANDLER:     handleOffTopic()`);
        console.log(`TECHNICAL EVALUATOR: NOT CALLED`);
        const offTopicReply = `I'll keep us focused on our technical interview for now. ${currentQuestionText ? `Let's return to our question: "${currentQuestionText}"` : "Let's continue!"}`;
        addAssistantMessage(state, offTopicReply);
        saveInterviewToDisk(sessionId, state);
        return { reply: offTopicReply, done: false, intent: 'OFF_TOPIC', stage: state.stage, data: { questionNumber: state.questionsAsked } };
    }
    // STEP 4: TECHNICAL ANSWER EVALUATION & ADAPTIVE FOLLOW-UP GENERATION
    console.log(`ROUTED HANDLER:     evaluateTechnicalAnswer()`);
    console.log(`TECHNICAL EVALUATOR: CALLED`);
    state.stage = 'EVALUATING_ANSWER';
    let currentTurn = state.history[state.history.length - 1];
    if (!currentTurn) {
        const q1Meta = {
            questionId: `q_1_${Date.now()}`,
            question: "In your own words, what problem does Retrieval-Augmented Generation (RAG) solve in modern AI systems?",
            topic: state.currentTopic,
            concept: 'RAG problem',
            difficulty: 'intermediate',
            questionType: 'conceptual',
            focusConcepts: ['RAG definition'],
            reason: 'Initial question'
        };
        currentTurn = {
            turnId: `q_1_${Date.now()}`,
            topic: state.currentTopic,
            difficulty: 'intermediate',
            question: q1Meta.question,
            questionMetadata: q1Meta,
            timestamp: new Date().toISOString()
        };
        state.history.push(currentTurn);
        state.questionsAsked = 1;
        state.questionCount = 1;
    }
    currentTurn.answer = candidateMessage;
    currentTurn.intent = 'TECHNICAL_ANSWER';
    if (!state.answers)
        state.answers = [];
    state.answers.push(candidateMessage);
    const evalResult = await evaluateAnswer(currentTurn.question, candidateMessage, currentTurn.topic, currentTurn.difficulty, state.candidate);
    currentTurn.evaluation = evalResult;
    if (!state.evaluations)
        state.evaluations = [];
    state.evaluations.push(evalResult);
    if (evalResult.missingConcepts) {
        state.missingConcepts = Array.from(new Set([...(state.missingConcepts || []), ...evalResult.missingConcepts]));
    }
    if (evalResult.strengths) {
        state.strengths = Array.from(new Set([...(state.strengths || []), ...evalResult.strengths]));
    }
    // Adaptive Difficulty Adjustment
    let newDifficulty = 'intermediate';
    if (evalResult.difficultyRecommendation === 'increase') {
        newDifficulty = 'advanced';
    }
    else if (evalResult.difficultyRecommendation === 'decrease' || evalResult.decision === 'CLARIFY') {
        newDifficulty = 'beginner';
    }
    else {
        newDifficulty = state.difficulty || 'intermediate';
    }
    state.difficulty = newDifficulty;
    const totalQuestionsAsked = state.history.length;
    state.questionsAsked = totalQuestionsAsked;
    state.questionCount = totalQuestionsAsked;
    // Topic Rotation Engine
    const topicTurnCount = state.history.filter((h) => h.topic === state.currentTopic).length;
    let nextTopic = state.currentTopic;
    if (topicTurnCount >= 3 || totalQuestionsAsked === 4 || totalQuestionsAsked === 6) {
        const unvisited = state.priorityTopics.filter((t) => !state.coveredTopics.includes(t));
        if (unvisited.length > 0) {
            nextTopic = unvisited[0];
            if (!state.coveredTopics.includes(nextTopic)) {
                state.coveredTopics.push(nextTopic);
            }
        }
    }
    state.currentTopic = nextTopic;
    // Check Minimum Requirements (8+ questions AND 4+ topics)
    const satisfiesCount = totalQuestionsAsked >= 8;
    const satisfiesTopics = state.coveredTopics.length >= 4;
    if (satisfiesCount && satisfiesTopics) {
        state.stage = 'COMPLETED';
        state.status = 'completed';
        const finalReport = await generateFinalReport(state);
        state.feedback = finalReport;
        const completionReply = `Thank you for completing the technical interview, ${state.candidate.member.name}. Here is your detailed evaluation summary: ${finalReport.summary}`;
        addAssistantMessage(state, completionReply);
        sessionsStore.set(sessionId, state);
        saveInterviewToDisk(sessionId, state);
        saveReportToDisk(sessionId, finalReport);
        console.log(`NEW STATE:          COMPLETED`);
        console.log(`========================================================\n`);
        return {
            reply: completionReply,
            done: true,
            intent: 'TECHNICAL_ANSWER',
            stage: 'COMPLETED',
            feedback: {
                summary: finalReport.summary,
                strengths: finalReport.strengths,
                gaps: finalReport.gaps,
                next: finalReport.next
            },
            data: {
                report: finalReport,
                history: state.history
            }
        };
    }
    // STEP 5: ADAPTIVE CONCEPT PLANNER & VALIDATION LOOP
    state.stage = 'GENERATING_FOLLOWUP';
    const nextQuestionNum = totalQuestionsAsked + 1;
    const previousQuestionsList = state.questions?.map((q) => q.question) || state.history.map((h) => h.question);
    // Select next target concept using Adaptive Concept Planner
    const targetConcept = selectNextConcept(state, evalResult, candidateMessage);
    state.currentConcept = targetConcept;
    let nextQMeta = null;
    for (let attempt = 1; attempt <= MAX_QUESTION_GENERATION_ATTEMPTS; attempt++) {
        const candidateQ = await generateDynamicQuestion({
            candidate: state.candidate,
            currentTopic: nextTopic,
            targetConcept,
            difficulty: newDifficulty,
            questionCount: nextQuestionNum,
            history: state.history,
            latestAnswer: candidateMessage,
            latestEval: evalResult,
            previousQuestions: previousQuestionsList
        });
        const validation = validateGeneratedQuestion(candidateQ, previousQuestionsList, state.testedConcepts || [], candidateMessage);
        if (validation.valid) {
            nextQMeta = candidateQ;
            console.log(`[QUESTION VALIDATION] Attempt ${attempt}: PASSED for concept "${targetConcept}". Reason: ${validation.reason}`);
            break;
        }
        else {
            console.warn(`[QUESTION VALIDATION] Attempt ${attempt}: REJECTED. Reason: ${validation.reason}`);
        }
    }
    // Fallback to grounded adaptive question if validation failed
    if (!nextQMeta) {
        nextQMeta = generateFallbackAdaptiveQuestion({
            candidate: state.candidate,
            currentTopic: nextTopic,
            targetConcept,
            difficulty: newDifficulty,
            questionCount: nextQuestionNum,
            history: state.history,
            latestAnswer: candidateMessage,
            latestEval: evalResult,
            previousQuestions: previousQuestionsList
        });
    }
    // Update Tested Concepts Memory Ledger
    if (!state.testedConcepts)
        state.testedConcepts = [];
    if (nextQMeta.concept && !state.testedConcepts.includes(nextQMeta.concept)) {
        state.testedConcepts.push(nextQMeta.concept);
    }
    if (!state.questionFingerprints)
        state.questionFingerprints = [];
    state.questionFingerprints.push({
        topic: nextTopic,
        concept: nextQMeta.concept || targetConcept,
        subConcept: nextQMeta.subConcept || 'general',
        purpose: nextQMeta.purpose || nextQMeta.reason
    });
    const prefixText = evalResult.feedbackPrefix || nextQMeta.prefix || "That's a good foundation.";
    const newTurn = {
        turnId: `q_${nextQuestionNum}_${Date.now()}`,
        topic: nextTopic,
        concept: nextQMeta.concept || targetConcept,
        difficulty: newDifficulty,
        prefix: prefixText,
        question: nextQMeta.question,
        questionMetadata: nextQMeta,
        timestamp: new Date().toISOString()
    };
    state.history.push(newTurn);
    if (!state.questions)
        state.questions = [];
    state.questions.push(nextQMeta);
    state.stage = 'WAITING_FOR_ANSWER';
    const conversationalReply = `${prefixText} ${nextQMeta.question}`;
    addAssistantMessage(state, conversationalReply);
    sessionsStore.set(sessionId, state);
    saveInterviewToDisk(sessionId, state);
    console.log(`NEW CONCEPT TESTED: ${nextQMeta.concept || targetConcept}`);
    console.log(`NEW STATE:          WAITING_FOR_ANSWER`);
    console.log(`QUESTION NUMBER:    ${nextQuestionNum}`);
    console.log(`========================================================\n`);
    return {
        reply: conversationalReply,
        done: false,
        intent: 'TECHNICAL_ANSWER',
        stage: 'WAITING_FOR_ANSWER',
        data: {
            sessionId,
            turnId: newTurn.turnId,
            questionNumber: nextQuestionNum,
            topic: nextTopic,
            difficulty: newDifficulty,
            previousEvaluation: evalResult
        }
    };
}
function addAssistantMessage(state, content) {
    if (!state.conversationHistory)
        state.conversationHistory = [];
    state.conversationHistory.push({
        role: 'assistant',
        content,
        timestamp: new Date().toISOString()
    });
    state.lastAIMessage = content;
}
/**
 * Adaptive Concept Planner Engine (selectNextConcept)
 * Selects the next un-tested concept following Progressive Complexity Ladder
 */
function selectNextConcept(state, evalRes, latestAnswer) {
    const tested = new Set(state.testedConcepts || []);
    const lowerAnswer = latestAnswer.toLowerCase();
    // If candidate demonstrated misconceptions, fix them first
    if (evalRes.misconceptions && evalRes.misconceptions.length > 0) {
        return 'misconception clarification';
    }
    // Progressive Concept Map for RAG & AI Engineering
    const ragProgression = [
        { concept: 'RAG problem', trigger: true },
        { concept: 'retrieval mechanism', trigger: lowerAnswer.includes('open-book') || lowerAnswer.includes('retriev') },
        { concept: 'top-k trade-offs', trigger: lowerAnswer.includes('embedding') || lowerAnswer.includes('vector similarity') },
        { concept: 'semantic similarity failure modes', trigger: lowerAnswer.includes('top-k') || lowerAnswer.includes('top k') || lowerAnswer.includes('most similar') },
        { concept: 'retriever evaluation metrics', trigger: lowerAnswer.includes('noise') || lowerAnswer.includes('poisoning') || lowerAnswer.includes('lost in the middle') || lowerAnswer.includes('context window') },
        { concept: 'retriever evaluation interpretation', trigger: lowerAnswer.includes('recall') || lowerAnswer.includes('precision') || lowerAnswer.includes('mrr') || lowerAnswer.includes('ndcg') || lowerAnswer.includes('golden dataset') },
        { concept: 'reranking optimization', trigger: lowerAnswer.includes('95%') || lowerAnswer.includes('30%') || lowerAnswer.includes('imbalance') || tested.has('retriever evaluation interpretation') },
        { concept: 'evaluating reranking impact', trigger: lowerAnswer.includes('cross-encoder') || lowerAnswer.includes('reranker candidate') || tested.has('reranking optimization') }
    ];
    for (const step of ragProgression) {
        if (!tested.has(step.concept)) {
            return step.concept;
        }
    }
    return 'production RAG architecture & security';
}
/**
 * Question Validation Layer to prevent semantic duplicate questions & concept repetition
 */
function validateGeneratedQuestion(qMeta, previousQuestions, testedConcepts, latestAnswer) {
    const question = qMeta.question;
    const qLower = question.toLowerCase().trim();
    // 1. Reject generic repeated template strings!
    if (qLower.includes('how do you handle rate-limiting, streaming response buffering') ||
        qLower.includes('how do you handle rate-limiting')) {
        return { valid: false, reason: 'Generic template question detected', similarToPrevious: true };
    }
    // 2. Reject if the concept has already been tested (unless fixing misconception)
    if (qMeta.concept && testedConcepts.includes(qMeta.concept)) {
        return { valid: false, reason: `Concept "${qMeta.concept}" has already been tested in this interview.`, similarToPrevious: true };
    }
    // 3. Check similarity against previous questions
    for (const prev of previousQuestions) {
        const pLower = prev.toLowerCase().trim();
        if (qLower === pLower) {
            return { valid: false, reason: 'Exact duplicate question string', similarToPrevious: true };
        }
        // N-gram / Keyword Semantic Overlap Check
        const qWords = new Set(qLower.split(/\s+/).filter((w) => w.length > 3));
        const pWords = new Set(pLower.split(/\s+/).filter((w) => w.length > 3));
        const intersection = [...qWords].filter((w) => pWords.has(w));
        const overlapRatio = intersection.length / Math.max(1, Math.min(qWords.size, pWords.size));
        if (overlapRatio > 0.65) {
            return { valid: false, reason: `High semantic overlap (${Math.round(overlapRatio * 100)}%) with previous question: "${prev}"`, similarToPrevious: true };
        }
    }
    return { valid: true, reason: 'Question is semantically unique and concept-valid', similarToPrevious: false };
}
/**
 * Answer-Grounded Dynamic Question Generator
 */
async function generateDynamicQuestion(params) {
    const currContext = (0, curriculumService_1.getCurriculumContextForTopic)(params.currentTopic);
    if (genAI) {
        try {
            const model = genAI.getGenerativeModel({
                model: 'gemini-1.5-flash',
                generationConfig: { responseMimeType: 'application/json' }
            });
            const promptText = `You are a senior AI engineering interviewer.
Generate ONE new technical interview question.

Target Concept to Test Next: "${params.targetConcept}"
Candidate's Latest Answer: "${params.latestAnswer || 'N/A'}"
Demonstrated Concepts: [${params.latestEval?.demonstratedConcepts?.join(', ') || ''}]
Missing Concepts: [${params.latestEval?.missingConcepts?.join(', ') || ''}]
Current Topic: "${params.currentTopic}"
Current Difficulty: "${params.difficulty}"
Previously Asked Questions (DO NOT REPEAT OR REPHRASE):
${params.previousQuestions.map((q) => `- ${q}`).join('\n')}

RULES:
1. Ground the question directly in something the candidate explicitly mentioned in their latest answer.
2. The question MUST test the target concept "${params.targetConcept}".
3. Do NOT repeat or rephrase any previous question.
4. Return JSON ONLY:
{
  "prefix": "Conversational transition referencing candidate's specific terms",
  "question": "The exact technical question string",
  "topic": "${params.currentTopic}",
  "concept": "${params.targetConcept}",
  "subConcept": "specific focus",
  "difficulty": "${params.difficulty}",
  "questionType": "follow_up|deep_dive|scenario|system_design|conceptual|troubleshooting|tradeoff",
  "focusConcepts": ["${params.targetConcept}"],
  "purpose": "Why this question is being asked",
  "reason": "Why this question is the best next step based on candidate answer"
}`;
            const response = await model.generateContent(promptText);
            const text = response.response.text();
            if (text) {
                const parsed = JSON.parse(text);
                if (parsed.question) {
                    return {
                        questionId: `q_${params.questionCount}_${Date.now()}`,
                        question: parsed.question,
                        prefix: parsed.prefix,
                        topic: parsed.topic || params.currentTopic,
                        concept: parsed.concept || params.targetConcept,
                        subConcept: parsed.subConcept || 'general',
                        difficulty: parsed.difficulty || params.difficulty,
                        questionType: parsed.questionType || 'follow_up',
                        focusConcepts: parsed.focusConcepts || [params.targetConcept],
                        purpose: parsed.purpose || `Test ${params.targetConcept}`,
                        reason: parsed.reason || 'Answer-grounded follow-up question'
                    };
                }
            }
        }
        catch (err) {
            console.warn('Gemini API question generation failed, using rule-based decision engine:', err);
        }
    }
    return generateFallbackAdaptiveQuestion(params);
}
/**
 * Fallback Rule-Based Adaptive Question Generator (Grounded in Candidate's Actual Response & Target Concept!)
 */
function generateFallbackAdaptiveQuestion(params) {
    const evalRes = params.latestEval;
    const answerText = (params.latestAnswer || '').trim();
    const lowerAnswer = answerText.toLowerCase();
    let prefix = '';
    let question = '';
    let questionType = 'follow_up';
    let focusConcepts = [params.targetConcept];
    let reason = 'Answer-grounded adaptive question';
    const concept = params.targetConcept;
    let subConcept = 'general';
    if (concept === 'retrieval mechanism') {
        prefix = lowerAnswer.includes('open-book') || lowerAnswer.includes('open book')
            ? `That's a useful open-book exam analogy.`
            : `That's a good foundation on external retrieval.`;
        questionType = 'follow_up';
        subConcept = 'embeddings & vector lookup';
        reason = 'Candidate described RAG baseline; probing mechanism that allows the system to find and look up relevant documents.';
        question = `What mechanism allows the RAG system to find and look up the right information from its external knowledge source?`;
    }
    else if (concept === 'top-k trade-offs') {
        prefix = lowerAnswer.includes('vector similarity') || lowerAnswer.includes('embedding')
            ? `You mentioned vector similarity. That is a core pillar of semantic retrieval.`
            : `That's a solid explanation of vector retrieval.`;
        questionType = 'deep_dive';
        subConcept = 'retrieval volume trade-offs';
        reason = 'Candidate identified vector similarity; exploring trade-offs in document retrieval count (top-k).';
        question = `What trade-offs would you consider when choosing the number of documents (top-k) to retrieve for a query?`;
    }
    else if (concept === 'semantic similarity failure modes') {
        prefix = `Good logic balancing recall, noise, and latency.`;
        questionType = 'troubleshooting';
        subConcept = 'semantic noise & hallucination';
        reason = 'Candidate noted top-k trade-offs; probing semantic similarity edge cases and context poisoning.';
        question = `What problem could occur if semantic similarity alone retrieves documents that are related to the topic but don't actually answer the user query?`;
    }
    else if (concept === 'retriever evaluation metrics') {
        prefix = `You highlighted retrieval noise and prompt context dilution.`;
        questionType = 'scenario';
        subConcept = 'retrieval evaluation frameworks';
        reason = 'Probing how to independently evaluate retriever performance using quantitative metrics.';
        question = `How would you evaluate whether your document retriever is actually returning useful documents, independently from the LLM's final generated answer?`;
    }
    else if (concept === 'retriever evaluation interpretation') {
        prefix = `You listed key retrieval metrics like Recall@k and Precision@k.`;
        questionType = 'scenario';
        subConcept = 'metrics imbalance diagnosis';
        reason = 'Candidate listed metrics; asking to interpret a high Recall but low Precision scenario.';
        question = `Suppose Recall@10 is 95% but Precision@10 is only 30%. What would that tell you about the retriever, and what would you investigate next?`;
    }
    else if (concept === 'reranking optimization') {
        prefix = `That's an accurate diagnosis of high recall vs low precision.`;
        questionType = 'tradeoff';
        subConcept = 'reranker candidate set size';
        reason = 'Exploring Cross-Encoder reranking optimization to improve context precision.';
        question = `How could reranking allow you to retrieve a larger candidate set while still providing a smaller high-quality context to the LLM?`;
    }
    else if (concept === 'evaluating reranking impact') {
        prefix = `Cross-Encoder rerankers improve context precision significantly.`;
        questionType = 'tradeoff';
        subConcept = 'reranker quality validation';
        reason = 'Evaluating impact of reranking stage on downstream generation.';
        question = `How would you evaluate whether your reranking stage actually improved overall retrieval quality?`;
    }
    else {
        prefix = `Outstanding technical response! Let's examine production RAG architecture.`;
        questionType = 'system_design';
        subConcept = 'production architecture & security';
        reason = 'Escalating to production architecture.';
        question = `In a production deployment of ${params.currentTopic}, how do you evaluate and safeguard prompt injection guardrails while maintaining streaming latency targets?`;
    }
    return {
        questionId: `q_${params.questionCount}_${Date.now()}`,
        question,
        prefix,
        topic: params.currentTopic,
        concept,
        subConcept,
        difficulty: params.difficulty,
        questionType,
        focusConcepts: [concept],
        purpose: `Test ${concept} (${subConcept})`,
        reason
    };
}
function getSessionState(sessionId) {
    return sessionsStore.get(sessionId) || loadInterviewsFromDisk()[sessionId];
}
async function evaluateAnswer(question, answer, topic, difficulty, candidate) {
    const currContext = (0, curriculumService_1.getCurriculumContextForTopic)(topic);
    if (genAI) {
        try {
            const model = genAI.getGenerativeModel({
                model: 'gemini-1.5-flash',
                generationConfig: { responseMimeType: 'application/json' }
            });
            const prompt = `Evaluate candidate response strictly as a senior AI engineering interviewer.

Topic: ${topic}
Objectives: ${currContext.objectives.join('; ')}
Target Level: ${difficulty}
Question Asked: "${question}"
Candidate Answer: "${answer}"

Analyze and return JSON ONLY:
{
  "score": 85,
  "correctness": "correct|mostly_correct|partially_correct|incorrect|unknown",
  "technicalDepth": "beginner|intermediate|advanced",
  "strengths": ["Clear explanation"],
  "missingConcepts": ["reranking", "retrieval precision"],
  "misconceptions": [],
  "difficultyRecommendation": "increase|maintain|decrease",
  "followUpRequired": true,
  "recommendedFocus": "retrieval quality",
  "decision": "FOLLOW_UP|DEEPEN|INCREASE_DIFFICULTY|DECREASE_DIFFICULTY|CHANGE_TOPIC|CLARIFY"
}`;
            const res = await model.generateContent(prompt);
            const text = res.response.text();
            if (text) {
                const parsed = JSON.parse(text);
                return {
                    score: parsed.score ?? 75,
                    correctness: parsed.correctness || 'mostly_correct',
                    technicalDepth: parsed.technicalDepth || 'intermediate',
                    accuracy: parsed.score ? parsed.score / 100 : 0.75,
                    depth: parsed.technicalDepth === 'advanced' ? 0.9 : 0.7,
                    reasoning: parsed.score ? parsed.score / 100 : 0.75,
                    communication: 0.85,
                    conceptsMentioned: parsed.strengths || [],
                    demonstratedConcepts: parsed.strengths || [],
                    missingConcepts: parsed.missingConcepts || [],
                    misconceptions: parsed.misconceptions || [],
                    strengths: parsed.strengths || ['Responded to question'],
                    weaknesses: parsed.missingConcepts ? parsed.missingConcepts.map((m) => `Omitted ${m}`) : [],
                    difficultyRecommendation: parsed.difficultyRecommendation || 'maintain',
                    followUpRequired: parsed.followUpRequired ?? true,
                    recommendedFocus: parsed.recommendedFocus || 'Next technical topic',
                    decision: parsed.decision || 'FOLLOW_UP',
                    difficultyDelta: parsed.difficultyRecommendation === 'increase' ? 1 : parsed.difficultyRecommendation === 'decrease' ? -1 : 0
                };
            }
        }
        catch (err) {
            console.warn('Gemini API evaluation failed, using rule fallback:', err);
        }
    }
    const currDay = (0, curriculumService_1.getCurriculum)().days.find((d) => d.title.toLowerCase().includes(topic.toLowerCase()));
    return (0, evaluatorService_1.evaluateAnswerFallback)(question, answer, topic, difficulty, currDay);
}
async function generateFinalReport(state) {
    const evaluations = state.history.map((h) => ({
        topic: h.topic,
        question: h.question,
        answer: h.answer || 'No answer provided',
        eval: h.evaluation
    }));
    const totalScore = Math.round(evaluations.reduce((acc, curr) => acc + (curr.eval?.score || 70), 0) / (evaluations.length || 1));
    const technicalKnowledge = Math.round(evaluations.reduce((acc, curr) => acc + (curr.eval?.accuracy || 0.75) * 100, 0) / (evaluations.length || 1));
    const problemSolving = Math.round(evaluations.reduce((acc, curr) => acc + (curr.eval?.reasoning || 0.75) * 100, 0) / (evaluations.length || 1));
    const practicalUnderstanding = Math.round(evaluations.reduce((acc, curr) => acc + (curr.eval?.depth || 0.7) * 100, 0) / (evaluations.length || 1));
    const communication = Math.round(evaluations.reduce((acc, curr) => acc + (curr.eval?.communication || 0.8) * 100, 0) / (evaluations.length || 1));
    const technicalDepth = Math.round(technicalKnowledge * 0.5 + practicalUnderstanding * 0.5);
    const confidenceClarity = Math.round(communication * 0.6 + problemSolving * 0.4);
    const allStrengths = evaluations.flatMap((e) => e.eval?.strengths || []);
    const allWeaknesses = evaluations.flatMap((e) => e.eval?.weaknesses || []);
    const allMissingConcepts = evaluations.flatMap((e) => e.eval?.missingConcepts || []);
    const uniqueStrengths = Array.from(new Set(allStrengths)).slice(0, 4);
    const uniqueGaps = Array.from(new Set([...allWeaknesses, ...allMissingConcepts])).slice(0, 4);
    const nextRecommendations = [
        `1. Review Model Context Protocol (MCP) tool lifecycle and agent memory architectures (Day 23).`,
        `2. Practice designing production hybrid retrieval RAG pipelines with BM25 + vector re-ranking (Days 10-11).`,
        `3. Study RAG evaluation frameworks (Ragas / TruLens) and production observability metrics (Day 29).`,
        `4. Implement end-to-end containerized deployment with Docker, Kubernetes & security guardrails (Days 27-28).`
    ];
    const summary = `Candidate ${state.candidate.member.name} completed a ${state.history.length}-question adaptive interview across ${state.coveredTopics.length} core curriculum topics (${state.coveredTopics.join(', ')}). Overall Score: ${totalScore}/100 with key strengths in ${uniqueStrengths[0] || 'core concepts'}.`;
    const questionEvaluations = evaluations.map((e) => ({
        topic: e.topic,
        question: e.question,
        candidateAnswer: e.answer,
        score: e.eval?.score || 75,
        feedback: e.eval?.strengths?.[0] || 'Technical evaluation completed',
        strengths: e.eval?.strengths || ['Good attempt'],
        improvements: e.eval?.weaknesses || ['Could expand on trade-offs']
    }));
    return {
        summary,
        overallScore: totalScore,
        technicalKnowledge,
        problemSolving,
        practicalUnderstanding,
        communication,
        technicalDepth,
        confidenceClarity,
        strengths: uniqueStrengths.length ? uniqueStrengths : ['Solid conceptual understanding of AI engineering'],
        gaps: uniqueGaps.length ? uniqueGaps : ['Needs deeper exposure to production system trade-offs'],
        next: nextRecommendations,
        questionEvaluations
    };
}
