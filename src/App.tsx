import {BrowserRouter, Navigate, Route, Routes} from 'react-router-dom';
import {Layout} from './components/Layout';
import {AppProvider} from './context/AppContext';
import {AboutPage} from './pages/AboutPage';
import {AdmissionsPage} from './pages/AdmissionsPage';
import {ClaimsPage} from './pages/ClaimsPage';
import {OverviewPage} from './pages/OverviewPage';
import {PatientsPage} from './pages/PatientsPage';
import {PipelineHealthPage} from './pages/PipelineHealthPage';

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<OverviewPage />} />
            <Route path="/admissions" element={<AdmissionsPage />} />
            <Route path="/claims" element={<ClaimsPage />} />
            <Route path="/patients" element={<PatientsPage />} />
            <Route path="/pipeline" element={<PipelineHealthPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AppProvider>
  );
}
