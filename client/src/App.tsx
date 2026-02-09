import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { getListings, sendOtp, verifyOtp } from './api';
import ListingCard from './components/ListingCard';
import AdminDashboard from './components/AdminDashboard';
import EmptyState from './components/EmptyState';
import ErrorBoundary from './components/ErrorBoundary';
import './App.css';

function App() {
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'LOGIN' | 'OTP' | 'FEED' | 'ADMIN' | 'BOT'>('LOGIN');


  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token) {
      if (window.location.pathname === '/admin') {
        setStep('ADMIN');
      } else {
        setStep('FEED');
        search();
      }
    }
  }, [token]);

  const handleLogin = async () => {
    await sendOtp(phoneNumber);
    setStep('OTP');
  };

  const handleVerify = async () => {
    const data = await verifyOtp(phoneNumber, otp);
    localStorage.setItem('token', data.token);
    setToken(data.token);
  };

  const search = async () => {
    setLoading(true);
    try {
      // Simulate lat/lng for Enugu (6.4, 7.5)
      const data = await getListings(query, 6.44, 7.51);
      setResults(data);
    } catch (err) {
      console.error(err);
      if ((err as any).response?.status === 401) {
        alert('Session expired. Please login again.');
        localStorage.removeItem('token');
        setToken(null);
        setStep('LOGIN');
      }
    } finally {
      setLoading(false);
    }
  };

  const renderContent = () => {
    if (step === 'LOGIN') {
      return (
        <div className="login-container">
          <Helmet>
            <title>Login | AlphaGravity</title>
          </Helmet>
          <h1>Welcome to AlphaGravity</h1>
          <input
            type="tel"
            placeholder="+2348012345678"
            value={phoneNumber}
            onChange={e => setPhoneNumber(e.target.value)}
          />
          <button onClick={handleLogin}>Log In / Sign Up</button>
        </div>
      )
    }

    if (step === 'OTP') {
      return (
        <div className="login-container">
          <Helmet>
            <title>Verify OTP | AlphaGravity</title>
          </Helmet>
          <h1>Verify OTP</h1>
          <p>Code sent to {phoneNumber}</p>
          <input
            type="text"
            placeholder="123456"
            value={otp}
            onChange={e => setOtp(e.target.value)}
          />
          <button onClick={handleVerify}>Verify</button>
        </div>
      )
    }

    if (step === 'ADMIN') {
      return (
        <>
          <Helmet>
            <title>Admin Dashboard | AlphaGravity</title>
          </Helmet>
          <AdminDashboard />
        </>
      );
    }

    if (step === 'BOT') {
      const [botLog, setBotLog] = useState<{ sender: 'user' | 'bot', text: string }[]>([]);
      const [input, setInput] = useState('');

      const handleSend = async () => {
        if (!input.trim()) return;
        const userMsg = input;
        setBotLog(prev => [...prev, { sender: 'user', text: userMsg }]);
        setInput('');
        try {
          // Determine userId from token logic or context if crucial
          // api.sendMessage handles the call
          const reply = await import('./api').then(m => m.sendMessage(userMsg));
          setBotLog(prev => [...prev, { sender: 'bot', text: reply }]);
        } catch (e) {
          setBotLog(prev => [...prev, { sender: 'bot', text: 'Error contacting bot.' }]);
        }
      };

      return (
        <div className="app-container">
          <Helmet><title>AI Assistant | AlphaGravity</title></Helmet>
          <header className="header">
            <h1>AlphaGravity Bot 🤖</h1>
            <button onClick={() => setStep('FEED')}>Back to Search</button>
          </header>
          <div className="chat-interface" style={{ padding: '20px', maxWidth: '600px', margin: '0 auto' }}>
            <div className="messages" style={{ minHeight: '300px', border: '1px solid #ddd', padding: '10px', marginBottom: '10px', borderRadius: '8px' }}>
              {botLog.map((m, i) => (
                <div key={i} style={{ textAlign: m.sender === 'user' ? 'right' : 'left', margin: '5px 0' }}>
                  <span style={{ background: m.sender === 'user' ? '#e1ffc7' : '#f1f1f1', padding: '8px', borderRadius: '8px', display: 'inline-block' }}>
                    {m.text}
                  </span>
                </div>
              ))}
              {botLog.length === 0 && <p style={{ color: '#999', textAlign: 'center' }}>Ask me for a plumber, apartment, or gig...</p>}
            </div>
            <div style={{ display: 'flex' }}>
              <input
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSend()}
                placeholder="Type a message..."
                style={{ flex: 1, padding: '10px', marginRight: '10px' }}
              />
              <button onClick={handleSend} style={{ padding: '10px 20px' }}>Send</button>
            </div>
          </div>
        </div>
      )
    }

    return (
      <div className="app-container">

        <Helmet>
          <title>{query ? `${query} in Enugu | AlphaGravity` : "AlphaGravity | Find Services & Rentals in Enugu"}</title>
          <meta name="description" content="The hyperlocal marketplace for Enugu. Find verified plumbers, rentals, and more." />
          <meta property="og:title" content="AlphaGravity - Enugu's Hyperlocal Market" />
          <meta property="og:description" content="Connecting you to the best services in Enugu." />
          <meta property="og:image" content="/og-image.png" />
        </Helmet>
        <header className="header">
          <h1>AlphaGravity 🇳🇬</h1>
          <div>
            <button onClick={() => setStep('BOT')} style={{ fontSize: '0.8rem', marginRight: '10px', background: '#673ab7' }}>🤖 Ask AI</button>
            <button onClick={() => { setStep('ADMIN'); window.history.pushState({}, '', '/admin'); }} style={{ fontSize: '0.8rem', marginRight: '10px' }}>Admin HQ</button>
            <button onClick={() => { localStorage.removeItem('token'); setToken(null); setStep('LOGIN'); }} style={{ fontSize: '0.8rem' }}>Logout</button>
          </div>
        </header>


        <div className="search-bar">
          <input
            type="text"
            placeholder="What do you need? (e.g. Plumber)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && search()}
          />
          <button onClick={search}>Search</button>
        </div>

        <div className="feed">
          {loading ? <p>Loading...</p> : (
            results.length > 0 ? (
              results.map((item: any) => (
                <ListingCard
                  key={item.listing.id}
                  listing={item.listing}
                  score={item.score}
                />
              ))
            ) : (
              <EmptyState onReset={() => { setQuery(''); search(); }} />
            )
          )}
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      {renderContent()}
    </ErrorBoundary>
  );
}

export default App;
