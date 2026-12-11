import { useCallback, useEffect, useState } from 'react';
import { ActiveSessionView } from './components/ActiveSessionView';
import { AddScheduleModal } from './components/AddScheduleModal';
import { AllowlistView } from './components/AllowlistView';
import { AuthScreen } from './components/AuthScreen';
import { DashboardView } from './components/DashboardView';
import { FeedbackModal } from './components/FeedbackModal';
import { PreStartModal } from './components/PreStartModal';
import { PushToast } from './components/PushToast';
import { SchedulesView } from './components/SchedulesView';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import type {
  ActiveSession,
  AppItem,
  AppState,
  FeedbackInfo,
  PeriodDays,
  StudySchedule,
  ViewName,
} from './types';
import { api } from './utils/api';
import { clearState, loadState, saveState } from './utils/storage';

export function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [activeView, setActiveView] = useState<ViewName>('dashboard');
  const [pendingSchedule, setPendingSchedule] = useState<StudySchedule | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [session, setSession] = useState<ActiveSession | null>(null);
  const [feedback, setFeedback] = useState<FeedbackInfo | null>(null);
  const [pushToastMsg, setPushToastMsg] = useState<string | null>(null);

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    let cancelled = false;
    api
      .getState()
      .then((serverState) => {
        if (!cancelled) {
          setState(serverState);
        }
      })
      .catch((err) => {
        console.error('Failed to load state from backend:', err);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const showSessionCompleteFeedback = useCallback(
    (firstToday: boolean, nextStreak: number) => {
      setFeedback({
        icon: '🎉',
        title: 'Session Complete!',
        body: firstToday
          ? `Daily goal complete! Your streak is now ${nextStreak} days 🔥.`
          : `Extra session completed! Your ${nextStreak}-day streak is locked in.`,
      });
    },
    []
  );

  const completeSession = useCallback(async () => {
    const activeSessionId = session?.id;
    const wasCompletedToday = state.completedToday;
    setSession(null);
    setActiveView('dashboard');

    if (activeSessionId) {
      try {
        const res = await api.completeSession(activeSessionId);
        setState(res.state);
        showSessionCompleteFeedback(!wasCompletedToday, res.state.streak);
        return;
      } catch (err) {
        console.error('Failed to complete session on backend:', err);
      }
    }

    setState((prev) => {
      const firstToday = !prev.completedToday;
      const nextStreak = firstToday ? prev.streak + 1 : prev.streak;
      const nextBest = Math.max(prev.bestStreak, nextStreak);
      const nextFreezes =
        firstToday && nextStreak % 7 === 0 ? prev.freezes + 1 : prev.freezes;

      showSessionCompleteFeedback(firstToday, nextStreak);

      return {
        ...prev,
        completedToday: true,
        streak: nextStreak,
        bestStreak: nextBest,
        freezes: nextFreezes,
      };
    });
  }, [session, state.completedToday, showSessionCompleteFeedback]);

  const skipPhase = useCallback(() => {
    if (!session) return;
    if (session.phase === 'focus') {
      if (session.id) {
        api.updateSessionPhase(session.id, 'short_break').catch((err) => {
          console.error('Failed to update session phase:', err);
        });
      }
      setSession({
        ...session,
        phase: 'short_break',
        secondsLeft: session.schedule.shortBreak * 60,
      });
    } else if (session.phase === 'short_break') {
      if (session.id) {
        api.updateSessionPhase(session.id, 'long_break').catch((err) => {
          console.error('Failed to update session phase:', err);
        });
      }
      setSession({
        ...session,
        phase: 'long_break',
        secondsLeft: session.schedule.longBreak * 60,
      });
    } else {
      void completeSession();
    }
  }, [session, completeSession]);

  useEffect(() => {
    if (!session) return;
    const id = window.setInterval(() => {
      setSession((prev) => {
        if (!prev) return null;
        if (prev.secondsLeft <= 1) {
          return { ...prev, secondsLeft: 0 };
        }
        return { ...prev, secondsLeft: prev.secondsLeft - 1 };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [session !== null]);

  useEffect(() => {
    if (session && session.secondsLeft <= 0) {
      skipPhase();
    }
  }, [session, skipPhase]);

  const handleLogin = async (email: string) => {
    try {
      const serverState = await api.login(email);
      setState(serverState);
    } catch (err) {
      console.error('Login failed on backend, falling back locally:', err);
      setState((prev) => ({ ...prev, email, loggedIn: true }));
    }
  };

  const handleLogout = async () => {
    setSession(null);
    setActiveView('dashboard');
    try {
      const serverState = await api.logout();
      setState(serverState);
    } catch (err) {
      console.error('Logout failed on backend, falling back locally:', err);
      setState((prev) => ({ ...prev, loggedIn: false }));
    }
  };

  const handleResetDemo = async () => {
    setSession(null);
    setPendingSchedule(null);
    setShowAddModal(false);
    setFeedback(null);
    setPushToastMsg(null);
    setActiveView('dashboard');
    try {
      const serverState = await api.resetState();
      setState(serverState);
    } catch (err) {
      console.error('Reset failed on backend, falling back locally:', err);
      const fresh = clearState();
      setState(fresh);
    }
  };

  const handleSetPeriod = async (periodDays: PeriodDays) => {
    setState((prev) => ({ ...prev, periodDays }));
    try {
      const serverState = await api.updatePeriod(periodDays);
      setState(serverState);
    } catch (err) {
      console.error('Failed to update period on backend:', err);
    }
  };

  const handleToggleDefaultApp = async (appId: string) => {
    const exists = state.defaultAllowed.includes(appId);
    const nextAllowed = exists
      ? state.defaultAllowed.filter((id) => id !== appId)
      : [...state.defaultAllowed, appId];

    setState((prev) => ({ ...prev, defaultAllowed: nextAllowed }));
    try {
      await api.updateAllowlist(nextAllowed);
    } catch (err) {
      console.error('Failed to update allowlist on backend:', err);
    }
  };

  const handleSaveSchedule = async (data: {
    subject: string;
    start: string;
    end: string;
    focus: number;
    shortBreak: number;
    longBreak: number;
  }) => {
    setShowAddModal(false);
    try {
      const created = await api.createSchedule({
        ...data,
        allowed: [...state.defaultAllowed],
      });
      setState((prev) => ({ ...prev, schedules: [created, ...prev.schedules] }));
    } catch (err) {
      console.error('Failed to create schedule on backend, falling back locally:', err);
      const newBlock: StudySchedule = {
        id: Date.now(),
        subject: data.subject,
        start: data.start,
        end: data.end,
        focus: data.focus,
        shortBreak: data.shortBreak,
        longBreak: data.longBreak,
        allowed: [...state.defaultAllowed],
      };
      setState((prev) => ({ ...prev, schedules: [...prev.schedules, newBlock] }));
    }
  };

  const handleConfirmStartSession = async (allowedIds: string[]) => {
    if (!pendingSchedule) return;
    const targetSchedule = pendingSchedule;
    setPendingSchedule(null);

    try {
      const { session: started, schedule: updatedSchedule } = await api.startSession(
        targetSchedule.id,
        allowedIds
      );
      setState((prev) => ({
        ...prev,
        schedules: prev.schedules.map((s) =>
          s.id === updatedSchedule.id ? updatedSchedule : s
        ),
      }));
      setSession({
        id: started.id,
        schedule: updatedSchedule,
        phase: 'focus',
        secondsLeft: updatedSchedule.focus * 60,
      });
      setActiveView('session');
    } catch (err) {
      console.error('Failed to start session on backend, falling back locally:', err);
      const updatedSchedule: StudySchedule = {
        ...targetSchedule,
        allowed: allowedIds,
      };
      setState((prev) => ({
        ...prev,
        schedules: prev.schedules.map((s) =>
          s.id === updatedSchedule.id ? updatedSchedule : s
        ),
      }));
      setSession({
        schedule: updatedSchedule,
        phase: 'focus',
        secondsLeft: updatedSchedule.focus * 60,
      });
      setActiveView('session');
    }
  };

  const handleAbandonSession = async () => {
    const activeSessionId = session?.id;
    setSession(null);
    setActiveView('dashboard');
    if (activeSessionId) {
      try {
        await api.abandonSession(activeSessionId);
      } catch (err) {
        console.error('Failed to abandon session on backend:', err);
      }
    }
  };

  const handleTestApp = (app: AppItem, isAllowed: boolean, formattedTime: string) => {
    setFeedback({
      icon: isAllowed ? app.icon : '🔒',
      title: isAllowed ? `${app.name} Opened` : `${app.name} is Locked`,
      body: isAllowed
        ? `Allowed study tool — your timer (${formattedTime}) continues running.`
        : `Stay focused! ${formattedTime} remaining. Don't risk your ${state.streak}-day streak!`,
    });
  };

  const handleSimulatePush = () => {
    setPushToastMsg(
      state.completedToday
        ? `You're all set! Today's goal is complete (${state.streak}-day streak safe).`
        : `Your ${state.streak}-day streak is at risk! Complete 1 scheduled session before midnight.`
    );
  };

  return (
    <>
      {pushToastMsg && (
        <PushToast message={pushToastMsg} onDismiss={() => setPushToastMsg(null)} />
      )}

      {!state.loggedIn ? (
        <AuthScreen defaultEmail={state.email} onLogin={handleLogin} />
      ) : (
        <div className="app-shell">
          <Sidebar
            activeView={activeView}
            hasActiveSession={session !== null}
            email={state.email}
            onSelectView={setActiveView}
            onLogout={handleLogout}
          />

          <div className="main-col">
            <Topbar
              activeView={activeView}
              streak={state.streak}
              onSimulatePush={handleSimulatePush}
              onResetDemo={handleResetDemo}
            />

            <main className="content">
              {activeView === 'dashboard' && (
                <DashboardView
                  streak={state.streak}
                  freezes={state.freezes}
                  completedToday={state.completedToday}
                  bestStreak={state.bestStreak}
                  periodDays={state.periodDays}
                  schedules={state.schedules}
                  onSetPeriod={handleSetPeriod}
                  onOpenAddModal={() => setShowAddModal(true)}
                  onStartSchedule={(sched) => setPendingSchedule(sched)}
                />
              )}

              {activeView === 'schedules' && (
                <SchedulesView
                  schedules={state.schedules}
                  onOpenAddModal={() => setShowAddModal(true)}
                  onStartSchedule={(sched) => setPendingSchedule(sched)}
                />
              )}

              {activeView === 'allowlist' && (
                <AllowlistView
                  defaultAllowed={state.defaultAllowed}
                  onToggleApp={handleToggleDefaultApp}
                />
              )}

              {activeView === 'session' && session && (
                <ActiveSessionView
                  session={session}
                  onSkipPhase={skipPhase}
                  onCompleteSession={completeSession}
                  onAbandonSession={handleAbandonSession}
                  onTestApp={handleTestApp}
                />
              )}
            </main>
          </div>
        </div>
      )}

      {pendingSchedule && (
        <PreStartModal
          schedule={pendingSchedule}
          onClose={() => setPendingSchedule(null)}
          onConfirm={handleConfirmStartSession}
        />
      )}

      {showAddModal && (
        <AddScheduleModal
          onClose={() => setShowAddModal(false)}
          onSave={handleSaveSchedule}
        />
      )}

      {feedback && (
        <FeedbackModal feedback={feedback} onClose={() => setFeedback(null)} />
      )}
    </>
  );
}

export default App;
