console.log("MY APP LOADED");
import { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import axios from 'axios';
import './App.css';

const API_URL = 'http://localhost:5000/api';
const socket = io('http://localhost:5000');

function App() {
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isLogin, setIsLogin] = useState(true);
  const [videos, setVideos] = useState([]);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [error, setError] = useState('');

  // ✅ NEW (UPLOAD)
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');

  /* ---------- LOAD USER ---------- */
  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    if (token && userData) {
      setUser(JSON.parse(userData));
      fetchVideos(token);
    }
  }, []);

  /* ---------- SOCKET ---------- */
  useEffect(() => {
    socket.on('processingProgress', (data) => {
      setVideos(prev =>
        prev.map(v =>
          v._id === data.videoId
            ? { ...v, status: data.status, processingProgress: data.progress }
            : v
        )
      );
    });

    socket.on('processingComplete', (data) => {
      setVideos(prev =>
        prev.map(v =>
          v._id === data.videoId
            ? { ...v, status: data.status, sensitivityScore: data.sensitivityScore }
            : v
        )
      );
    });

    return () => {
      socket.off('processingProgress');
      socket.off('processingComplete');
    };
  }, []);

  const fetchVideos = async (token) => {
    const res = await axios.get(`${API_URL}/videos`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    setVideos(res.data);
  };

  /* ---------- UPLOAD VIDEO (NEW) ---------- */
  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;

    const token = localStorage.getItem('token');
    const formData = new FormData();
    formData.append('video', file);
    formData.append('title', title || file.name);

    await axios.post(`${API_URL}/videos/upload`, formData, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'multipart/form-data'
      }
    });

    setFile(null);
    setTitle('');
    fetchVideos(token);
  };

  /* ---------- AUTH ---------- */
  const handleAuth = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const endpoint = isLogin ? 'login' : 'register';
      const data = isLogin ? { email, password } : { email, password, name };
      const res = await axios.post(`${API_URL}/auth/${endpoint}`, data);

      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      setUser(res.data.user);
      fetchVideos(res.data.token);
    } catch {
      setError('Authentication failed');
    }
  };

  const logout = () => {
  localStorage.clear();

  // reset app state
  setUser(null);
  setVideos([]);
  setSelectedVideo(null);

  // reset login form values
  setEmail('');
  setPassword('');
  setName('');
  setIsLogin(true);
};


  /* ---------- LOGIN PAGE ---------- */
  if (!user) {
    return (
      <div className="auth-container">
        <div className="auth-box">
          <h1>{isLogin ? 'Login' : 'Register'}</h1>
          {error && <div className="error-message">{error}</div>}

          <form onSubmit={handleAuth}>
            {!isLogin && (
              <input
                type="text"
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            )}
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button className="primary-btn">
              {isLogin ? 'Login' : 'Register'}
            </button>
          </form>

          <p className="toggle-auth" onClick={() => setIsLogin(!isLogin)}>
            {isLogin ? "Don't have an account? Register" : 'Already have an account? Login'}
          </p>
        </div>
      </div>
    );
  }

  /* ---------- DASHBOARD ---------- */
  return (
    <div className="container">
      <div className="header">
        <h1>🎬 Video Platform</h1>
        <div className="user-info">
          <span>{user.name}</span>
          <button onClick={logout} className="logout-btn">Logout</button>
        </div>
      </div>

      {/* ✅ UPLOAD SECTION (NEW) */}
      <div className="upload-section">
        <h2>📤 Upload Video</h2>
        <form onSubmit={handleUpload}>
          <input
            type="text"
            placeholder="Video Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <input
            type="file"
            accept="video/*"
            onChange={(e) => setFile(e.target.files[0])}
            required
          />
          <button className="primary-btn">Upload</button>
        </form>
      </div>

      <div className="video-grid">
        {videos.length === 0 && <p>No videos uploaded yet</p>}

        {videos.map(video => (
          <div key={video._id} className="video-card">
            <h3>{video.title}</h3>

            {video.sensitivityScore !== undefined && (
              <p>🎯 Sensitivity Score: <b>{video.sensitivityScore}</b></p>
            )}

            <span className={`status-badge ${video.status}`}>
              {video.status.toUpperCase()}
            </span>

            <button className="play-btn" onClick={() => setSelectedVideo(video)}>
              ▶️ Play
            </button>
          </div>
        ))}
      </div>

      {selectedVideo && (
        <div className="modal" onClick={() => setSelectedVideo(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="close-btn" onClick={() => setSelectedVideo(null)}>✕</button>
            <video
              controls
              autoPlay
              src={`${API_URL}/videos/${selectedVideo._id}/stream`}
              style={{ width: '100%' }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
