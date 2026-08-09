import { Candidate, Curriculum, FinalReport, InterviewState } from '../types';

const API_BASE = '/api';

async function safeParseJson(res: Response): Promise<any> {
  const text = await res.text();
  if (!text || !text.trim()) {
    return {
      success: false,
      error: {
        code: 'SERVER_OFFLINE',
        message: 'Backend server is offline or returned an empty response. Please ensure backend is running on http://localhost:5000.'
      }
    };
  }
  try {
    return JSON.parse(text);
  } catch (err) {
    return {
      success: false,
      error: {
        code: 'INVALID_JSON',
        message: 'Unable to parse server response. Please make sure the backend Express server is running (cd backend && npm run dev).'
      }
    };
  }
}

export async function loginApi(email: string, password: string): Promise<any> {
  try {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    return await safeParseJson(res);
  } catch (err: any) {
    return {
      success: false,
      error: { code: 'NETWORK_ERROR', message: 'Network connection failed. Please verify backend is running on http://localhost:5000.' }
    };
  }
}

export async function registerApi(data: {
  name: string;
  email: string;
  password: string;
  jobRole?: string;
  yearsExperience?: number;
  education?: string;
  completedDays?: number[];
  skippedDays?: number[];
}): Promise<any> {
  try {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return await safeParseJson(res);
  } catch (err: any) {
    return {
      success: false,
      error: { code: 'NETWORK_ERROR', message: 'Network connection failed. Please verify backend is running on http://localhost:5000.' }
    };
  }
}

export async function fetchMeApi(userId: string): Promise<any> {
  try {
    const res = await fetch(`${API_BASE}/auth/me?userId=${encodeURIComponent(userId)}`);
    const json = await safeParseJson(res);
    if (json.success && json.data) {
      return json.data;
    }
  } catch (err) {
    console.warn('fetchMeApi failed:', err);
  }
  return null;
}

export async function fetchCandidates(): Promise<Candidate[]> {
  try {
    const res = await fetch(`${API_BASE}/candidates`);
    const json = await safeParseJson(res);
    if (json.success && Array.isArray(json.data)) {
      return json.data;
    }
  } catch (err) {
    console.warn('Backend offline, using mock candidates:', err);
  }

  return [
    {
      id: 'CAND-001',
      name: 'Sarah Johnson',
      jobRole: 'Senior Data Engineer',
      experience: 9,
      education: 'MS Computer Science',
      readinessScore: 88,
      completedCount: 23,
      skippedCount: 1,
      strengthTopics: ['RAG', 'Vector Databases', 'Prompt Engineering'],
      weakTopics: ['MCP', 'Production AI'],
      member: {
        id: 'CAND-001',
        name: 'Sarah Johnson',
        jobRole: 'Senior Data Engineer',
        yearsExperience: 9,
        education: 'MS Computer Science',
        status: 'COMPLETED'
      }
    }
  ];
}

export async function fetchCandidateDetail(id: string): Promise<any> {
  try {
    const res = await fetch(`${API_BASE}/candidate/${id}`);
    const json = await safeParseJson(res);
    if (json.success && json.data) {
      return json.data;
    }
  } catch (err) {
    console.warn(`Error fetching candidate ${id}:`, err);
  }
  return null;
}

export async function fetchCurriculum(): Promise<Curriculum | null> {
  try {
    const res = await fetch(`${API_BASE}/curriculum`);
    const json = await safeParseJson(res);
    if (json.success && json.data) {
      return json.data;
    }
  } catch (err) {
    console.warn('Backend curriculum endpoint unreachable:', err);
  }
  return null;
}

export async function startInterviewSessionApi(sessionId: string, candidate: Candidate): Promise<any> {
  try {
    const res = await fetch(`${API_BASE}/interview`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId, candidate })
    });
    return await safeParseJson(res);
  } catch (err: any) {
    return {
      success: false,
      error: { code: 'NETWORK_ERROR', message: 'Network connection failed. Please verify backend is running on http://localhost:5000.' }
    };
  }
}

export async function submitAnswerTurnApi(sessionId: string, message: string): Promise<any> {
  try {
    const res = await fetch(`${API_BASE}/interview`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId, message })
    });
    return await safeParseJson(res);
  } catch (err: any) {
    return {
      success: false,
      error: { code: 'NETWORK_ERROR', message: 'Network connection failed. Please verify backend is running on http://localhost:5000.' }
    };
  }
}

export async function fetchInterviewSessionApi(sessionId: string): Promise<InterviewState | null> {
  try {
    const res = await fetch(`${API_BASE}/interview/${sessionId}`);
    const json = await safeParseJson(res);
    if (json.success && json.data) {
      return json.data;
    }
  } catch (err) {
    console.warn(`Session ${sessionId} fetch failed:`, err);
  }
  return null;
}

export async function fetchInterviewReportApi(sessionId: string): Promise<FinalReport | null> {
  try {
    const res = await fetch(`${API_BASE}/interview/${sessionId}/report`);
    const json = await safeParseJson(res);
    if (json.success && json.data) {
      return json.data;
    }
  } catch (err) {
    console.warn(`Report for session ${sessionId} fetch failed:`, err);
  }
  return null;
}
