import re

with open('src/pages/LoginPage.jsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Add imports
content = content.replace("import { Link, useNavigate } from 'react-router-dom';", 
"import { Link, useNavigate } from 'react-router-dom';\nimport { useSignIn, useSignUp } from '@clerk/clerk-react';")

# Add state
states = """  const [showPassword, setShowPassword] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  
  // Clerk hooks
  const { isLoaded: isSignInLoaded, signIn, setActive: setSignInActive } = useSignIn();
  const { isLoaded: isSignUpLoaded, signUp, setActive: setSignUpActive } = useSignUp();
  
  // OTP state
  const [pendingVerification, setPendingVerification] = useState(false);
  const [code, setCode] = useState('');
"""
content = re.sub(r'  const \[showPassword, setShowPassword\] = useState\(false\);\n  const \[isSignUp, setIsSignUp\] = useState\(false\);', states, content)

# Replace handleLogin
handle_login = """  const handleLogin = async (e) => {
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
"""

content = re.sub(r'  const handleLogin = async \(e\) => \{[\s\S]*?  const handleSignUp = async', handle_login + '\n  const handleSignUp = async', content)

# Replace handleSignUp
handle_signup = """  const handleSignUp = async (e) => {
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
"""

content = re.sub(r'  const handleSignUp = async \(e\) => \{[\s\S]*?  return \(', handle_signup + '\n  return (', content)

# Find signup form and add OTP conditionally
signup_form = """            <div className="flip-card-back login-card">
              <div className="login-header">
                <h2>{pendingVerification ? 'Verify Email' : 'Create Account'}</h2>
                <p>{pendingVerification ? 'Enter the code sent to your email' : 'Join us today'}</p>
              </div>

              {!pendingVerification ? (
                <form className="login-form" onSubmit={handleSignUp}>"""

content = content.replace("""            <div className="flip-card-back login-card">
              <div className="login-header">
                <h2>Create Account</h2>
                <p>Join us today</p>
              </div>

              <form className="login-form" onSubmit={handleSignUp}>""", signup_form)

otp_form = """                <button type="submit" className="login-btn">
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
              )}"""

content = content.replace("""                <button type="submit" className="login-btn">
                  Sign Up
                </button>
              </form>""", otp_form)

# Add handleGoogleLogin to both social buttons
content = content.replace('<button className="social-btn google-btn">', '<button className="social-btn google-btn" type="button" onClick={handleGoogleLogin}>')

with open('src/pages/LoginPage.jsx', 'w', encoding='utf-8') as f:
    f.write(content)
