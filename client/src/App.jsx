import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/layout/Navbar.jsx';
import { ToastProvider } from './components/common/ToastProvider.jsx';
import HomePage from './pages/HomePage.jsx';
import ProjectBoardPage from './pages/ProjectBoardPage.jsx';
import TasksPage from './pages/TasksPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-slate-50 flex flex-col">
          <Navbar />
          <main className="flex-1 w-full max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/projects" element={<HomePage />} />
              <Route path="/projects/:id" element={<ProjectBoardPage />} />
              <Route path="/tasks" element={<TasksPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </ToastProvider>
  );
}