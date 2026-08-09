"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.evaluateAnswerFallback = evaluateAnswerFallback;
/**
 * Dynamic Structured Answer Evaluator with Varied Natural Evaluation Phrases
 */
function evaluateAnswerFallback(question, answer, topic, difficulty, curriculumDay) {
    const trimmed = answer.trim();
    const lowerAnswer = trimmed.toLowerCase();
    const wordCount = trimmed.split(/\s+/).length;
    // Check for candidate analogies or key conceptual terms
    let relevanceAnalogy = undefined;
    if (lowerAnswer.includes('open-book') || lowerAnswer.includes('open book')) {
        relevanceAnalogy = 'open-book exam';
    }
    else if (lowerAnswer.includes('dictionary') || lowerAnswer.includes('phonebook')) {
        relevanceAnalogy = 'dictionary lookup';
    }
    else if (lowerAnswer.includes('pipeline') || lowerAnswer.includes('filtering process')) {
        relevanceAnalogy = 'multi-stage filtering pipeline';
    }
    // Case 1: Candidate doesn't know / extremely short / "I don't know"
    if (wordCount < 4 ||
        lowerAnswer.includes('dont know') ||
        lowerAnswer.includes("don't know") ||
        lowerAnswer.includes('idk') ||
        lowerAnswer.includes('no idea') ||
        lowerAnswer.includes('not sure')) {
        return {
            score: 30,
            correctness: 'incorrect',
            technicalDepth: 'beginner',
            accuracy: 0.3,
            depth: 0.2,
            reasoning: 0.2,
            communication: 0.4,
            conceptsMentioned: [],
            demonstratedConcepts: [],
            missingConcepts: curriculumDay?.objectives || ['Core technical concepts', 'Practical implementation details'],
            misconceptions: ['Candidate expressed uncertainty or gave extremely brief response'],
            strengths: ['Responded to interviewer prompt'],
            weaknesses: ['Lacks basic conceptual understanding or gave non-technical answer'],
            difficultyRecommendation: 'decrease',
            followUpRequired: true,
            recommendedFocus: 'Foundational concept simplification and clarification',
            decision: 'CLARIFY',
            difficultyDelta: -1,
            needsFollowUp: true,
            feedbackPrefix: "Let's simplify this. Think about what happens between the user query and the retrieved documents."
        };
    }
    // Concept Extraction
    const demonstratedConcepts = [];
    if (lowerAnswer.includes('retriev') && (lowerAnswer.includes('llm') || lowerAnswer.includes('model')))
        demonstratedConcepts.push('retrieval to generation pipeline');
    if (lowerAnswer.includes('embedding') || lowerAnswer.includes('vector'))
        demonstratedConcepts.push('embeddings and vector similarity');
    if (lowerAnswer.includes('bm25') || lowerAnswer.includes('keyword'))
        demonstratedConcepts.push('sparse keyword search (BM25)');
    if (lowerAnswer.includes('rerank') || lowerAnswer.includes('cross-encoder'))
        demonstratedConcepts.push('cross-encoder reranking');
    if (lowerAnswer.includes('top-k') || lowerAnswer.includes('top k'))
        demonstratedConcepts.push('top-k chunk retrieval');
    if (lowerAnswer.includes('chunk') || lowerAnswer.includes('splitter'))
        demonstratedConcepts.push('document chunking');
    if (lowerAnswer.includes('evaluat') || lowerAnswer.includes('ragas'))
        demonstratedConcepts.push('RAG evaluation metrics');
    let score = 75;
    let correctness = 'mostly_correct';
    let technicalDepth = 'intermediate';
    let difficultyRecommendation = 'maintain';
    let decision = 'FOLLOW_UP';
    let recommendedFocus = 'General follow-up';
    let feedbackPrefix = "That's a good starting point.";
    const missingConcepts = [];
    const strengths = [];
    const weaknesses = [];
    if (demonstratedConcepts.length >= 3 || (wordCount > 25 && lowerAnswer.includes('rerank'))) {
        score = 92;
        correctness = 'correct';
        technicalDepth = 'advanced';
        difficultyRecommendation = 'increase';
        decision = 'INCREASE_DIFFICULTY';
        recommendedFocus = 'Production system design trade-offs and latency';
        feedbackPrefix = relevanceAnalogy
            ? `That's a strong explanation using the ${relevanceAnalogy} concept!`
            : "That's a strong explanation. You correctly connected the underlying pipeline components.";
        strengths.push('Demonstrated deep architectural reasoning and tool familiarity');
        if (!lowerAnswer.includes('latency'))
            missingConcepts.push('latency vs accuracy trade-offs');
    }
    else if (demonstratedConcepts.includes('embeddings and vector similarity') || lowerAnswer.includes('similarity')) {
        score = 84;
        correctness = 'mostly_correct';
        technicalDepth = 'intermediate';
        difficultyRecommendation = 'increase';
        decision = 'DEEPEN';
        recommendedFocus = 'Vector similarity metrics and reranking mechanics';
        feedbackPrefix = relevanceAnalogy
            ? `That's a useful ${relevanceAnalogy}.`
            : 'You mentioned vector similarity. That is a core pillar of semantic retrieval.';
        strengths.push('Understands vector representation of semantic meaning');
        missingConcepts.push('reranking', 'retrieval precision vs recall');
    }
    else if (lowerAnswer.includes('top-k') || lowerAnswer.includes('top k')) {
        score = 68;
        correctness = 'partially_correct';
        technicalDepth = 'beginner';
        difficultyRecommendation = 'maintain';
        decision = 'FOLLOW_UP';
        recommendedFocus = 'Limitations of high top-k and retrieval precision';
        feedbackPrefix = "You're on the right track. You recognized that top-k controls document volume.";
        strengths.push('Recognized top-k retrieval volume');
        weaknesses.push('Increasing top-k introduces noisy context');
        missingConcepts.push('retrieval precision', 'reranking', 'context window overflow');
    }
    else if (lowerAnswer.includes('open-book') || lowerAnswer.includes('open book') || lowerAnswer.includes('retriev')) {
        score = 78;
        correctness = 'mostly_correct';
        technicalDepth = 'beginner';
        difficultyRecommendation = 'maintain';
        decision = 'FOLLOW_UP';
        recommendedFocus = 'Retrieval quality and chunking strategy';
        feedbackPrefix = relevanceAnalogy
            ? `That's a useful ${relevanceAnalogy} analogy.`
            : "That's a good foundation. You captured the main idea of external knowledge retrieval.";
        strengths.push('Understands external retrieval concept');
        missingConcepts.push('embeddings', 'vector similarity', 'reranking');
    }
    else {
        score = Math.min(85, Math.max(60, 60 + wordCount + demonstratedConcepts.length * 5));
        correctness = score >= 80 ? 'correct' : 'partially_correct';
        technicalDepth = score >= 80 ? 'intermediate' : 'beginner';
        decision = score >= 80 ? 'DEEPEN' : 'FOLLOW_UP';
        feedbackPrefix = "Thanks for walking me through your logic.";
        strengths.push('Addressed prompt with relevant vocabulary');
        missingConcepts.push('System trade-offs');
    }
    const isIncrease = difficultyRecommendation === 'increase';
    const isDecrease = difficultyRecommendation === 'decrease';
    const difficultyDelta = isIncrease ? 1 : isDecrease ? -1 : 0;
    const isClarify = decision === 'CLARIFY';
    const isFollowUp = decision === 'FOLLOW_UP';
    return {
        score,
        correctness,
        technicalDepth,
        accuracy: Math.min(0.95, score / 100),
        depth: technicalDepth === 'advanced' ? 0.9 : technicalDepth === 'intermediate' ? 0.75 : 0.5,
        reasoning: score >= 80 ? 0.85 : 0.65,
        communication: wordCount >= 10 ? 0.85 : 0.6,
        conceptsMentioned: demonstratedConcepts,
        demonstratedConcepts,
        missingConcepts: Array.from(new Set(missingConcepts)),
        misconceptions: [],
        strengths,
        weaknesses,
        difficultyRecommendation,
        followUpRequired: isFollowUp || isClarify,
        recommendedFocus,
        decision,
        difficultyDelta,
        needsFollowUp: isFollowUp || isClarify,
        relevanceAnalogy,
        feedbackPrefix
    };
}
