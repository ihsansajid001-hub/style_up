import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ArrowLeft, KeyRound } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../lib/auth-context';
import { sendForm } from '../lib/contact-api-service';

interface PageProps {
  onNavigate: (page: string) => void;
}

const heading = { fontFamily: 'Playfair Display, Georgia, serif' };
const text = { fontFamily: 'Cormorant Garamond, serif' };
const inputClass =
  'w-full px-4 py-3 rounded-lg bg-input-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all';
const buttonClass =
  'w-full bg-primary text-primary-foreground py-3 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all';

function Layout({ title, intro, onNavigate, children }: PageProps & { title: string; intro: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-secondary/20 py-12 px-3 sm:px-4 md:px-6 lg:px-8">
      <div className="max-w-md mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary text-primary-foreground mb-4">
            <KeyRound className="w-8 h-8" />
          </div>
          <h1 className="text-4xl text-foreground mb-2" style={heading}>{title}</h1>
          <p className="text-muted-foreground text-base md:text-lg" style={text}>{intro}</p>
        </div>

        <div className="bg-card rounded-2xl shadow-xl p-6 md:p-8 border border-border">{children}</div>

        <div className="text-center mt-6">
          <button
            onClick={() => onNavigate('login')}
            className="text-muted-foreground hover:text-foreground transition-colors inline-flex items-center space-x-2"
            style={text}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to sign in</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function ForgotPasswordPage({ onNavigate }: PageProps) {
  const [email, setEmail] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSending(true);
    try {
      await sendForm('/auth/forgot-password.php', { email: email.trim() });
      setIsSent(true);
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setIsSending(false);
    }
  };

  if (isSent) {
    return (
      <Layout title="Check your email" intro="If this account exists, we sent an email with a link." onNavigate={onNavigate}>
        <p className="text-muted-foreground text-center" style={text}>
          The link works once, for 30 minutes. Nothing arrived? Look in your spam folder, or try again.
        </p>
        <button onClick={() => setIsSent(false)} className={`${buttonClass} mt-6`} style={heading}>
          Try again
        </button>
      </Layout>
    );
  }

  return (
    <Layout title="Forgot password?" intro="We will email you a link to choose a new one." onNavigate={onNavigate}>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <label htmlFor="email" className="block text-sm text-foreground" style={heading}>Email Address</label>
          <input
            type="email"
            id="email"
            autoComplete="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
            placeholder="your@email.com"
            className={inputClass}
            style={text}
          />
        </div>
        <button type="submit" disabled={isSending} className={buttonClass} style={heading}>
          {isSending ? 'Sending...' : 'Send link'}
        </button>
      </form>
    </Layout>
  );
}

export function ResetPasswordPage({ onNavigate }: PageProps) {
  const { user, signOut } = useAuth();
  const token = useLocation().hash.slice(1);
  const [password, setPassword] = useState('');
  const [repeat, setRepeat] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== repeat) {
      toast.error('The passwords are not the same');
      return;
    }

    setIsSaving(true);
    try {
      await sendForm('/auth/reset-password.php', { token, password });
      // The reset ended every login, also the one in this browser
      if (user) signOut();
      toast.success('Your password was changed, you can sign in now');
      onNavigate('login');
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setIsSaving(false);
    }
  };

  if (!token) {
    return (
      <Layout title="Link not complete" intro="Open the link from the email again, or request a new one." onNavigate={onNavigate}>
        <button onClick={() => onNavigate('forgot-password')} className={buttonClass} style={heading}>
          Request a new link
        </button>
      </Layout>
    );
  }

  return (
    <Layout title="New password" intro="Choose a password of at least 8 characters." onNavigate={onNavigate}>
      <form onSubmit={handleSubmit} className="space-y-6">
        {[
          { id: 'password', label: 'New password', value: password, change: setPassword },
          { id: 'repeat', label: 'Repeat new password', value: repeat, change: setRepeat },
        ].map(field => (
          <div key={field.id} className="space-y-2">
            <label htmlFor={field.id} className="block text-sm text-foreground" style={heading}>{field.label}</label>
            <input
              type="password"
              id={field.id}
              autoComplete="new-password"
              value={field.value}
              onChange={e => field.change(e.target.value)}
              required
              minLength={8}
              className={inputClass}
              style={text}
            />
          </div>
        ))}
        <button type="submit" disabled={isSaving} className={buttonClass} style={heading}>
          {isSaving ? 'Saving...' : 'Save new password'}
        </button>
        <button
          type="button"
          onClick={() => onNavigate('forgot-password')}
          className="w-full text-sm text-primary hover:text-primary/80 transition-colors"
          style={text}
        >
          Request a new link
        </button>
      </form>
    </Layout>
  );
}
