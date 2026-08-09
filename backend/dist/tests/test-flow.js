"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const userService_1 = require("../services/userService");
const aiEngine_1 = require("../services/aiEngine");
async function testFull8TurnAdaptiveProgression() {
    console.log('🧪 Starting Verification of 8-Turn Adaptive Concept Progression & Zero Semantic Repetition...\n');
    const testEmail = `lokesh.progression.${Date.now()}@example.com`;
    const testPassword = 'SecurePassword123!';
    // Register Candidate Lokesh
    const regResult = await (0, userService_1.registerUser)({
        name: 'Lokesh',
        email: testEmail,
        password: testPassword,
        jobRole: 'AI Engineer',
        yearsOfExperience: 3,
        education: 'BS Computer Science',
        completedDays: [1, 2, 3, 4, 5, 7, 8, 10, 11, 12, 13, 16, 21, 22, 23]
    });
    const user = (0, userService_1.getUserById)(regResult.user.id);
    const sessionId = `session-progression-${Date.now()}`;
    // Start Session
    await (0, aiEngine_1.startInterviewSession)(sessionId, user.candidate);
    // 1. Candidate sends "YES i am ready"
    console.log('--- TURN 1: Candidate confirms readiness ---');
    const readyRes = await (0, aiEngine_1.processAnswerTurn)(sessionId, 'YES i am ready');
    console.log(`Q1 Asked: "${readyRes.reply}"\n`);
    // Candidate Answer 1: open-book analogy
    console.log('--- TURN 2: Candidate Answer 1 (RAG open-book analogy) ---');
    const ans1 = 'RAG turns the LLM from a closed-book system into an open-book system by retrieving external information.';
    console.log(`Candidate: "${ans1}"`);
    const turn2Res = await (0, aiEngine_1.processAnswerTurn)(sessionId, ans1);
    console.log(`Q2 Asked (Concept: retrieval mechanism):\n"${turn2Res.reply}"\n`);
    // Candidate Answer 2: embeddings & vector similarity
    console.log('--- TURN 3: Candidate Answer 2 (Embeddings & Vector Similarity) ---');
    const ans2 = 'It uses embeddings and vector similarity.';
    console.log(`Candidate: "${ans2}"`);
    const turn3Res = await (0, aiEngine_1.processAnswerTurn)(sessionId, ans2);
    console.log(`Q3 Asked (Concept: top-k trade-offs):\n"${turn3Res.reply}"\n`);
    // Candidate Answer 3: top-k trade-offs
    console.log('--- TURN 4: Candidate Answer 3 (Top-k recall vs noise vs latency) ---');
    const ans3 = 'Top-k balances recall against noise, latency, and cost, but high top-k introduces irrelevant documents and Lost in the Middle.';
    console.log(`Candidate: "${ans3}"`);
    const turn4Res = await (0, aiEngine_1.processAnswerTurn)(sessionId, ans3);
    console.log(`Q4 Asked (Concept: semantic similarity failure modes):\n"${turn4Res.reply}"\n`);
    // Candidate Answer 4: semantic similarity failure modes
    console.log('--- TURN 5: Candidate Answer 4 (Semantic noise & context poisoning) ---');
    const ans4 = 'Semantic similarity alone can retrieve contextually related noise that dilutes the prompt or causes context poisoning.';
    console.log(`Candidate: "${ans4}"`);
    const turn5Res = await (0, aiEngine_1.processAnswerTurn)(sessionId, ans4);
    console.log(`Q5 Asked (Concept: retriever evaluation metrics):\n"${turn5Res.reply}"\n`);
    // Candidate Answer 5: retriever evaluation metrics
    console.log('--- TURN 6: Candidate Answer 5 (Golden dataset, Recall@k, Precision@k, MRR, nDCG) ---');
    const ans5 = 'I evaluate retrieval using a Golden Dataset with metrics like Recall@k, Precision@k, MRR, and nDCG.';
    console.log(`Candidate: "${ans5}"`);
    const turn6Res = await (0, aiEngine_1.processAnswerTurn)(sessionId, ans5);
    console.log(`Q6 Asked (Concept: retriever evaluation interpretation):\n"${turn6Res.reply}"\n`);
    if (!turn6Res.reply?.includes('Recall@10') && !turn6Res.reply?.includes('95%') && !turn6Res.reply?.includes('Precision@10')) {
        throw new Error('Test Failed: Q6 must probe metrics interpretation (Recall@10 = 95% vs Precision@10 = 30%) rather than repeating retriever evaluation definitions!');
    }
    // Candidate Answer 6: metrics interpretation
    console.log('--- TURN 7: Candidate Answer 6 (Interpreting Recall vs Precision imbalance) ---');
    const ans6 = 'High recall with low precision means the retriever fetches the right document but surrounds it with 70% irrelevant noise. I would investigate reranking.';
    console.log(`Candidate: "${ans6}"`);
    const turn7Res = await (0, aiEngine_1.processAnswerTurn)(sessionId, ans6);
    console.log(`Q7 Asked (Concept: reranking optimization):\n"${turn7Res.reply}"\n`);
    // Candidate Answer 7: reranking optimization
    console.log('--- TURN 8: Candidate Answer 7 (Bi-Encoder top-50 + Cross-Encoder top-5) ---');
    const ans7 = 'Use a fast Bi-Encoder vector search for top-50 candidate retrieval, then apply a Cross-Encoder reranker to narrow to top-5 high-precision documents.';
    console.log(`Candidate: "${ans7}"`);
    const turn8Res = await (0, aiEngine_1.processAnswerTurn)(sessionId, ans7);
    console.log(`Q8 Asked (Concept: evaluating reranking impact):\n"${turn8Res.reply}"\n`);
    // Inspect Session State for Repetitions
    const state = (0, aiEngine_1.getSessionState)(sessionId);
    const askedQuestions = state.history.map((h) => h.question);
    const askedConcepts = state.testedConcepts || [];
    console.log('--- FINAL SESSION INSPECTION ---');
    console.log(`Total Questions Asked: ${askedQuestions.length}`);
    console.log(`Tested Concepts Ledger: [${askedConcepts.join(', ')}]`);
    // Verify Zero Duplicate Question Strings
    const uniqueQuestions = new Set(askedQuestions);
    if (uniqueQuestions.size !== askedQuestions.length) {
        throw new Error(`CRITICAL BUG: Duplicate questions detected in session! Unique: ${uniqueQuestions.size}, Total: ${askedQuestions.length}`);
    }
    // Verify Zero Duplicate Concepts
    const uniqueConcepts = new Set(askedConcepts);
    if (uniqueConcepts.size !== askedConcepts.length) {
        throw new Error(`CRITICAL BUG: Duplicate concepts tested! Unique: ${uniqueConcepts.size}, Total: ${askedConcepts.length}`);
    }
    console.log('\n🎉 ALL 8 TURNS PASSED WITH 100% DISTINCT CONCEPTS & ZERO REPETITION!');
}
testFull8TurnAdaptiveProgression().catch((err) => {
    console.error('❌ Test Failed with Error:', err);
    process.exit(1);
});
