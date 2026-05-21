import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/auth/login', { phone, password });
      setError(''); // Clear error on success
      localStorage.setItem('token', res.data.token);
      const userRole = res.data.user.role;
      localStorage.setItem('role', userRole);
      
      if (userRole === 'ADMIN') {
        navigate('/admin');
      } else {
        navigate('/user');
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Login failed');
    }
  };

  return (
    <div className="flex h-screen items-center justify-center bg-white">
      <form onSubmit={handleLogin} className="bg-slate-50 p-8 rounded-2xl border border-slate-200 w-96 flex flex-col gap-4 shadow-xl">
        <div className="flex items-center justify-center gap-2 mb-4">
           <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-force-white font-black text-xl">N</div>
           <span className="text-2xl font-bold text-slate-800 tracking-tight">Arogya<span className="text-primary">Now</span></span>
        </div>
        <h2 className="text-lg font-bold text-slate-500 text-center mb-2">Welcome Back</h2>
        {error && <div className="bg-red-500/20 text-red-400 p-3 rounded-lg text-sm text-center">{error}</div>}
        <div>
          <label className="text-xs text-slate-400 uppercase tracking-widest font-bold block mb-2">Contact Number</label>
          <input 
            type="text" 
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-slate-800 focus:outline-none focus:border-secondary transition-colors"
            placeholder="Your 10-digit number"
          />
        </div>
        <div>
          <label className="text-xs text-slate-400 uppercase tracking-widest font-bold block mb-2">Password</label>
          <input 
            type="password" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-slate-800 focus:outline-none focus:border-secondary transition-colors"
            placeholder="••••••••"
          />
        </div>
        <button type="submit" className="w-full bg-primary text-force-white font-bold py-3 rounded-xl mt-4 hover:bg-secondary transition-colors shadow-lg shadow-primary/20">
          Sign In
        </button>
      </form>
    </div>
  );
}
