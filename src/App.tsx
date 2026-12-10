import { useCallback, useEffect, useState } from 'react';
import { Language, User, Job } from './types';
import { loadDb, PortalDatabase } from './services/dataService';
import { Navbar, RouteKey } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { FindJobsPage } from './pages/FindJobsPage';
import { JobDetailsPage } from './pages/JobDetailsPage';
import { FindWorkersPage } from './pages/FindWorkersPage';
import { LoginPage, RegisterPage } from './pages/AuthPages';
import { WorkerProfilePage } from './pages/WorkerProfilePage';
import { WorkerDashboardPage } from './pages/WorkerDashboardPage';
import { EmployerDashboardPage } from './pages/EmployerDashboardPage';
import { PostJobPage } from './pages/PostJobPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AboutPage, ContactPage, HowItWorksPage, LegalPage } from './pages/InfoPages';
import { toggleSaveJob } from './services/dataService';

export default function App() {
  const [db, setDb] = useState<PortalDatabase>(() => loadDb());
  const [route, setRoute] = useState<RouteKey>('home');
  const [lang, setLang] = useState<Language>('en');
  // Session held strictly in React memory for security
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [editingJob, setEditingJob] = useState<Job | null>(null);
  const [searchInit, setSearchInit] = useState<{
    query: string;
    location: string;
    category: string;
  }>({ query: '', location: '', category: 'All' });

  const refreshDb = useCallback(() => {
    const fresh = loadDb();
    setDb(fresh);
    setCurrentUser((prev) => {
      if (!prev) return null;
      return fresh.users.find((u) => u.id === prev.id) || null;
    });
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [route, selectedJobId]);

  const currentWorker = currentUser?.role === 'worker'
    ? db.workers.find((w) => w.userId === currentUser.id) || null
    : null;

  const currentEmployer = currentUser?.role === 'employer'
    ? db.employers.find((e) => e.userId === currentUser.id) || null
    : null;

  const navigate = (nextRoute: RouteKey) => {
    if (nextRoute !== 'post-job') setEditingJob(null);
    setRoute(nextRoute);
  };

  const handleOpenJob = (jobId: string) => {
    setSelectedJobId(jobId);
    setRoute('job-details');
  };

  const handleSearchFromHome = (query: string, location: string, category = 'All') => {
    setSearchInit({ query, location, category });
    setRoute('find-jobs');
  };

  const handleAuthSuccess = (user: User) => {
    refreshDb();
    setCurrentUser(user);
    if (user.role === 'admin') setRoute('admin-dashboard');
    else if (user.role === 'employer') setRoute('employer-dashboard');
    else setRoute('worker-dashboard');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setRoute('home');
  };

  const selectedJob = selectedJobId ? db.jobs.find((j) => j.id === selectedJobId) : undefined;

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <Navbar
        currentRoute={route}
        onNavigate={navigate}
        currentUser={currentUser}
        onLogout={handleLogout}
        lang={lang}
        onToggleLang={() => setLang((prev) => (prev === 'en' ? 'kn' : 'en'))}
      />

      <main className="flex-1">
        {route === 'home' && (
          <HomePage
            lang={lang}
            jobs={db.jobs}
            workersCount={db.workers.length}
            employersCount={db.employers.length}
            applicationsCount={db.applications.length}
            currentUser={currentUser}
            currentWorker={currentWorker}
            onNavigate={navigate}
            onSearchJobs={handleSearchFromHome}
            onOpenJob={handleOpenJob}
          />
        )}

        {route === 'find-jobs' && (
          <FindJobsPage
            key={`${searchInit.query}-${searchInit.location}-${searchInit.category}`}
            lang={lang}
            jobs={db.jobs}
            savedJobs={db.savedJobs}
            currentUser={currentUser}
            currentWorker={currentWorker}
            initialQuery={searchInit.query}
            initialLocation={searchInit.location}
            initialCategory={searchInit.category}
            onOpenJob={handleOpenJob}
            onToggleSave={(jobId) => {
              if (currentWorker) {
                toggleSaveJob(currentWorker.id, jobId);
                refreshDb();
              }
            }}
            onRequireLogin={() => navigate('login')}
          />
        )}

        {route === 'job-details' && selectedJob && (
          <JobDetailsPage
            job={selectedJob}
            employer={db.employers.find((e) => e.id === selectedJob.employerId)}
            currentUser={currentUser}
            currentWorker={currentWorker}
            applications={db.applications}
            savedJobs={db.savedJobs}
            reviews={db.reviews}
            messages={db.messages}
            onBack={() => navigate('find-jobs')}
            onToggleSave={(jobId) => {
              if (currentWorker) {
                toggleSaveJob(currentWorker.id, jobId);
                refreshDb();
              }
            }}
            onRequireLogin={() => navigate('login')}
            onRefresh={refreshDb}
          />
        )}

        {route === 'find-workers' && (
          <FindWorkersPage
            workers={db.workers}
            jobs={db.jobs}
            currentUser={currentUser}
            currentEmployer={currentEmployer}
            messages={db.messages}
            onRequireLogin={() => navigate('login')}
            onRefresh={refreshDb}
          />
        )}

        {route === 'how-it-works' && <HowItWorksPage onNavigate={navigate} />}
        {route === 'about' && <AboutPage onNavigate={navigate} />}
        {route === 'contact' && <ContactPage />}
        {route === 'privacy' && <LegalPage mode="privacy" />}
        {route === 'terms' && <LegalPage mode="terms" />}

        {route === 'login' && (
          <LoginPage
            onLoginSuccess={handleAuthSuccess}
            onGoRegister={() => navigate('register')}
          />
        )}

        {route === 'register' && (
          <RegisterPage
            onRegisterSuccess={handleAuthSuccess}
            onGoLogin={() => navigate('login')}
          />
        )}

        {route === 'worker-dashboard' && currentWorker && (
          <WorkerDashboardPage
            worker={currentWorker}
            jobs={db.jobs}
            applications={db.applications}
            savedJobs={db.savedJobs}
            notifications={db.notifications}
            onOpenJob={handleOpenJob}
            onEditProfile={() => navigate('worker-profile')}
            onRefresh={refreshDb}
          />
        )}

        {route === 'worker-profile' && currentWorker && (
          <WorkerProfilePage
            worker={currentWorker}
            reviews={db.reviews}
            onRefresh={refreshDb}
            onBackToDashboard={() => navigate('worker-dashboard')}
          />
        )}

        {route === 'employer-dashboard' && currentUser && currentEmployer && (
          <EmployerDashboardPage
            currentUser={currentUser}
            employer={currentEmployer}
            jobs={db.jobs}
            applications={db.applications}
            workers={db.workers}
            reviews={db.reviews}
            notifications={db.notifications}
            messages={db.messages}
            onPostNewJob={() => {
              setEditingJob(null);
              navigate('post-job');
            }}
            onEditJob={(job) => {
              setEditingJob(job);
              navigate('post-job');
            }}
            onRefresh={refreshDb}
          />
        )}

        {route === 'post-job' && currentEmployer && (
          <PostJobPage
            employer={currentEmployer}
            editingJob={editingJob}
            onSuccess={() => {
              setEditingJob(null);
              refreshDb();
              navigate('employer-dashboard');
            }}
            onCancel={() => {
              setEditingJob(null);
              navigate('employer-dashboard');
            }}
          />
        )}

        {route === 'admin-dashboard' && currentUser?.role === 'admin' && (
          <AdminDashboardPage
            adminUser={currentUser}
            users={db.users}
            workers={db.workers}
            employers={db.employers}
            jobs={db.jobs}
            applications={db.applications}
            complaints={db.complaints}
            contactSubmissions={db.contactSubmissions}
            onRefresh={refreshDb}
          />
        )}
      </main>

      <Footer onNavigate={navigate} />
    </div>
  );
}
