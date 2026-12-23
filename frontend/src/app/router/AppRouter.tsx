import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import App from '../App';
export function AppRouter() { return <BrowserRouter><Routes>
<Route path="/login" element={<App />} /><Route path="/assets" element={<App />} /><Route path="/assets/list" element={<App />} /><Route path="/categories" element={<App />} /><Route path="*" element={<Navigate to="/assets" replace />} />
</Routes></BrowserRouter>; }
