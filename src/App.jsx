import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Layout from './components/Layout';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import CreatePost from './pages/CreatePost';
import PostDetail from './pages/PostDetail';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Rotas sem layout (login/register) */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* Rotas com layout */}
          <Route path="/" element={<Layout><Home /></Layout>} />
          <Route path="/create-post" element={<Layout><CreatePost /></Layout>} />
          <Route path="/post/:id" element={<Layout><PostDetail /></Layout>} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;

