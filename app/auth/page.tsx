'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import GradientBackground from '@/components/GradientBackground';
import colors from '@/constants/colors';
import { UserCircle, AtSign, CheckCircle2, XCircle, Loader2 } from 'lucide-react';

type AuthStep = 'auth' | 'username';

export default function AuthPage() {
  const router = useRouter();
  const { signInWithGoogle, setUsername, firebaseUser, user } = useAuth();
  const [step, setStep] = useState<AuthStep>('auth');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Username entry state
  const [username, setUsernameValue] = useState('');

  // Username validation state
  const [usernameValidation, setUsernameValidation] = useState<{
    status: 'idle' | 'checking' | 'valid' | 'invalid';
    message?: string;
  }>({ status: 'idle' });
  const usernameCheckTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Check if user is authenticated with Firebase but hasn't set username
  useEffect(() => {
    if (firebaseUser && !user) {
      setStep('username');
    } else if (user) {
      router.push('/tasks');
    }
  }, [firebaseUser, user, router]);

  const handleUsernameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!username.trim()) {
      setError('Please enter a username');
      return;
    }

    if (usernameValidation.status !== 'valid') {
      setError('Please choose a valid username');
      return;
    }

    setLoading(true);

    const result = await setUsername(username.trim());

    setLoading(false);

    if (result.success) {
      router.push('/tasks');
    } else {
      setError(result.error || 'Failed to set username');
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setLoading(true);

    const result = await signInWithGoogle();

    setLoading(false);

    if (result.success) {
      if (result.isNewUser) {
        // New user - go to username entry
        setStep('username');
      } else {
        // Existing user - go to tasks
        router.push('/tasks');
      }
    } else {
      setError(result.error || 'Failed to sign in with Google');
    }
  };

  // Check username availability with debouncing
  useEffect(() => {
    // Clear any existing timeout
    if (usernameCheckTimeoutRef.current) {
      clearTimeout(usernameCheckTimeoutRef.current);
    }

    // Reset validation state if username is empty
    if (!username.trim()) {
      setUsernameValidation({ status: 'idle' });
      return;
    }

    // Username format validation
    if (!/^[a-zA-Z0-9_]{3,50}$/.test(username.trim())) {
      setUsernameValidation({ 
        status: 'invalid', 
        message: 'Username must be 3-50 characters (letters, numbers, underscores only)' 
      });
      return;
    }

    // Set checking state
    setUsernameValidation({ status: 'checking' });

    // Debounce the API call
    usernameCheckTimeoutRef.current = setTimeout(async () => {
      try {
        const response = await fetch('/api/auth/check-username', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: username.trim() }),
        });

        const data = await response.json();

        if (data.available) {
          setUsernameValidation({ status: 'valid', message: 'Username is available' });
        } else {
          setUsernameValidation({ 
            status: 'invalid', 
            message: data.error || 'Username is not available' 
          });
        }
      } catch (error) {
        console.error('Error checking username:', error);
        setUsernameValidation({ 
          status: 'invalid', 
          message: 'Error checking username availability' 
        });
      }
    }, 500); // 500ms debounce delay

    // Cleanup function
    return () => {
      if (usernameCheckTimeoutRef.current) {
        clearTimeout(usernameCheckTimeoutRef.current);
      }
    };
  }, [username]);

  return (
    <GradientBackground>
      <div style={{ 
        minHeight: '100vh', 
        display: 'flex', 
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px'
      }}>
        {/* Logo/Title */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{
            width: '80px',
            height: '80px',
            borderRadius: '24px',
            background: `linear-gradient(135deg, ${colors.coral} 0%, ${colors.coralHover} 100%)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 20px',
            boxShadow: `0 8px 16px ${colors.coral}40`,
          }}>
            <UserCircle size={48} color={colors.white} />
          </div>
          <h1 style={{
            fontSize: '36px',
            fontWeight: 700,
            color: colors.textPrimary,
            marginBottom: '8px',
          }}>
            Rhythm
          </h1>
          <p style={{
            fontSize: '16px',
            color: colors.textSecondary,
          }}>
            {step === 'username' ? 'Choose your username' : 'Sign in to continue'}
          </p>
        </div>

        {/* Auth Card */}
        <div style={{
          backgroundColor: colors.cardBackground,
          backdropFilter: 'blur(10px)',
          border: `1px solid ${colors.cardBorder}`,
          borderRadius: '24px',
          padding: '40px 32px',
          width: '100%',
          maxWidth: '440px',
          boxShadow: `0 8px 32px ${colors.shadowColor}`,
        }}>
          {step === 'username' ? (
            // Username Entry Step
            <>
              <h2 style={{
                fontSize: '24px',
                fontWeight: 700,
                color: colors.textPrimary,
                marginBottom: '8px',
                textAlign: 'center',
              }}>
                Almost there!
              </h2>
              <p style={{
                fontSize: '14px',
                color: colors.textSecondary,
                marginBottom: '24px',
                textAlign: 'center',
              }}>
                Choose a unique username to complete your profile
              </p>

              {/* Error Message */}
              {error && (
                <div style={{
                  padding: '12px 16px',
                  backgroundColor: `${colors.error}20`,
                  border: `1px solid ${colors.error}`,
                  borderRadius: '12px',
                  marginBottom: '20px',
                }}>
                  <p style={{ fontSize: '14px', color: colors.error }}>
                    {error}
                  </p>
                </div>
              )}

              <form onSubmit={handleUsernameSubmit}>
                {/* Username */}
                <div style={{ marginBottom: '24px' }}>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: 600,
                    color: colors.textPrimary,
                    marginBottom: '8px',
                  }}>
                    Username *
                  </label>
                  <div style={{ position: 'relative' }}>
                    <AtSign size={20} color={colors.textSecondary} style={{
                      position: 'absolute',
                      left: '14px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                    }} />
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsernameValue(e.target.value)}
                      placeholder="Choose a username"
                      style={{
                        width: '100%',
                        padding: '14px 44px 14px 44px',
                        fontSize: '15px',
                        backgroundColor: colors.white,
                        border: `1px solid ${
                          usernameValidation.status === 'valid' 
                            ? '#10b981' 
                            : usernameValidation.status === 'invalid' 
                            ? colors.error 
                            : colors.cardBorder
                        }`,
                        borderRadius: '12px',
                        outline: 'none',
                        color: colors.textPrimary,
                      }}
                    />
                    {/* Validation Icon */}
                    <div style={{
                      position: 'absolute',
                      right: '14px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                    }}>
                      {usernameValidation.status === 'checking' && (
                        <Loader2 size={20} color={colors.textSecondary} className="animate-spin" />
                      )}
                      {usernameValidation.status === 'valid' && (
                        <CheckCircle2 size={20} color="#10b981" />
                      )}
                      {usernameValidation.status === 'invalid' && (
                        <XCircle size={20} color={colors.error} />
                      )}
                    </div>
                  </div>
                  {/* Validation Message */}
                  {usernameValidation.message && (
                    <p style={{
                      fontSize: '13px',
                      marginTop: '6px',
                      color: usernameValidation.status === 'valid' ? '#10b981' : colors.error,
                    }}>
                      {usernameValidation.message}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading || usernameValidation.status !== 'valid'}
                  style={{
                    width: '100%',
                    padding: '16px',
                    fontSize: '16px',
                    fontWeight: 600,
                    color: colors.white,
                    backgroundColor: colors.coral,
                    border: 'none',
                    borderRadius: '12px',
                    cursor: (loading || usernameValidation.status !== 'valid') ? 'not-allowed' : 'pointer',
                    opacity: (loading || usernameValidation.status !== 'valid') ? 0.7 : 1,
                    boxShadow: `0 4px 12px ${colors.coral}40`,
                  }}
                >
                  {loading ? 'Setting Username...' : 'Continue'}
                </button>
              </form>
            </>
          ) : (
            // Auth Step (Google Sign-In only)
            <>
              {/* Error Message */}
              {error && (
                <div style={{
                  padding: '12px 16px',
                  backgroundColor: `${colors.error}20`,
                  border: `1px solid ${colors.error}`,
                  borderRadius: '12px',
                  marginBottom: '20px',
                }}>
                  <p style={{ fontSize: '14px', color: colors.error }}>
                    {error}
                  </p>
                </div>
              )}

              {/* Google Sign In Button */}
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={loading}
                style={{
                  width: '100%',
                  padding: '16px',
                  fontSize: '16px',
                  fontWeight: 600,
                  color: colors.textPrimary,
                  backgroundColor: colors.white,
                  border: `2px solid ${colors.cardBorder}`,
                  borderRadius: '12px',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '12px',
                  transition: 'all 0.2s ease',
                  boxShadow: `0 2px 8px ${colors.shadowColor}`,
                }}
                onMouseEnter={(e) => {
                  if (!loading) {
                    e.currentTarget.style.backgroundColor = colors.offWhite;
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = `0 4px 12px ${colors.shadowColor}`;
                  }
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = colors.white;
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = `0 2px 8px ${colors.shadowColor}`;
                }}
              >
                <svg width="24" height="24" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                {loading ? 'Signing in...' : 'Continue with Google'}
              </button>

              <p style={{
                marginTop: '24px',
                fontSize: '13px',
                color: colors.textSecondary,
                textAlign: 'center',
                lineHeight: '1.5',
              }}>
                By continuing, you agree to our Terms of Service and Privacy Policy
              </p>
            </>
          )}
        </div>
      </div>

      {/* Add CSS for spinner animation */}
      <style jsx>{`
        @keyframes spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
        .animate-spin {
          animation: spin 1s linear infinite;
        }
      `}</style>
    </GradientBackground>
  );
}
