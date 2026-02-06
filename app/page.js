'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from 'next-themes';
import { 
  Upload, Brain, Zap, Target, BookOpen, Trophy, 
  Moon, Sun, Menu, X, ArrowRight, Sparkles, 
  FileText, Image as ImageIcon, CheckCircle2,
  Clock, TrendingUp, Star, Play, Download
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { toast } from 'sonner';

export default function App() {
  const [currentPage, setCurrentPage] = useState('landing');
  const [user, setUser] = useState(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const storedUser = localStorage.getItem('estesUser');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
      setCurrentPage('dashboard');
    }
  }, []);

  const handleLogin = async (email, password) => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await response.json();
      if (data.user) {
        setUser(data.user);
        localStorage.setItem('estesUser', JSON.stringify(data.user));
        setCurrentPage('dashboard');
        toast.success('Welcome back!');
      }
    } catch (error) {
      toast.error('Login failed');
    }
  };

  const handleSignup = async (email, password, name) => {
    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name })
      });
      const data = await response.json();
      if (data.user) {
        setUser(data.user);
        localStorage.setItem('estesUser', JSON.stringify(data.user));
        setCurrentPage('dashboard');
        toast.success('Account created!');
      }
    } catch (error) {
      toast.error('Signup failed');
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('estesUser');
    setCurrentPage('landing');
    toast.success('Logged out');
  };

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 backdrop-blur-xl bg-black/30 border-b border-white/10">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-2 cursor-pointer"
              onClick={() => setCurrentPage(user ? 'dashboard' : 'landing')}
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold text-white">Estes AI</span>
            </motion.div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-6">
              {user ? (
                <>
                  <button onClick={() => setCurrentPage('dashboard')} className="text-white/80 hover:text-white transition">
                    Dashboard
                  </button>
                  <button onClick={() => setCurrentPage('upload')} className="text-white/80 hover:text-white transition">
                    Upload
                  </button>
                  <button onClick={() => setCurrentPage('profile')} className="text-white/80 hover:text-white transition">
                    Profile
                  </button>
                  <Button onClick={handleLogout} variant="outline" className="border-white/20 text-white hover:bg-white/10">
                    Logout
                  </Button>
                </>
              ) : (
                <>
                  <button onClick={() => setCurrentPage('login')} className="text-white/80 hover:text-white transition">
                    Login
                  </button>
                  <Button onClick={() => setCurrentPage('login')} className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
                    Get Started
                  </Button>
                </>
              )}
              <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="p-2 rounded-lg hover:bg-white/10 transition">
                {theme === 'dark' ? <Sun className="w-5 h-5 text-white" /> : <Moon className="w-5 h-5 text-white" />}
              </button>
            </div>

            {/* Mobile Menu Button */}
            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="md:hidden p-2 text-white">
              {isMenuOpen ? <X /> : <Menu />}
            </button>
          </div>

          {/* Mobile Menu */}
          <AnimatePresence>
            {isMenuOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="md:hidden mt-4 space-y-2"
              >
                {user ? (
                  <>
                    <button onClick={() => { setCurrentPage('dashboard'); setIsMenuOpen(false); }} className="block w-full text-left text-white/80 hover:text-white py-2">
                      Dashboard
                    </button>
                    <button onClick={() => { setCurrentPage('upload'); setIsMenuOpen(false); }} className="block w-full text-left text-white/80 hover:text-white py-2">
                      Upload
                    </button>
                    <button onClick={() => { setCurrentPage('profile'); setIsMenuOpen(false); }} className="block w-full text-left text-white/80 hover:text-white py-2">
                      Profile
                    </button>
                  </>
                ) : (
                  <button onClick={() => { setCurrentPage('login'); setIsMenuOpen(false); }} className="block w-full text-left text-white/80 hover:text-white py-2">
                    Login
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </nav>

      {/* Main Content */}
      <div className="pt-20">
        <AnimatePresence mode="wait">
          {currentPage === 'landing' && <LandingPage key="landing" onGetStarted={() => setCurrentPage('login')} />}
          {currentPage === 'login' && <LoginPage key="login" onLogin={handleLogin} onSignup={handleSignup} onSwitchToSignup={() => setCurrentPage('signup')} />}
          {currentPage === 'signup' && <SignupPage key="signup" onSignup={handleSignup} onSwitchToLogin={() => setCurrentPage('login')} />}
          {currentPage === 'dashboard' && user && <Dashboard key="dashboard" user={user} onNavigate={setCurrentPage} />}
          {currentPage === 'upload' && user && <UploadPage key="upload" user={user} onNavigate={setCurrentPage} />}
          {currentPage === 'profile' && user && <ProfilePage key="profile" user={user} />}
        </AnimatePresence>
      </div>
    </div>
  );
}

// Landing Page Component
function LandingPage({ onGetStarted }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* Hero Section */}
      <section className="container mx-auto px-6 py-20 md:py-32">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-500/20 border border-purple-500/30 mb-8"
          >
            <Sparkles className="w-4 h-4 text-purple-400" />
            <span className="text-purple-300 text-sm">AI-Powered Study Assistant</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-5xl md:text-7xl font-bold text-white mb-6"
          >
            Study Smarter with
            <span className="bg-gradient-to-r from-purple-400 to-pink-400 text-transparent bg-clip-text"> AI Magic</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-xl text-white/70 mb-8 max-w-2xl mx-auto"
          >
            Upload your notes, images, or PDFs and instantly get AI-generated summaries, flashcards, and quizzes. 
            Transform how you learn.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Button onClick={onGetStarted} size="lg" className="bg-gradient-to-r from-purple-500 to-pink-500 text-white text-lg px-8 py-6">
              Get Started Free <ArrowRight className="ml-2" />
            </Button>
            <Button size="lg" variant="outline" className="border-white/20 text-white hover:bg-white/10 text-lg px-8 py-6">
              <Play className="mr-2" /> Watch Demo
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-6 py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">Powerful Features</h2>
          <p className="text-white/70 text-lg">Everything you need to ace your studies</p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8">
          {[
            { icon: Brain, title: 'AI Summaries', description: 'Get instant, comprehensive summaries of any study material', color: 'from-purple-500 to-pink-500' },
            { icon: Zap, title: 'Smart Flashcards', description: 'Auto-generate flashcards from your notes for efficient learning', color: 'from-blue-500 to-cyan-500' },
            { icon: Target, title: 'Interactive Quizzes', description: 'Test your knowledge with AI-generated quizzes', color: 'from-green-500 to-emerald-500' },
            { icon: Upload, title: 'Multi-Format Upload', description: 'Upload images, PDFs, or paste text directly', color: 'from-orange-500 to-red-500' },
            { icon: BookOpen, title: 'OCR Technology', description: 'Extract text from handwritten notes and images', color: 'from-violet-500 to-purple-500' },
            { icon: Trophy, title: 'Progress Tracking', description: 'Monitor your learning progress and achievements', color: 'from-pink-500 to-rose-500' }
          ].map((feature, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className="bg-white/5 backdrop-blur-xl border-white/10 hover:bg-white/10 transition-all duration-300 group">
                <CardContent className="p-8">
                  <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <feature.icon className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">{feature.title}</h3>
                  <p className="text-white/70">{feature.description}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-6 py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 backdrop-blur-xl border border-white/10 rounded-3xl p-12 text-center"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">Ready to Transform Your Studies?</h2>
          <p className="text-white/70 text-lg mb-8">Join thousands of students studying smarter with AI</p>
          <Button onClick={onGetStarted} size="lg" className="bg-gradient-to-r from-purple-500 to-pink-500 text-white text-lg px-8 py-6">
            Start Learning Now <ArrowRight className="ml-2" />
          </Button>
        </motion.div>
      </section>
    </motion.div>
  );
}

// Login Page Component
function LoginPage({ onLogin, onSwitchToSignup }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    await onLogin(email, password);
    setLoading(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="container mx-auto px-6 py-20 flex items-center justify-center min-h-[80vh]"
    >
      <Card className="bg-white/5 backdrop-blur-xl border-white/10 w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-3xl font-bold text-white text-center">Welcome Back</CardTitle>
          <p className="text-white/70 text-center">Login to continue your learning journey</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-white/80 text-sm mb-2 block">Email</label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@example.com"
                className="bg-white/10 border-white/20 text-white placeholder:text-white/50"
                required
              />
            </div>
            <div>
              <label className="text-white/80 text-sm mb-2 block">Password</label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="bg-white/10 border-white/20 text-white placeholder:text-white/50"
                required
              />
            </div>
            <Button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white">
              {loading ? 'Logging in...' : 'Login'}
            </Button>
            <p className="text-center text-white/70 text-sm">
              Don't have an account?{' '}
              <button type="button" onClick={onSwitchToSignup} className="text-purple-400 hover:text-purple-300">
                Sign up
              </button>
            </p>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
}

// Signup Page Component
function SignupPage({ onSignup, onSwitchToLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    await onSignup(email, password, name);
    setLoading(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="container mx-auto px-6 py-20 flex items-center justify-center min-h-[80vh]"
    >
      <Card className="bg-white/5 backdrop-blur-xl border-white/10 w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-3xl font-bold text-white text-center">Create Account</CardTitle>
          <p className="text-white/70 text-center">Start your AI-powered learning journey</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-white/80 text-sm mb-2 block">Name</label>
              <Input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                className="bg-white/10 border-white/20 text-white placeholder:text-white/50"
                required
              />
            </div>
            <div>
              <label className="text-white/80 text-sm mb-2 block">Email</label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@example.com"
                className="bg-white/10 border-white/20 text-white placeholder:text-white/50"
                required
              />
            </div>
            <div>
              <label className="text-white/80 text-sm mb-2 block">Password</label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="bg-white/10 border-white/20 text-white placeholder:text-white/50"
                required
              />
            </div>
            <Button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white">
              {loading ? 'Creating account...' : 'Sign Up'}
            </Button>
            <p className="text-center text-white/70 text-sm">
              Already have an account?{' '}
              <button type="button" onClick={onSwitchToLogin} className="text-purple-400 hover:text-purple-300">
                Login
              </button>
            </p>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
}

// Dashboard Component
function Dashboard({ user, onNavigate }) {
  const [studySets, setStudySets] = useState([]);
  const [stats, setStats] = useState({ studySetsCount: 0, quizzesCompleted: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [user]);

  const loadData = async () => {
    try {
      const [setsRes, userRes] = await Promise.all([
        fetch(`/api/study-sets?userId=${user.userId}`),
        fetch(`/api/users/me?userId=${user.userId}`)
      ]);
      const setsData = await setsRes.json();
      const userData = await userRes.json();
      setStudySets(setsData.studySets || []);
      setStats({
        studySetsCount: userData.user?.studySetsCount || 0,
        quizzesCompleted: userData.user?.quizzesCompleted || 0
      });
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteStudySet = async (id) => {
    if (!confirm('Delete this study set?')) return;
    try {
      await fetch(`/api/study-sets/${id}?userId=${user.userId}`, { method: 'DELETE' });
      toast.success('Study set deleted');
      loadData();
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="container mx-auto px-6 py-12"
    >
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-white mb-2">Welcome back, {user.name}! 👋</h1>
        <p className="text-white/70">Ready to continue learning?</p>
      </div>

      {/* Stats Cards */}
      <div className="grid md:grid-cols-3 gap-6 mb-12">
        <Card className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 backdrop-blur-xl border-white/10">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/70 text-sm">Study Sets</p>
                <p className="text-3xl font-bold text-white">{stats.studySetsCount}</p>
              </div>
              <BookOpen className="w-10 h-10 text-purple-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 backdrop-blur-xl border-white/10">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/70 text-sm">Quizzes Completed</p>
                <p className="text-3xl font-bold text-white">{stats.quizzesCompleted}</p>
              </div>
              <Trophy className="w-10 h-10 text-blue-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 backdrop-blur-xl border-white/10">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/70 text-sm">Study Streak</p>
                <p className="text-3xl font-bold text-white">5 days 🔥</p>
              </div>
              <TrendingUp className="w-10 h-10 text-green-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="mb-12">
        <h2 className="text-2xl font-bold text-white mb-4">Quick Actions</h2>
        <div className="grid md:grid-cols-2 gap-4">
          <Card className="bg-white/5 backdrop-blur-xl border-white/10 hover:bg-white/10 transition cursor-pointer" onClick={() => onNavigate('upload')}>
            <CardContent className="p-6 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                <Upload className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Upload New Material</h3>
                <p className="text-white/70 text-sm">Add notes, images, or PDFs</p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/5 backdrop-blur-xl border-white/10 hover:bg-white/10 transition cursor-pointer">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Practice Quiz</h3>
                <p className="text-white/70 text-sm">Test your knowledge</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Recent Study Sets */}
      <div>
        <h2 className="text-2xl font-bold text-white mb-4">Recent Study Sets</h2>
        {loading ? (
          <div className="text-white/70">Loading...</div>
        ) : studySets.length === 0 ? (
          <Card className="bg-white/5 backdrop-blur-xl border-white/10">
            <CardContent className="p-12 text-center">
              <BookOpen className="w-16 h-16 text-white/30 mx-auto mb-4" />
              <p className="text-white/70 mb-4">No study sets yet</p>
              <Button onClick={() => onNavigate('upload')} className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
                Create Your First Study Set
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {studySets.map((set, i) => (
              <motion.div
                key={set.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className="bg-white/5 backdrop-blur-xl border-white/10 hover:bg-white/10 transition group">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                        <FileText className="w-6 h-6 text-white" />
                      </div>
                      <button onClick={() => deleteStudySet(set.id)} className="text-white/50 hover:text-red-400 transition">
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                    <h3 className="text-lg font-bold text-white mb-2 line-clamp-1">{set.title}</h3>
                    <p className="text-white/70 text-sm mb-4">Created {new Date(set.createdAt).toLocaleDateString()}</p>
                    <div className="flex gap-2">
                      {set.content.summary && <span className="px-2 py-1 rounded-full bg-purple-500/20 text-purple-300 text-xs">Summary</span>}
                      {set.content.flashcards && <span className="px-2 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs">Flashcards</span>}
                      {set.content.quiz && <span className="px-2 py-1 rounded-full bg-green-500/20 text-green-300 text-xs">Quiz</span>}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}

// Upload Page Component
function UploadPage({ user, onNavigate }) {
  const [uploadType, setUploadType] = useState('text');
  const [textContent, setTextContent] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState('');
  const [result, setResult] = useState(null);
  const [studySetTitle, setStudySetTitle] = useState('');

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleProcess = async () => {
    if (uploadType === 'text' && !textContent.trim()) {
      toast.error('Please enter some text');
      return;
    }
    if (uploadType === 'image' && !imageFile) {
      toast.error('Please select an image');
      return;
    }

    setProcessing(true);
    setProcessingStep('Extracting text...');

    try {
      let extractedText = '';

      if (uploadType === 'text') {
        extractedText = textContent;
      } else if (uploadType === 'image') {
        // Extract text from image using OCR
        const extractRes = await fetch('/api/extract-text', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'image',
            imageBase64: imagePreview
          })
        });
        const extractData = await extractRes.json();
        extractedText = extractData.extractedText;
      }

      setProcessingStep('Generating AI content...');

      // Generate all content
      const contentRes = await fetch('/api/generate-content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: extractedText,
          type: 'all',
          userId: user.userId
        })
      });
      const contentData = await contentRes.json();

      setResult({
        extractedText,
        summary: contentData.summary,
        flashcards: contentData.flashcards || [],
        quiz: contentData.quiz || { mcqs: [], fillBlanks: [] }
      });

      toast.success('Content generated successfully!');
    } catch (error) {
      console.error('Processing error:', error);
      toast.error('Failed to process content');
    } finally {
      setProcessing(false);
      setProcessingStep('');
    }
  };

  const handleSaveStudySet = async () => {
    if (!studySetTitle.trim()) {
      toast.error('Please enter a title');
      return;
    }

    try {
      await fetch('/api/study-sets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.userId,
          title: studySetTitle,
          content: result,
          originalText: result.extractedText
        })
      });
      toast.success('Study set saved!');
      setStudySetTitle('');
      onNavigate('dashboard');
    } catch (error) {
      toast.error('Failed to save study set');
    }
  };

  if (processing) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="container mx-auto px-6 py-20 flex items-center justify-center min-h-[80vh]"
      >
        <div className="text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
            className="w-20 h-20 rounded-full border-4 border-purple-500/30 border-t-purple-500 mx-auto mb-6"
          />
          <h2 className="text-2xl font-bold text-white mb-2">Processing Your Content</h2>
          <p className="text-white/70">{processingStep}</p>
        </div>
      </motion.div>
    );
  }

  if (result) {
    return <ResultsPage result={result} onSave={handleSaveStudySet} title={studySetTitle} setTitle={setStudySetTitle} onBack={() => setResult(null)} />;
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="container mx-auto px-6 py-12"
    >
      <h1 className="text-4xl font-bold text-white mb-8">Upload Study Material</h1>

      <Card className="bg-white/5 backdrop-blur-xl border-white/10 max-w-3xl mx-auto">
        <CardContent className="p-8">
          <Tabs value={uploadType} onValueChange={setUploadType} className="mb-6">
            <TabsList className="grid w-full grid-cols-2 bg-white/10">
              <TabsTrigger value="text" className="data-[state=active]:bg-purple-500">Text</TabsTrigger>
              <TabsTrigger value="image" className="data-[state=active]:bg-purple-500">Image/PDF</TabsTrigger>
            </TabsList>

            <TabsContent value="text" className="mt-6">
              <Textarea
                value={textContent}
                onChange={(e) => setTextContent(e.target.value)}
                placeholder="Paste your notes or study material here..."
                className="min-h-[300px] bg-white/10 border-white/20 text-white placeholder:text-white/50"
              />
            </TabsContent>

            <TabsContent value="image" className="mt-6">
              <div className="border-2 border-dashed border-white/20 rounded-lg p-12 text-center hover:border-purple-500/50 transition cursor-pointer" onClick={() => document.getElementById('file-upload').click()}>
                {imagePreview ? (
                  <div>
                    <img src={imagePreview} alt="Preview" className="max-h-64 mx-auto rounded-lg mb-4" />
                    <Button type="button" variant="outline" className="border-white/20 text-white" onClick={(e) => { e.stopPropagation(); setImageFile(null); setImagePreview(null); }}>
                      Remove
                    </Button>
                  </div>
                ) : (
                  <div>
                    <ImageIcon className="w-16 h-16 text-white/30 mx-auto mb-4" />
                    <p className="text-white/70 mb-2">Click to upload or drag and drop</p>
                    <p className="text-white/50 text-sm">PNG, JPG, JPEG or PDF (MAX. 10MB)</p>
                  </div>
                )}
                <input
                  id="file-upload"
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </div>
            </TabsContent>
          </Tabs>

          <Button onClick={handleProcess} disabled={processing} className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white text-lg py-6">
            <Brain className="mr-2" /> Generate AI Study Materials
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );
}

// Results Page Component
function ResultsPage({ result, onSave, title, setTitle, onBack }) {
  const [currentFlashcard, setCurrentFlashcard] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState(0);

  const handleQuizSubmit = () => {
    let score = 0;
    let total = 0;

    // Check MCQs
    result.quiz.mcqs.forEach((q) => {
      total++;
      if (quizAnswers[q.id] === q.correct) score++;
    });

    // Check fill-in-the-blanks
    result.quiz.fillBlanks.forEach((q) => {
      total++;
      if (quizAnswers[q.id]?.toLowerCase().trim() === q.answer.toLowerCase().trim()) score++;
    });

    setQuizScore(score);
    setQuizSubmitted(true);
    toast.success(`You scored ${score}/${total}!`);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="container mx-auto px-6 py-12"
    >
      <div className="flex items-center justify-between mb-8">
        <Button onClick={onBack} variant="outline" className="border-white/20 text-white hover:bg-white/10">
          ← Back
        </Button>
        <div className="flex items-center gap-4">
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Study Set Title"
            className="bg-white/10 border-white/20 text-white placeholder:text-white/50"
          />
          <Button onClick={onSave} className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
            <Download className="mr-2" /> Save Study Set
          </Button>
        </div>
      </div>

      <Tabs defaultValue="summary" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3 bg-white/10">
          <TabsTrigger value="summary" className="data-[state=active]:bg-purple-500">Summary</TabsTrigger>
          <TabsTrigger value="flashcards" className="data-[state=active]:bg-purple-500">Flashcards</TabsTrigger>
          <TabsTrigger value="quiz" className="data-[state=active]:bg-purple-500">Quiz</TabsTrigger>
        </TabsList>

        <TabsContent value="summary">
          <Card className="bg-white/5 backdrop-blur-xl border-white/10">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Sparkles className="w-6 h-6 text-purple-400" /> AI Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-white/80 whitespace-pre-line">{result.summary}</div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="flashcards">
          <Card className="bg-white/5 backdrop-blur-xl border-white/10">
            <CardContent className="p-8">
              {result.flashcards.length > 0 ? (
                <div>
                  <div className="mb-6 text-center">
                    <span className="text-white/70">Card {currentFlashcard + 1} of {result.flashcards.length}</span>
                  </div>
                  <div
                    onClick={() => setShowAnswer(!showAnswer)}
                    className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 backdrop-blur-xl border border-white/10 rounded-2xl p-12 min-h-[300px] flex items-center justify-center cursor-pointer hover:scale-105 transition-transform"
                  >
                    <div className="text-center">
                      <p className="text-white text-2xl font-semibold mb-4">
                        {showAnswer ? result.flashcards[currentFlashcard].answer : result.flashcards[currentFlashcard].question}
                      </p>
                      <p className="text-white/50 text-sm">Click to flip</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-center gap-4 mt-6">
                    <Button
                      onClick={() => { setCurrentFlashcard(Math.max(0, currentFlashcard - 1)); setShowAnswer(false); }}
                      disabled={currentFlashcard === 0}
                      variant="outline"
                      className="border-white/20 text-white"
                    >
                      Previous
                    </Button>
                    <Button
                      onClick={() => { setCurrentFlashcard(Math.min(result.flashcards.length - 1, currentFlashcard + 1)); setShowAnswer(false); }}
                      disabled={currentFlashcard === result.flashcards.length - 1}
                      className="bg-gradient-to-r from-purple-500 to-pink-500 text-white"
                    >
                      Next
                    </Button>
                  </div>
                </div>
              ) : (
                <p className="text-white/70 text-center">No flashcards generated</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="quiz">
          <Card className="bg-white/5 backdrop-blur-xl border-white/10">
            <CardHeader>
              <CardTitle className="text-white">Test Your Knowledge</CardTitle>
            </CardHeader>
            <CardContent className="space-y-8">
              {result.quiz.mcqs.length === 0 && result.quiz.fillBlanks.length === 0 ? (
                <p className="text-white/70 text-center">No quiz questions generated</p>
              ) : (
                <>
                  {/* MCQs */}
                  {result.quiz.mcqs.map((q, i) => (
                    <div key={q.id} className="space-y-3">
                      <p className="text-white font-semibold">{i + 1}. {q.question}</p>
                      <div className="space-y-2">
                        {['A', 'B', 'C', 'D'].map((letter, idx) => (
                          <label key={letter} className={`flex items-center gap-3 p-4 rounded-lg cursor-pointer transition ${
                            quizSubmitted
                              ? letter === q.correct
                                ? 'bg-green-500/20 border border-green-500'
                                : quizAnswers[q.id] === letter
                                ? 'bg-red-500/20 border border-red-500'
                                : 'bg-white/5'
                              : 'bg-white/5 hover:bg-white/10'
                          }`}>
                            <input
                              type="radio"
                              name={q.id}
                              value={letter}
                              checked={quizAnswers[q.id] === letter}
                              onChange={(e) => setQuizAnswers({ ...quizAnswers, [q.id]: e.target.value })}
                              disabled={quizSubmitted}
                              className="w-4 h-4"
                            />
                            <span className="text-white">{letter}. {q.options[idx]}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}

                  {/* Fill in the blanks */}
                  {result.quiz.fillBlanks.map((q, i) => (
                    <div key={q.id} className="space-y-3">
                      <p className="text-white font-semibold">{result.quiz.mcqs.length + i + 1}. {q.question}</p>
                      <Input
                        value={quizAnswers[q.id] || ''}
                        onChange={(e) => setQuizAnswers({ ...quizAnswers, [q.id]: e.target.value })}
                        disabled={quizSubmitted}
                        placeholder="Your answer"
                        className={`bg-white/10 border-white/20 text-white placeholder:text-white/50 ${
                          quizSubmitted
                            ? quizAnswers[q.id]?.toLowerCase().trim() === q.answer.toLowerCase().trim()
                              ? 'border-green-500'
                              : 'border-red-500'
                            : ''
                        }`}
                      />
                      {quizSubmitted && quizAnswers[q.id]?.toLowerCase().trim() !== q.answer.toLowerCase().trim() && (
                        <p className="text-green-400 text-sm">Correct answer: {q.answer}</p>
                      )}
                    </div>
                  ))}

                  {!quizSubmitted ? (
                    <Button onClick={handleQuizSubmit} className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white">
                      Submit Quiz
                    </Button>
                  ) : (
                    <div className="text-center p-6 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-lg">
                      <Trophy className="w-12 h-12 text-yellow-400 mx-auto mb-4" />
                      <p className="text-white text-2xl font-bold">Your Score: {quizScore}/{result.quiz.mcqs.length + result.quiz.fillBlanks.length}</p>
                      <p className="text-white/70 mt-2">Great job! Keep practicing to improve.</p>
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </motion.div>
  );
}

// Profile Page Component
function ProfilePage({ user }) {
  const [stats, setStats] = useState({ studySetsCount: 0, quizzesCompleted: 0, totalStudyTime: 0 });

  useEffect(() => {
    loadStats();
  }, [user]);

  const loadStats = async () => {
    try {
      const res = await fetch(`/api/users/me?userId=${user.userId}`);
      const data = await res.json();
      setStats({
        studySetsCount: data.user?.studySetsCount || 0,
        quizzesCompleted: data.user?.quizzesCompleted || 0,
        totalStudyTime: data.user?.totalStudyTime || 0
      });
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="container mx-auto px-6 py-12"
    >
      <h1 className="text-4xl font-bold text-white mb-8">Profile</h1>

      <div className="grid md:grid-cols-3 gap-8">
        <Card className="bg-white/5 backdrop-blur-xl border-white/10 md:col-span-1">
          <CardContent className="p-8 text-center">
            <Avatar className="w-24 h-24 mx-auto mb-4">
              <AvatarFallback className="bg-gradient-to-br from-purple-500 to-pink-500 text-white text-2xl">
                {user.name.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <h2 className="text-2xl font-bold text-white mb-2">{user.name}</h2>
            <p className="text-white/70 mb-4">{user.email}</p>
            <div className="flex items-center justify-center gap-2 text-yellow-400">
              <Star className="w-5 h-5 fill-current" />
              <span className="font-semibold">Pro Student</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/5 backdrop-blur-xl border-white/10 md:col-span-2">
          <CardHeader>
            <CardTitle className="text-white">Study Statistics</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-white/70">Study Sets Created</span>
                <span className="text-white font-bold">{stats.studySetsCount}</span>
              </div>
              <Progress value={(stats.studySetsCount / 20) * 100} className="h-2" />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-white/70">Quizzes Completed</span>
                <span className="text-white font-bold">{stats.quizzesCompleted}</span>
              </div>
              <Progress value={(stats.quizzesCompleted / 50) * 100} className="h-2" />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-white/70">Study Time (hours)</span>
                <span className="text-white font-bold">{stats.totalStudyTime}</span>
              </div>
              <Progress value={(stats.totalStudyTime / 100) * 100} className="h-2" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-white/5 backdrop-blur-xl border-white/10 mt-8">
        <CardHeader>
          <CardTitle className="text-white">Achievements</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-4 gap-4">
            {[
              { icon: '🎯', title: 'First Steps', description: 'Created your first study set', unlocked: stats.studySetsCount > 0 },
              { icon: '🔥', title: '5 Day Streak', description: 'Studied for 5 days in a row', unlocked: true },
              { icon: '📚', title: 'Study Master', description: 'Created 10 study sets', unlocked: stats.studySetsCount >= 10 },
              { icon: '🏆', title: 'Quiz Champion', description: 'Completed 25 quizzes', unlocked: stats.quizzesCompleted >= 25 }
            ].map((achievement, i) => (
              <div key={i} className={`p-6 rounded-lg text-center ${
                achievement.unlocked ? 'bg-gradient-to-br from-purple-500/20 to-pink-500/20' : 'bg-white/5 opacity-50'
              }`}>
                <div className="text-4xl mb-2">{achievement.icon}</div>
                <h3 className="text-white font-bold mb-1">{achievement.title}</h3>
                <p className="text-white/70 text-xs">{achievement.description}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}