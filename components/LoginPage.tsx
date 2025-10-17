
import React, { useState } from 'react';
import { useAuth } from '../App';
import Button from './ui/Button';
import Card from './ui/Card';
import Input from './ui/Input';

const LoginPage: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if ( (username.toLowerCase() === 'admin' && password === 'admin123') || (username.toLowerCase() === 'student' && password === 'student123')) {
      login(username);
    } else {
      setError('Invalid credentials. Use "admin/admin123" or "student/student123".');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
      <div className="max-w-md w-full mx-auto p-4">
        <h1 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-2">Exam System</h1>
        <p className="text-center text-gray-500 dark:text-gray-400 mb-6">Welcome back! Please login to your account.</p>
        <Card>
          <form onSubmit={handleLogin} className="space-y-6">
            <Input
              id="username"
              label="Username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin or student"
              required
            />
            <Input
              id="password"
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="admin123 or student123"
              required
            />
            {error && <p className="text-red-500 text-sm">{error}</p>}
            <Button type="submit" className="w-full">
              Login
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default LoginPage;
