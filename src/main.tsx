import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import './index.css'
import AppLayout from './components/layout/AppLayout'
import Assistant from './pages/Assistant'
import Done from './pages/Done'
import Review from './pages/Review'
import { BacklogProvider } from './context/BacklogContext'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BacklogProvider>
      <BrowserRouter>
        <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Navigate to="/asistente" />} />
          <Route path="/asistente" element={<Assistant />} />
          <Route path="/requerimiento/:id" element={<Review />} />
          <Route path="/requerimiento/:id/finalizado" element={<Done />} />
          <Route path="/asistente" element={<Assistant />} />
          <Route path="/requerimiento/:id/finalizado" element={<Done />} />
        </Route>
        </Routes>
      </BrowserRouter>
    </BacklogProvider>
  </StrictMode>,
)