import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, Input } from '@/components/ui';
import { updateProfile } from '@/lib/auth';
import { fetchSocieties, type SocietyOption } from '@/lib/society';
import { useAuth } from '@/providers/AuthProvider';
import { Spinner } from '@/components/ui/Spinner';

export function CompleteProfilePage() {
  const navigate = useNavigate();
  const { user, refreshProfile, setAuthResult } = useAuth();

  const [name, setName] = useState(user?.name ?? '');
  const [apartmentNumber, setApartmentNumber] = useState(user?.apartmentNumber ?? '');
  const [societies, setSocieties] = useState<SocietyOption[]>([]);
  const [selectedSocietyId, setSelectedSocietyId] = useState<string | null>(user?.societyId ?? null);
  const [loadingSocieties, setLoadingSocieties] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchSocieties()
      .then(setSocieties)
      .catch(() => setError('Failed to load societies'))
      .finally(() => setLoadingSocieties(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim() || !selectedSocietyId || !apartmentNumber.trim()) {
      setError('Please fill in all fields and select a society.');
      return;
    }

    setIsSubmitting(true);
    try {
      const profile = await updateProfile({
        name: name.trim(),
        societyId: selectedSocietyId,
        apartmentNumber: apartmentNumber.trim(),
      });
      await refreshProfile();
      setAuthResult({
        user: { ...user!, name: profile.name, societyId: profile.societyId, society: profile.society },
        profile,
        needsProfileSetup: false,
        needsEmailVerification: !profile.isEmailVerified,
      });
      navigate('/chats');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save profile');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background-light px-4 py-8 dark:bg-background-dark">
      <div className="w-full max-w-md">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Complete your profile</h1>
          <p className="mt-2 text-sm text-slate-500">
            Tell us about your residence so we can connect you to your society.
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-button border border-error/30 bg-red-50 px-4 py-3 text-sm text-error">
            {error}
          </div>
        )}

        <Card>
          <form onSubmit={handleSubmit}>
            <Input label="Full name" value={name} onChange={(e) => setName(e.target.value)} />
            <Input
              label="Apartment / Flat number"
              placeholder="A-1204"
              value={apartmentNumber}
              onChange={(e) => setApartmentNumber(e.target.value)}
            />

            <p className="mb-2 text-sm font-medium text-slate-900 dark:text-slate-100">Your society</p>
            {loadingSocieties ? (
              <Spinner />
            ) : (
              <div className="mb-4 space-y-2">
                {societies.map((society) => (
                  <button
                    key={society.id}
                    type="button"
                    onClick={() => setSelectedSocietyId(society.id)}
                    className={`w-full rounded-button border p-4 text-left transition ${
                      selectedSocietyId === society.id
                        ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/20'
                        : 'border-border-light dark:border-border-dark'
                    }`}
                  >
                    <p className="font-semibold text-slate-900 dark:text-white">{society.name}</p>
                    {(society.city || society.state) && (
                      <p className="mt-0.5 text-sm text-slate-500">
                        {[society.city, society.state].filter(Boolean).join(', ')}
                      </p>
                    )}
                  </button>
                ))}
              </div>
            )}

            <Button type="submit" fullWidth loading={isSubmitting}>
              Continue
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
