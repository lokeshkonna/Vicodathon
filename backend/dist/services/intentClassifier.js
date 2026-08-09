"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.classifyUserIntent = classifyUserIntent;
const generative_ai_1 = require("@google/generative-ai");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || process.env.AI_API_KEY;
let genAI = null;
if (apiKey) {
    try {
        genAI = new generative_ai_1.GoogleGenerativeAI(apiKey);
    }
    catch (err) {
        console.warn('Failed to initialize GoogleGenerativeAI for Intent Classification:', err);
    }
}
/**
 * AI-Driven Context-Aware Intent Classifier
 */
async function classifyUserIntent(params) {
    const text = params.message.trim();
    // Try Gemini AI Model first for contextual intelligence
    if (genAI) {
        try {
            const model = genAI.getGenerativeModel({
                model: 'gemini-1.5-flash',
                generationConfig: { responseMimeType: 'application/json' }
            });
            const promptText = `You are a context-aware conversational intent classifier for an AI technical interviewer.

Current Interview State: "${params.currentState}"
Current Question Asked by AI: "${params.currentQuestion || 'N/A'}"
Current Topic: "${params.currentTopic || 'N/A'}"
Recent Conversation Context:
${params.history.slice(-4).map((h) => `${h.role.toUpperCase()}: ${h.content}`).join('\n')}

Candidate Message: "${text}"

RULES:
1. ONLY classify as "READY_CONFIRMATION" if Current Interview State is "WAITING_FOR_READY" or "GREETING".
2. If Current Interview State is "WAITING_FOR_ANSWER", do NOT classify "ok", "yes", "sure" as "READY_CONFIRMATION".
3. Only classify as "TECHNICAL_ANSWER" if Current Interview State is "WAITING_FOR_ANSWER" AND candidate is responding to the question.

Return JSON strictly:
{
  "intent": "GREETING|READY_CONFIRMATION|FAREWELL|THANK_YOU|TECHNICAL_ANSWER|TECHNICAL_QUESTION|CLARIFICATION_REQUEST|REPEAT_REQUEST|DON'T_KNOW|CONFUSION|HINT_REQUEST|OFF_TOPIC|TOPIC_REQUEST|TECHNICAL_EXPLANATION_REQUEST|GENERAL_CONVERSATION|INTERVIEW_CONTROL",
  "confidence": 0.95,
  "reasoning": "Explanation based on state and message"
}`;
            const response = await model.generateContent(promptText);
            const outputStr = response.response.text();
            if (outputStr) {
                const parsed = JSON.parse(outputStr);
                if (parsed.intent) {
                    return {
                        intent: parsed.intent,
                        confidence: parsed.confidence || 0.9,
                        reasoning: parsed.reasoning || 'AI intent classification'
                    };
                }
            }
        }
        catch (err) {
            console.warn('Gemini intent classification fallback to context rules engine:', err);
        }
    }
    // Context-Aware Rules Engine
    return classifyIntentByContextRules(text, params.history, params.currentState, params.currentQuestion);
}
/**
 * Context-Aware Fallback Intent Classifier Engine
 */
function classifyIntentByContextRules(text, history, currentState, currentQuestion) {
    const clean = text.toLowerCase().replace(/[^\w\s]/g, '').trim();
    const wordCount = text.split(/\s+/).length;
    const lastAiMsg = history.filter((h) => h.role === 'assistant').pop()?.content.toLowerCase() || '';
    // 1. READY_CONFIRMATION check (ONLY when in WAITING_FOR_READY stage!)
    if (currentState === 'WAITING_FOR_READY' || currentState === 'GREETING' || history.length <= 1) {
        if (clean.includes('ready') ||
            clean.includes('start') ||
            clean.includes('begin') ||
            clean === 'yes' ||
            clean === 'yes i am ready' ||
            clean === 'im ready' ||
            clean === 'yep' ||
            clean === 'yeah' ||
            clean === 'sure' ||
            clean === 'ok' ||
            clean === 'okay' ||
            clean === 'lets go' ||
            clean === 'lets do it') {
            return {
                intent: 'READY_CONFIRMATION',
                confidence: 0.99,
                reasoning: 'Candidate confirmed readiness during WAITING_FOR_READY stage.'
            };
        }
    }
    // 2. OFF_TOPIC
    if (clean.includes('weather') || clean.includes('football') || clean.includes('movie') || clean.includes('game')) {
        return { intent: 'OFF_TOPIC', confidence: 0.95, reasoning: 'Unrelated off-topic query' };
    }
    // 3. GREETING
    if (clean === 'good morning' ||
        clean === 'good afternoon' ||
        clean === 'good evening' ||
        clean === 'hello' ||
        clean === 'hi' ||
        clean === 'hey' ||
        clean === 'hey there') {
        return { intent: 'GREETING', confidence: 0.98, reasoning: 'Explicit greeting message' };
    }
    // 4. THANK YOU
    if (clean.includes('thank you') || clean === 'thanks') {
        return { intent: 'THANK_YOU', confidence: 0.98, reasoning: 'Expressing gratitude' };
    }
    // 5. REPEAT_REQUEST
    if (clean.includes('repeat') || clean.includes('say that again') || clean.includes('what was the question')) {
        return { intent: 'REPEAT_REQUEST', confidence: 0.98, reasoning: 'Candidate requested question repetition' };
    }
    // 6. CONFUSION / CLARIFICATION_REQUEST ("I don't understand")
    if (clean.includes('dont understand') ||
        clean.includes('do not understand') ||
        clean.includes('confused') ||
        clean.includes('unclear')) {
        return { intent: 'CONFUSION', confidence: 0.95, reasoning: 'Candidate expressed confusion about current question' };
    }
    // 7. DON'T KNOW
    if (clean === 'i dont know' ||
        clean === 'i do not know' ||
        clean === 'idk' ||
        clean === 'no idea' ||
        clean === 'not sure' ||
        clean.includes('dont know how') ||
        clean.includes('do not know how')) {
        return { intent: 'DON\'T_KNOW', confidence: 0.98, reasoning: 'Candidate expressed lack of knowledge' };
    }
    // 8. TECHNICAL_EXPLANATION_REQUEST ("What does RAG mean?")
    if (clean.includes('what does rag mean') ||
        clean.includes('what is rag') ||
        clean.includes('what is an embedding') ||
        clean.includes('definition of') ||
        (clean.startsWith('what is ') && (clean.includes('rag') || clean.includes('vector') || clean.includes('embedding') || clean.includes('mcp') || clean.includes('agent')))) {
        return { intent: 'TECHNICAL_EXPLANATION_REQUEST', confidence: 0.95, reasoning: 'Candidate asked for technical concept definition' };
    }
    // 9. GENERAL_CONVERSATION ("how are you?", "I'm nervous")
    if (clean.includes('how are you') || clean.includes('nervous') || clean.includes('excited') || clean.includes('nice to meet you')) {
        return { intent: 'GENERAL_CONVERSATION', confidence: 0.95, reasoning: 'General conversational social statement' };
    }
    // 10. Default to TECHNICAL_ANSWER ONLY if we are in WAITING_FOR_ANSWER stage
    if (currentState === 'WAITING_FOR_ANSWER') {
        return { intent: 'TECHNICAL_ANSWER', confidence: 0.85, reasoning: 'Candidate responded during WAITING_FOR_ANSWER stage' };
    }
    return { intent: 'GENERAL_CONVERSATION', confidence: 0.75, reasoning: 'Fallback conversational response' };
}
