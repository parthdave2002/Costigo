import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { clearError, login, register } from '@/store/slices/authSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

export default function SignIn() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [mode, setMode] = useState<'signin' | 'register'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [validationError, setValidationError] = useState('');
  const { status, error } = useAppSelector((state) => state.auth);

  return (
    <div className="container-x py-14">
      <form className="card mx-auto max-w-md space-y-5 p-7" noValidate onSubmit={(e) => {
        e.preventDefault();
        setValidationError('');
        dispatch(clearError());
        if (mode === 'register' && !name.trim()) { setValidationError('Enter your name.'); return; }
        if (!/^\S+@\S+\.\S+$/.test(email)) { setValidationError('Enter a valid email address.'); return; }
        if (password.length < 8) { setValidationError('Password must be at least 8 characters.'); return; }

        const action = mode === 'register'
          ? register({ name: name.trim(), email: email.trim(), password })
          : login({ email: email.trim(), password });
        dispatch(action).unwrap().then(() => {
          const from = (location.state as { from?: string } | null)?.from;
          navigate(from || '/trips');
        }).catch(() => undefined);
      }}>
        <h1 className="text-3xl font-extrabold">{mode === 'register' ? 'Create account' : 'Sign in'}</h1>
        <p className="text-sm text-ink-soft">Use your travel account to save and sync trips with the server.</p>
        {mode === 'register' && (
        <div>
          <label className="label" htmlFor="name">Name</label>
          <input id="name" className="field" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        )}
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" type="email" className="field" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <input id="password" type="password" className="field" autoComplete={mode === 'register' ? 'new-password' : 'current-password'} value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        {(validationError || error) && <p role="alert" className="text-sm text-coral">{validationError || error}</p>}
        <button className="btn btn-dark w-full" type="submit" disabled={status === 'loading'}>
          {status === 'loading' ? 'Please wait...' : mode === 'register' ? 'Create account' : 'Sign in'}
        </button>
        <button type="button" className="w-full text-center text-sm font-medium text-ink-soft" onClick={() => {
          setMode(mode === 'signin' ? 'register' : 'signin');
          setValidationError('');
          dispatch(clearError());
        }}>
          {mode === 'signin' ? 'New here? Create an account' : 'Already have an account? Sign in'}
        </button>
      </form>
    </div>
  );
}
