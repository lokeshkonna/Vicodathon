import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { fetchCandidates } from './services/api';
import { Candidate } from './types';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ProtectedRoute } from './components/ProtectedRoute';
import { LandingPage } from './pages/LandingPage';
import { CandidateDashboard } from './pages/CandidateDashboard';
import { LearningJourneyPage } from './pages/LearningJourneyPage';
import { InterviewSetupPage } from './pages/InterviewSetupPage';
import { InterviewRoomPage } from './pages/InterviewRoomPage';
import { InterviewCompletedPage } from './pages/InterviewCompletedPage';
import { InterviewReportPage } from './pages/InterviewReportPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';

function AppRoutes() {
  const { candidate, setCandidateProfile } = useAuth();
  const [candidatesList, setCandidatesList] = useState<Candidate[]>([]);
  const [sessionId, setSessionId] = useState<string>(`session-${Date.now()}`);

  useEffect(() => {
    fetchCandidates().then((list) => {
      if (list && list.length > 0) {
        setCandidatesList(list);
      }
    });
  }, []);

  const activeCandidate = candidate || (candidatesList.length > 0 ? candidatesList[0] : null);

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-brand-500 selection:text-white">
      <Navbar />

      <main className="flex-1">
        <Routes>
          {/* Public Routes */}
          <Route
            path="/"
            element={
              <LandingPage
                activeCandidate={activeCandidate}
                allCandidates={candidatesList}
                onSelectCandidate={(c) => setCandidateProfile(c)}
              />
            }
          />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <CandidateDashboard
                  activeCandidate={activeCandidate}
                  allCandidates={candidatesList}
                  onSelectCandidate={(c) => setCandidateProfile(c)}
                />
              </ProtectedRoute>
            }
          />

          <Route
            path="/learning-journey"
            element={
              <ProtectedRoute>
                <LearningJourneyPage activeCandidate={activeCandidate} />
              </ProtectedRoute>
            }
          />

          <Route
            path="/interview/setup"
            element={
              <ProtectedRoute>
                <InterviewSetupPage
                  activeCandidate={activeCandidate}
                  onSessionStarted={(id) => setSessionId(id)}
                />
              </ProtectedRoute>
            }
          />

          <Route
            path="/interview"
            element={
              <ProtectedRoute>
                <InterviewRoomPage
                  sessionId={sessionId}
                  activeCandidate={activeCandidate}
                  onInterviewCompleted={(id) => setSessionId(id)}
                />
              </ProtectedRoute>
            }
          />

          <Route
            path="/interview/completed"
            element={
              <ProtectedRoute>
                <InterviewCompletedPage
                  sessionId={sessionId}
                  activeCandidate={activeCandidate}
                />
              </ProtectedRoute>
            }
          />

          <Route
            path="/interview/report"
            element={
              <ProtectedRoute>
                <InterviewReportPage
                  sessionId={sessionId}
                  activeCandidate={activeCandidate}
                />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
