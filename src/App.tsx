import { HashRouter, Routes, Route } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import DashboardOverview from '@/pages/DashboardOverview';
import AdminPage from '@/pages/AdminPage';
import BuecherPage from '@/pages/BuecherPage';
import AusleiherPage from '@/pages/AusleiherPage';
import AusleihvorgaengePage from '@/pages/AusleihvorgaengePage';
import BuchAusleihenPage from '@/pages/BuchAusleihenPage';

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<DashboardOverview />} />
          <Route path="buecher" element={<BuecherPage />} />
          <Route path="ausleiher" element={<AusleiherPage />} />
          <Route path="ausleihvorgaenge" element={<AusleihvorgaengePage />} />
          <Route path="buch-ausleihen" element={<BuchAusleihenPage />} />
          <Route path="admin" element={<AdminPage />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}