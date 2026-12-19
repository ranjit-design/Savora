import React, { useState, useEffect } from 'react';
import { User, Lock, EyeOff, Eye, Mail, Briefcase } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useSignIn, useSignUp } from '@clerk/clerk-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';
import './LoginPage.css';

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  
  // Clerk hooks
  const { isLoaded: isSignInLoaded, signIn, setActive: setSignInActive } = useSignIn();
  const { isLoaded: isSignUpLoaded, signUp, setActive: setSignUpActive } = useSignUp();
  
  // OTP state
  const [pendingVerification, setPendingVerification] = useState(false);
  const [code, setCode] = useState('');

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  
  // Signup state
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupConfirm, setSignupConfirm] = useState('');
  const [signupRole, setSignupRole] = useState('CUSTOMER');

  const [errorMsg, setErrorMsg] = useState('');
  
  const { isAuthenticated, redirectAfterLogin, setRedirectAfterLogin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectAfterLogin || '/');
    }
  }, [isAuthenticated, navigate, redirectAfterLogin]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!isSignInLoaded) return;
    
    try {
      const result = await signIn.create({
        identifier: loginEmail,
        password: loginPassword,
      });
      
      if (result.status === 'complete') {
        await setSignInActive({ session: result.createdSessionId });
        navigate(redirectAfterLogin || '/');
        setRedirectAfterLogin(null);
      } else {
        console.log(result);
      }
    } catch (err) {
      console.error(err);
      setErrorMsg(err.errors ? err.errors[0].message : err.message);
    }
  };

  const handleGoogleLogin = (e) => {
    e.preventDefault();
    if (!isSignInLoaded) return;
    signIn.authenticateWithRedirect({
      strategy: 'oauth_google',
      redirectUrl: '/sso-callback',
      redirectUrlFallback: '/'
    });
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (signupPassword !== signupConfirm) {
      setErrorMsg('Passwords do not match');
      return;
    }
    if (!isSignUpLoaded) return;

    try {
      const nameParts = signupName.split(' ');
      
      await signUp.create({
        emailAddress: signupEmail,
        password: signupPassword,
        firstName: nameParts[0] || '',
        lastName: nameParts.slice(1).join(' ') || '',
        unsafeMetadata: { role: signupRole }
      });
      
      await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
      setPendingVerification(true);
    } catch (err) {
      console.error(err);
      setErrorMsg(err.errors ? err.errors[0].message : err.message);
    }
  };

  const onPressVerify = async (e) => {
    e.preventDefault();
    if (!isSignUpLoaded) return;
    try {
      const completeSignUp = await signUp.attemptEmailAddressVerification({ code });
      if (completeSignUp.status !== 'complete') {
        console.log(JSON.stringify(completeSignUp, null, 2));
      }
      if (completeSignUp.status === 'complete') {
        await setSignUpActive({ session: completeSignUp.createdSessionId });
        navigate(redirectAfterLogin || '/');
        setRedirectAfterLogin(null);
      }
    } catch (err) {
      console.error(err);
      setErrorMsg(err.errors ? err.errors[0].message : err.message);
    }
  };

  return (
    <div className="login-page-wrapper">
      {/* Full Container with 3D Flip (Image + Form flip simultaneously) */}
      <div className="login-card-container">
        <div className={`flip-card-inner ${isSignUp ? 'flipped' : ''}`}>

          {/* Front: Login Image + Login Form */}
          <div className="flip-card-front login-container">
            <div className="login-illustration-side">
              <img
                src="/images/saffron-burreta.webp"
                alt="Saffron Burrata"
              />
            </div>

            <div className="login-card">
              <div className="login-header">
                <h2>Welcome Back!</h2>
                <p>Login to continue</p>
              </div>

              <form className="login-form" onSubmit={handleLogin}>
                {errorMsg && !isSignUp && <div className="error-message" style={{color:'red', fontSize:'14px', marginBottom:'10px'}}>{errorMsg}</div>}
                <div className="input-group">
                  <div className="input-icon">
                    <User size={18} />
                  </div>
                  <input 
                    type="email" 
                    placeholder="Email Address" 
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="input-group">
                  <div className="input-icon">
                    <Lock size={18} />
                  </div>
                  <input 
                    type={showPassword ? "text" : "password"} 
                    placeholder="Password" 
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    required
                  />
                  <div 
                    className="input-action" 
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <Eye size={18} /> : <EyeOff size={18} />}
                  </div>
                </div>

                <div className="forgot-password">
                  <Link to="#">Forgot Password?</Link>
                </div>

                <button type="submit" className="login-btn">
                  Login
                </button>
              </form>

              <div className="divider">
                <span>or continue with</span>
              </div>

              <div className="social-login">
                <button className="social-btn google-btn" type="button" onClick={handleGoogleLogin}>
                  <svg viewBox="0 0 24 24" width="20" height="20" xmlns="http://www.w3.org/2000/svg">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                  </svg>
                </button>
              </div>

              <div className="signup-prompt">
                Don't have an account? <span className="link-text" onClick={() => setIsSignUp(true)}>Sign Up</span>
              </div>
            </div>
          </div>

          {/* Back: Sign Up Image + Sign Up Form */}
          <div className="flip-card-back login-container">
            <div className="login-illustration-side">
              <img
                src="/images/seared-scallops.webp"
                alt="Seared Scallops"
              />
            </div>

            <div className="login-card">
              <div className="login-header">
                <h2>{pendingVerification ? 'Verify Email' : 'Create Account'}</h2>
                <p>{pendingVerification ? 'Enter the code sent to your email' : 'Join us today'}</p>
              </div>

              {!pendingVerification ? (
                <form className="login-form" onSubmit={handleSignUp}>
                {errorMsg && isSignUp && <div className="error-message" style={{color:'red', fontSize:'14px', marginBottom:'10px'}}>{errorMsg}</div>}
                <div className="input-group">
                  <div className="input-icon">
                    <User size={18} />
                  </div>
                  <input type="text" placeholder="Full Name" value={signupName} onChange={e => setSignupName(e.target.value)} required />
                </div>
                
                <div className="input-group">
                  <div className="input-icon">
                    <Mail size={18} />
                  </div>
                  <input type="email" placeholder="Email Address" value={signupEmail} onChange={e => setSignupEmail(e.target.value)} required />
                </div>

                <div className="input-group">
                  <div className="input-icon">
                    <Lock size={18} />
                  </div>
                  <input 
                    type={showPassword ? "text" : "password"} 
                    placeholder="Password" 
                    value={signupPassword}
                    onChange={e => setSignupPassword(e.target.value)}
                    required
                  />
                  <div 
                    className="input-action" 
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <Eye size={18} /> : <EyeOff size={18} />}
                  </div>
                </div>

                <div className="input-group">
                  <div className="input-icon">
                    <Lock size={18} />
                  </div>
                  <input 
                    type={showPassword ? "text" : "password"} 
                    placeholder="Confirm Password" 
                    value={signupConfirm}
                    onChange={e => setSignupConfirm(e.target.value)}
                    required
                  />
                  <div 
                    className="input-action" 
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <Eye size={18} /> : <EyeOff size={18} />}
                  </div>
                </div>
                
                <div className="input-group role-selector">
                  <div className="input-icon">
                    <Briefcase size={18} />
                  </div>
                  <select 
                    value={signupRole}
                    onChange={e => setSignupRole(e.target.value)}
                    style={{width: '100%', padding: '12px 12px 12px 45px', border: '1px solid #ddd', borderRadius: '8px', background: '#f9f9f9', outline: 'none', color: '#555'}}
                  >
                    <option value="CUSTOMER">I am a Customer</option>
                    <option value="RESTAURANT_OWNER">I am a Restaurant Owner</option>
                  </select>
                </div>

                <button type="submit" className="login-btn">
                  Sign Up
                </button>
              </form>
              ) : (
                <form className="login-form" onSubmit={onPressVerify}>
                  {errorMsg && <div className="error-message" style={{color:'red', fontSize:'14px', marginBottom:'10px'}}>{errorMsg}</div>}
                  <div className="input-group">
                    <input 
                      type="text" 
                      placeholder="Verification Code" 
                      value={code} 
                      onChange={e => setCode(e.target.value)} 
                      required 
                      style={{paddingLeft: '15px', width: '100%', height: '45px', border: '1px solid #ddd', borderRadius: '8px'}}
                    />
                  </div>
                  <button type="submit" className="login-btn">Verify Email</button>
                  <button type="button" className="login-btn" style={{marginTop: '10px', background: 'transparent', color: '#666', border: '1px solid #ccc'}} onClick={() => setPendingVerification(false)}>Back</button>
                </form>
              )}

              <div className="divider">
                <span>or continue with</span>
              </div>

              <div className="social-login">
                <button className="social-btn google-btn" type="button" onClick={handleGoogleLogin}>
                  <svg viewBox="0 0 24 24" width="20" height="20" xmlns="http://www.w3.org/2000/svg">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                  </svg>
                </button>
              </div>

              <div className="signup-prompt">
                Already have an account? <span className="link-text" onClick={() => setIsSignUp(false)}>Login</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
