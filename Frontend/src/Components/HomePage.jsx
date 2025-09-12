import { useState } from 'react';

export default function HomePage() {
  const [showLogin, setShowLogin] = useState(false);
  const [showSignup, setShowSignup] = useState(false);
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [signupForm, setSignupForm] = useState({ name: '', email: '', password: '', grade: '' });

  const handleLogin = () => {
    if (!loginForm.email || !loginForm.password) {
      alert('Please fill in all fields');
      return;
    }
    console.log('Login attempt:', loginForm);
    alert(`Welcome back, young wizard! Your magical learning journey awaits...`);
    setShowLogin(false);
    setLoginForm({ email: '', password: '' });
  };

  const handleSignup = () => {
    if (!signupForm.name || !signupForm.email || !signupForm.password || !signupForm.grade) {
      alert('Please fill in all fields');
      return;
    }
    console.log('Signup attempt:', signupForm);
    alert(`Welcome to the Academy of Magical STEM! Preparing your Year ${signupForm.grade} spellbooks...`);
    setShowSignup(false);
    setSignupForm({ name: '', email: '', password: '', grade: '' });
  };

  const features = [
    {
      icon: '🎮',
      title: 'Enchanted Learning Games',
      description: 'Master spells through magical puzzles, potion brewing simulations, and mystical challenges'
    },
    {
      icon: '🌍',
      title: 'Multilingual Spell Casting',
      description: 'Learn magical incantations in multiple languages with enchanted audio pronunciation guides'
    },
    {
      icon: '📱',
      title: 'Portable Grimoire',
      description: 'Download your spellbooks and study anywhere, even in the most remote magical locations'
    },
    {
      icon: '🧙‍♀️',
      title: 'AI Magical Mentor',
      description: 'Your personal wizard tutor adapts to your magical learning style and pace'
    },
    {
      icon: '📈',
      title: 'House Points Tracking',
      description: 'Professors and students monitor magical progress with detailed achievement scrolls'
    },
    {
      icon: '⚡',
      title: 'Lightning-Fast Magic',
      description: 'Optimized for crystal balls and slow owl post connections in remote magical communities'
    }
  ];

  const grades = [
    {
      range: '6-8',
      icon: '🌱',
      title: 'First Year Apprentices',
      description: 'Foundation spells in Arithmancy, Herbology, and Basic Enchantments',
      subjects: ['Basic Arithmancy', 'Magical Creatures', 'Simple Potions', 'Crystal Ball Basics']
    },
    {
      range: '9-10',
      icon: '🔮',
      title: 'Advanced Students',
      description: 'Complex spells, Laboratory brewing, Transfiguration & Charms mastery',
      subjects: ['Advanced Arithmancy', 'Transfiguration', 'Potions Master', 'Magical Biology', 'Rune Coding']
    },
    {
      range: '11-12',
      icon: '🏆',
      title: 'Master Wizards',
      description: 'Ancient magic solving, Advanced Spell Mathematics, Independent magical research',
      subjects: ['Spell Calculus', 'Ancient Runes Physics', 'Master Alchemy', 'Magical Engineering', 'Divination AI']
    }
  ];

  return (
    <div className="min-h-screen relative text-white bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900">
      {/* Magical Background */}
      <div className="fixed inset-0 z-0">
        <div 
          className="absolute inset-0"
          style={{
            background: `
              linear-gradient(135deg, #0D1B2A 0%, #1a2f4a 50%, #2a4a6b 100%),
              radial-gradient(circle at 20% 30%, rgba(255, 215, 0, 0.1) 0%, transparent 50%),
              radial-gradient(circle at 80% 60%, rgba(255, 215, 0, 0.05) 0%, transparent 40%),
              radial-gradient(circle at 40% 80%, rgba(255, 215, 0, 0.08) 0%, transparent 30%)
            `
          }}
        />
        
        {/* Floating magical elements */}
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(12)].map((_, i) => (
            <div
              key={i}
              className="absolute text-yellow-300 opacity-30 animate-pulse"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 5}s`,
                animationDuration: `${3 + Math.random() * 4}s`
              }}
            >
              ✨
            </div>
          ))}
        </div>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 bg-black bg-opacity-60 backdrop-blur border-b border-yellow-400 border-opacity-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <span className="text-3xl">⚡</span>
              <h1 className="text-2xl font-bold text-yellow-300" style={{ textShadow: '0 0 10px rgba(255, 215, 0, 0.5)' }}>
                STEM Quest Academy
              </h1>
            </div>
            
            <nav className="hidden md:flex space-x-8 text-yellow-100">
              <a href="#features" className="hover:text-yellow-300 transition-colors border-b border-transparent hover:border-yellow-300">Magical Arts</a>
              <a href="#grades" className="hover:text-yellow-300 transition-colors border-b border-transparent hover:border-yellow-300">Years</a>
              <a href="#about" className="hover:text-yellow-300 transition-colors border-b border-transparent hover:border-yellow-300">About</a>
              <a href="#contact" className="hover:text-yellow-300 transition-colors border-b border-transparent hover:border-yellow-300">Owl Post</a>
            </nav>

            <div className="flex space-x-4">
              <button
                onClick={() => setShowLogin(true)}
                className="px-6 py-2 text-yellow-300 border-2 border-yellow-400 border-opacity-50 rounded-lg hover:bg-yellow-400 hover:bg-opacity-10 transition-all transform hover:scale-105"
                style={{ boxShadow: '0 0 15px rgba(255, 215, 0, 0.3)' }}
              >
                Enter
              </button>
              <button
                onClick={() => setShowSignup(true)}
                className="px-6 py-2 bg-red-800 text-white rounded-lg hover:bg-red-700 transition-all transform hover:scale-105"
                style={{ boxShadow: '0 0 20px rgba(255, 215, 0, 0.4)' }}
              >
                Join Academy
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-16 lg:py-24 relative z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="bg-yellow-50 bg-opacity-95 border-4 border-yellow-400 rounded-2xl p-10 md:p-14 relative overflow-hidden shadow-2xl">
            <h1 className="text-4xl md:text-6xl font-extrabold mb-6 relative z-10 text-blue-900">
              Master STEM Through Magic
            </h1>
            <p className="text-lg md:text-2xl mb-8 max-w-3xl mx-auto relative z-10 text-green-800">
              Enchanting spells and mystical lessons for aspiring wizards in remote magical communities — works with crystal balls and slow owl connections!
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center relative z-10">
              <button
                onClick={() => setShowSignup(true)}
                className="px-8 py-4 bg-red-800 text-white rounded-lg font-semibold text-lg hover:bg-red-700 transition-all transform hover:scale-105"
                style={{ boxShadow: '0 0 25px rgba(255, 215, 0, 0.4)' }}
              >
                Begin Your Journey
              </button>
              <button
                onClick={() => setShowLogin(true)}
                className="px-8 py-4 border-2 border-red-800 text-blue-900 bg-yellow-100 rounded-lg font-semibold text-lg hover:bg-yellow-200 transition-all transform hover:scale-105"
              >
                Returning Wizard?
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-16 lg:py-24 relative z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-yellow-300" style={{ textShadow: '0 0 15px rgba(255, 215, 0, 0.5)' }}>
              Why Choose Our Academy?
            </h2>
            <p className="text-lg text-yellow-100 max-w-2xl mx-auto">
              Designed for magical schools in remote enchanted forests with limited crystal ball connections
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div 
                key={index} 
                className="p-6 rounded-xl transition-all transform hover:scale-105 hover:shadow-xl bg-yellow-50 bg-opacity-90 border-2 border-yellow-400 border-opacity-30"
                style={{ boxShadow: '0 5px 15px rgba(0, 0, 0, 0.2)' }}
              >
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold mb-2 text-blue-900">
                  {feature.title}
                </h3>
                <p className="text-green-800">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Grades Section */}
      <section id="grades" className="py-16 lg:py-24 relative z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-yellow-300" style={{ textShadow: '0 0 15px rgba(255, 215, 0, 0.5)' }}>
              Academic Years of Magical Study
            </h2>
            <p className="text-lg text-yellow-100 max-w-2xl mx-auto">
              Curriculum-aligned spellwork tailored for different levels of magical mastery
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {grades.map((grade, index) => (
              <div 
                key={index} 
                className="p-8 rounded-xl transition-all transform hover:scale-105 bg-yellow-50 bg-opacity-90 border-4 border-yellow-400 border-opacity-40"
                style={{ boxShadow: '0 8px 25px rgba(0, 0, 0, 0.3)' }}
              >
                <div className="text-center mb-6">
                  <div className="text-5xl mb-4">{grade.icon}</div>
                  <h3 className="text-2xl font-bold mb-2 text-red-800">
                    {grade.title}
                  </h3>
                  <p className="text-green-800 mb-6">{grade.description}</p>
                </div>
                
                <div className="space-y-2">
                  <h4 className="font-semibold mb-3 text-blue-900">
                    Magical Subjects:
                  </h4>
                  {grade.subjects.map((subject, subIndex) => (
                    <div key={subIndex} className="flex items-center space-x-2">
                      <span className="w-2 h-2 rounded-full bg-yellow-500"></span>
                      <span className="text-green-800">{subject}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 relative z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { number: '50,000+', label: 'Young Wizards Learning' },
              { number: '2,500+', label: 'Magical Schools' },
              { number: '15+', label: 'Ancient Languages' },
              { number: '95%', label: 'Crystal Ball Compatible' }
            ].map((stat, index) => (
              <div 
                key={index}
                className="rounded-xl p-6 transition-transform hover:scale-105 bg-yellow-50 bg-opacity-80 border-2 border-yellow-400 border-opacity-40"
                style={{ boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)' }}
              >
                <div className="text-3xl md:text-4xl font-bold mb-2 text-red-800" style={{ textShadow: '0 0 10px rgba(255, 215, 0, 0.3)' }}>
                  {stat.number}
                </div>
                <div className="text-green-800">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 lg:py-24 relative z-20">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <div className="bg-yellow-50 bg-opacity-95 border-4 border-yellow-400 rounded-2xl p-10 relative overflow-hidden shadow-2xl">
            <h2 className="text-3xl md:text-4xl font-bold mb-6 text-red-800">
              Ready to Transform Magical Education?
            </h2>
            <p className="text-xl mb-8 text-green-800">
              Join thousands of wizards and professors already experiencing the future of magical learning
            </p>
            <button
              onClick={() => setShowSignup(true)}
              className="px-8 py-4 bg-red-800 text-white rounded-lg font-semibold text-lg hover:bg-red-700 transition-all transform hover:scale-105"
              style={{ boxShadow: '0 0 25px rgba(255, 215, 0, 0.5)' }}
            >
              Begin Your Magical Journey
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="text-white py-8 relative z-20 bg-black bg-opacity-90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <span className="text-2xl">⚡</span>
            <span className="text-xl font-bold text-yellow-300" style={{ textShadow: '0 0 10px rgba(255, 215, 0, 0.5)' }}>
              STEM Quest Academy
            </span>
          </div>
          <p className="text-yellow-200 opacity-70">
            © 2025 STEM Quest Academy. Empowering magical education through ancient wisdom and modern spellcraft.
          </p>
        </div>
      </footer>

      {/* Login Modal */}
      {showLogin && (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4">
          <div className="bg-yellow-50 bg-opacity-95 border-4 border-yellow-400 rounded-xl p-6 w-full max-w-md text-white relative shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-blue-900">
                Welcome Back, Wizard
              </h2>
              <button
                onClick={() => setShowLogin(false)}
                className="text-red-800 hover:text-red-600 text-2xl"
              >
                ×
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1 text-green-800">
                  Magical Email
                </label>
                <input
                  type="email"
                  className="w-full px-3 py-2 text-black placeholder-gray-600 border-2 border-yellow-400 rounded-lg focus:ring-2 focus:ring-red-800 focus:border-transparent outline-none bg-white"
                  value={loginForm.email}
                  onChange={(e) => setLoginForm({...loginForm, email: e.target.value})}
                  placeholder="Enter your wizard email"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1 text-green-800">
                  Secret Spell
                </label>
                <input
                  type="password"
                  className="w-full px-3 py-2 text-black placeholder-gray-600 border-2 border-yellow-400 rounded-lg focus:ring-2 focus:ring-red-800 focus:border-transparent outline-none bg-white"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({...loginForm, password: e.target.value})}
                  placeholder="Enter your secret spell"
                />
              </div>
              
              <button
                onClick={handleLogin}
                className="w-full py-2 bg-red-800 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
              >
                Enter the Academy
              </button>
            </div>
            
            <p className="text-center text-sm mt-4 text-green-800">
              Not yet a wizard?{' '}
              <button
                onClick={() => {setShowLogin(false); setShowSignup(true);}}
                className="text-red-800 hover:underline"
              >
                Join the Academy
              </button>
            </p>
          </div>
        </div>
      )}

      {/* Signup Modal */}
      {showSignup && (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4">
          <div className="bg-yellow-50 bg-opacity-95 border-4 border-yellow-400 rounded-xl p-6 w-full max-w-md text-white shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-blue-900">
                Join Our Academy
              </h2>
              <button
                onClick={() => setShowSignup(false)}
                className="text-red-800 hover:text-red-600 text-2xl"
              >
                ×
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1 text-green-800">
                  Wizard Name
                </label>
                <input
                  type="text"
                  className="w-full px-3 py-2 text-black placeholder-gray-600 border-2 border-yellow-400 rounded-lg focus:ring-2 focus:ring-red-800 focus:border-transparent outline-none bg-white"
                  value={signupForm.name}
                  onChange={(e) => setSignupForm({...signupForm, name: e.target.value})}
                  placeholder="Enter your magical name"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1 text-green-800">
                  Magical Email
                </label>
                <input
                  type="email"
                  className="w-full px-3 py-2 text-black placeholder-gray-600 border-2 border-yellow-400 rounded-lg focus:ring-2 focus:ring-red-800 focus:border-transparent outline-none bg-white"
                  value={signupForm.email}
                  onChange={(e) => setSignupForm({...signupForm, email: e.target.value})}
                  placeholder="Enter your owl post address"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1 text-green-800">
                  Secret Spell
                </label>
                <input
                  type="password"
                  className="w-full px-3 py-2 text-black placeholder-gray-600 border-2 border-yellow-400 rounded-lg focus:ring-2 focus:ring-red-800 focus:border-transparent outline-none bg-white"
                  value={signupForm.password}
                  onChange={(e) => setSignupForm({...signupForm, password: e.target.value})}
                  placeholder="Create your secret spell"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1 text-green-800">
                  Academic Year
                </label>
                <select
                  className="w-full px-3 py-2 text-black border-2 border-yellow-400 rounded-lg focus:ring-2 focus:ring-red-800 focus:border-transparent outline-none bg-white"
                  value={signupForm.grade}
                  onChange={(e) => setSignupForm({...signupForm, grade: e.target.value})}
                >
                  <option value="">Select your year of study</option>
                  <option value="6-8">First Year Apprentice</option>
                  <option value="9-10">Advanced Student</option>
                  <option value="11-12">Master Wizard</option>
                  <option value="teacher">Professor</option>
                </select>
              </div>
              
              <button
                onClick={handleSignup}
                className="w-full py-2 bg-red-800 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
              >
                Begin Magical Studies
              </button>
            </div>
            
            <p className="text-center text-sm mt-4 text-green-800">
              Already a wizard?{' '}
              <button
                onClick={() => {setShowSignup(false); setShowLogin(true);}}
                className="text-red-800 hover:underline"
              >
                Enter the Academy
              </button>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}