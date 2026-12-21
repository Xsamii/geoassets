import React from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import App from './App';
import 'leaflet/dist/leaflet.css';
import './styles.css';
import './layout.css';

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false }, mutations: { retry: false } } });
createRoot(document.getElementById('root')!).render(<React.StrictMode><QueryClientProvider client={queryClient}><BrowserRouter><Routes>
  <Route path="/login" element={<App />} />
  <Route path="/assets" element={<App />} />
  <Route path="/assets/list" element={<App />} />
  <Route path="/categories" element={<App />} />
  <Route path="*" element={<Navigate to="/assets" replace />} />
</Routes></BrowserRouter></QueryClientProvider></React.StrictMode>);
