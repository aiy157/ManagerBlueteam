import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import StudentDashboard from './pages/StudentDashboard'; 
import AdminDashboard from './pages/AdminDashboard';    
import Showcase from './pages/Showcase';
import StudentDashboardPink from './pages/StudentDashboardPink'; 
import AdminDashboardPink from './pages/AdminDashboardPink';

function App() {
    return (
        <Router>
            <Routes>
                <Route path="/" element={<StudentDashboard />} />
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/showcase" element={<Showcase />} />
                <Route path="*" element={<Navigate to="/" />} />

                <Route path="/pink" element={<StudentDashboardPink />} />
                <Route path="/admin-pink" element={<AdminDashboardPink />} />
            </Routes>
        </Router>
    );
}

export default App;