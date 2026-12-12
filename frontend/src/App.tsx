import { Route, Routes } from 'react-router';
import Layout from './components/Layout';
import RequireAuth from './components/RequireAuth';
import AdminReviewPage from './pages/AdminReviewPage';
import EditEventPage from './pages/EditEventPage';
import EventDetailPage from './pages/EventDetailPage';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import MyEventsPage from './pages/MyEventsPage';
import NotFoundPage from './pages/NotFoundPage';
import RegisterPage from './pages/RegisterPage';
import SubmitEventPage from './pages/SubmitEventPage';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="events/:id" element={<EventDetailPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />

        <Route path="events/new" element={<RequireAuth><SubmitEventPage /></RequireAuth>} />
        <Route path="me/events" element={<RequireAuth><MyEventsPage /></RequireAuth>} />
        <Route path="me/events/:id/edit" element={<RequireAuth><EditEventPage /></RequireAuth>} />
        <Route path="admin" element={<RequireAuth role="ADMIN"><AdminReviewPage /></RequireAuth>} />

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}