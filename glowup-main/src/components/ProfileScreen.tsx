import { useState, type FormEvent } from 'react';
import { sendEmailVerification, sendPasswordResetEmail, type User } from 'firebase/auth';
import { Check, Download, KeyRound, LogOut, MailCheck, Sparkles } from 'lucide-react';
import { auth } from '../firebase';
import { updateUserProfileDetails } from '../services/glowupFirestore';
import { downloadGlowupFlutterZip } from '../utils/flutterZip';
import { getInitials, SKIN_TYPES, type SkinType } from '../utils/glowupUtils';
import { GlowupBrandMark } from './GlowupBrandMark';

interface ProfileScreenProps {
  user: User | null;
  demoMode: boolean;
  displayName: string;
  skinType: SkinType;
  routineCount: number;
  productCount: number;
  onProfileUpdated: (nextName: string, nextSkinType: SkinType) => void;
  onLoadStarter?: () => Promise<void>;
  onSignOut: () => Promise<void>;
}

export function ProfileScreen({
  user,
  demoMode,
  displayName,
  skinType,
  routineCount,
  productCount,
  onProfileUpdated,
  onLoadStarter,
  onSignOut,
}: ProfileScreenProps) {
  const [nameInput, setNameInput] = useState(displayName);
  const [skinInput, setSkinInput] = useState<SkinType>(skinType);
  const [nameError, setNameError] = useState('');
  const [nameSaved, setNameSaved] = useState('');
  const [saving, setSaving] = useState(false);

  const [actionMessage, setActionMessage] = useState('');
  const [actionError, setActionError] = useState('');
  const [sendingReset, setSendingReset] = useState(false);
  const [sendingVerify, setSendingVerify] = useState(false);
  const [downloadingZip, setDownloadingZip] = useState(false);

  const email = demoMode ? 'anila@glowup.app' : user?.email || '';

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setNameError('');
    setNameSaved('');
    const trimmed = nameInput.trim();
    if (trimmed.length < 2) {
      setNameError('Enter at least 2 characters for your name.');
      return;
    }

    setSaving(true);
    try {
      if (demoMode || !user) {
        onProfileUpdated(trimmed, skinInput);
        setNameSaved('Profile updated.');
      } else {
        const updatedName = await updateUserProfileDetails(user, trimmed, skinInput);
        onProfileUpdated(updatedName, skinInput);
        setNameSaved('Profile saved.');
      }
    } catch (err) {
      setNameError(err instanceof Error ? err.message : 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordReset = async () => {
    setActionError('');
    setActionMessage('');
    if (demoMode || !email) {
      setActionMessage(`Password reset preview sent to ${email || 'your email'}.`);
      return;
    }
    setSendingReset(true);
    try {
      await sendPasswordResetEmail(auth, email);
      setActionMessage(`Password reset link sent to ${email}.`);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not send reset email.');
    } finally {
      setSendingReset(false);
    }
  };

  const handleSendVerification = async () => {
    if (!user || demoMode) return;
    setActionError('');
    setActionMessage('');
    setSendingVerify(true);
    try {
      await sendEmailVerification(user);
      setActionMessage(`Verification email sent to ${user.email}.`);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not send verification email.');
    } finally {
      setSendingVerify(false);
    }
  };

  const handleDownloadZip = async () => {
    setActionError('');
    setDownloadingZip(true);
    try {
      await downloadGlowupFlutterZip();
      setActionMessage('Downloaded glowup-flutter.zip for VS Code & Android APK build.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not create Flutter ZIP.');
    } finally {
      setDownloadingZip(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-serif-display text-[32px] sm:text-4xl font-bold text-[#2D2226] tracking-tight leading-tight">
            My Profile
          </h1>
          <p className="mt-1 text-sm text-[#736168]">Your skin preferences and account</p>
        </div>
        <div className="lg:hidden pt-1">
          <GlowupBrandMark compact />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Identity & Skin Type Card */}
        <section
          aria-label="Profile details"
          className="lg:col-span-6 bg-white rounded-[26px] p-6 border border-[#F4E7EA] shadow-[0_12px_34px_-14px_rgba(212,134,152,0.16)] space-y-5"
        >
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-[#F8EAEF] border border-[#EED9E0] text-[#2D2226] font-bold text-lg flex items-center justify-center shrink-0">
              {getInitials(displayName)}
            </div>
            <div className="min-w-0">
              <h2 className="font-serif-display text-2xl font-bold text-[#2D2226] truncate">
                {displayName}
              </h2>
              <p className="text-sm text-[#736168] truncate">{email}</p>
              <p className="mt-1 text-xs text-[#A8586D] font-medium tabular-nums">
                {skinType} skin · {routineCount} steps · {productCount} products
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveProfile} noValidate className="space-y-4 pt-3 border-t border-[#F4E7EA]">
            <div>
              <label
                htmlFor="profile-display-name"
                className="block text-xs font-semibold text-[#6F5C63] mb-1.5"
              >
                Display Name
              </label>
              <input
                id="profile-display-name"
                type="text"
                maxLength={80}
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="w-full h-12 rounded-2xl border border-[#ECE0E4] bg-[#FDFBFC] px-4 text-sm text-[#2D2226] focus:outline-none focus:border-[#D48698]"
              />
            </div>

            <div>
              <span className="block text-xs font-semibold text-[#6F5C63] mb-2">Skin Type</span>
              <div className="flex flex-wrap gap-2">
                {SKIN_TYPES.map((type) => (
                  <button
                    key={type}
                    type="button"
                    aria-pressed={skinInput === type}
                    onClick={() => setSkinInput(type)}
                    className={`h-11 px-3.5 rounded-full text-xs font-semibold border transition-all whitespace-nowrap ${
                      skinInput === type
                        ? 'bg-[#D48698] text-white border-[#D48698]'
                        : 'bg-[#FDFBFC] text-[#6F5C63] border-[#ECE0E4]'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            {nameError && <p className="text-xs text-[#B8526B]">{nameError}</p>}
            {nameSaved && <p className="text-xs text-[#3C8B74] font-medium">{nameSaved}</p>}

            <button
              type="submit"
              disabled={saving}
              className="w-full h-12 rounded-full bg-[#D48698] text-white font-semibold text-sm shadow-[0_10px_22px_-6px_rgba(212,134,152,0.5)] hover:bg-[#C67286] disabled:opacity-60 transition-all inline-flex items-center justify-center gap-2"
            >
              <Check className="w-4 h-4" />
              <span>{saving ? 'Saving...' : 'Save Profile'}</span>
            </button>
          </form>
        </section>

        {/* Account & Flutter Actions */}
        <section
          aria-label="Account and app tools"
          className="lg:col-span-6 bg-white rounded-[26px] p-6 border border-[#F4E7EA] shadow-[0_12px_34px_-14px_rgba(212,134,152,0.16)] space-y-4"
        >
          <div>
            <h2 className="font-serif-display text-xl font-bold text-[#2D2226]">
              Account &amp; App
            </h2>
            <p className="mt-1 text-xs text-[#736168]">
              Manage your account security, starter shelf, or export Flutter APK source.
            </p>
          </div>

          {actionError && (
            <div role="alert" className="rounded-xl bg-[#FDF0F3] border border-[#D48698]/40 px-3.5 py-2.5 text-xs text-[#9C485B]">
              {actionError}
            </div>
          )}

          {actionMessage && (
            <div role="status" className="rounded-xl bg-[#EEF8F4] border border-[#82C9B0]/40 px-3.5 py-2.5 text-xs text-[#2B6E59]">
              {actionMessage}
            </div>
          )}

          <div className="space-y-2.5">
            {onLoadStarter && (
              <button
                type="button"
                onClick={() => void onLoadStarter()}
                className="w-full h-12 px-4 rounded-2xl bg-[#FDF8F8] hover:bg-[#F8EAEF] text-sm font-semibold text-[#2D2226] flex items-center gap-2.5 transition-colors"
              >
                <Sparkles className="w-4 h-4 text-[#D48698]" />
                <span>Load Starter Routine &amp; Cabinet</span>
              </button>
            )}

            {!demoMode && user && !user.emailVerified && (
              <button
                type="button"
                onClick={handleSendVerification}
                disabled={sendingVerify}
                className="w-full h-12 px-4 rounded-2xl bg-[#FDF8F8] hover:bg-[#F8EAEF] text-sm font-semibold text-[#2D2226] flex items-center gap-2.5 transition-colors"
              >
                <MailCheck className="w-4 h-4 text-[#D48698]" />
                <span>{sendingVerify ? 'Sending...' : 'Send Verification Email'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={handlePasswordReset}
              disabled={sendingReset}
              className="w-full h-12 px-4 rounded-2xl bg-[#FDF8F8] hover:bg-[#F8EAEF] text-sm font-semibold text-[#2D2226] flex items-center gap-2.5 transition-colors"
            >
              <KeyRound className="w-4 h-4 text-[#D48698]" />
              <span>{sendingReset ? 'Sending reset link...' : 'Send Password Reset Email'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadZip}
              disabled={downloadingZip}
              className="w-full h-12 px-4 rounded-2xl bg-[#FDF8F8] hover:bg-[#F8EAEF] text-sm font-semibold text-[#2D2226] flex items-center gap-2.5 transition-colors"
            >
              <Download className="w-4 h-4 text-[#D48698]" />
              <span>{downloadingZip ? 'Preparing ZIP...' : 'Download Flutter Source (.zip)'}</span>
            </button>

            <button
              type="button"
              onClick={() => void onSignOut()}
              className="w-full h-12 px-4 rounded-2xl bg-[#F8EAEF] hover:bg-[#F2DCE4] text-sm font-semibold text-[#A95065] flex items-center gap-2.5 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
