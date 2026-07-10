import { BrowserRouter, Routes, Route } from 'react-router-dom';
import BookingWizard from './components/BookingWizard';
import AdminPanel from './components/AdminPanel';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<BookingWizard />} />
        <Route path="/admin" element={<AdminPanel />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
