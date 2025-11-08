import { useEffect, useState } from 'react';
import { useAuth0 ,withAuthenticationRequired} from '@auth0/auth0-react';
import { createFileRoute } from '@tanstack/react-router'
import { useApiMutation, useCurrentUser } from '../integrations/api';
import type {FormEvent} from 'react';
import type {UserUpdateIn, UserOut } from '../../../../packages/api/src/users';





export const Route = createFileRoute('/profile')({
  component: RouteComponent,
})

function RouteComponent() {
  const { data: user, showLoading, isEnabled } = useCurrentUser();

  const [formData, setFormData] = useState<UserUpdateIn>({});

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [bio, setBio]= useState('');
  useEffect(() => {
    if (user) {
      setName(user.name ?? '');
      setEmail(user.email ?? '');
    }
  }, [user]);

  const updateUserMutation = useApiMutation<UserUpdateIn>({
    path: '/users/me',
    method: 'PATCH',
    invalidateKeys: [['users', 'me']],
  });

  if (showLoading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading profile...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-linear-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Could not fetch user info.</div>
      </div>
    );
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setMessage(null);

    // Validate with Zod before sending
    const result = UserUpdateIn.safeParse(formData);
    if (!result.success) {
      setMessage('Validation failed: ' + result.error.map( error => err.message).join(', '));
      return;
    }
    try {
      await updateUserMutation.mutateAsync(result.data);
      setMessage('Profile updated successfully!');
    } catch (err) {
      console.error(err);
      setMessage('Failed to update profile.');
    }
  };
  const [message, setMessage] = useState<string | null>(null);


  return (
    <div className="min-h-screen bg-linear-to-br from-slate-900 via-purple-900 to-slate-900 p-6 flex items-center justify-center">
      <div className="w-full max-w-md bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 p-8 space-y-6">
        <h1 className="text-3xl font-bold text-white text-center">Edit Profile</h1>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="text-gray-300 text-sm mb-1 block">Name</label>
            <input
              type="text"
              value={name}
              placeholder="Enter your name"
              onChange={(e) => setName(e.target.value)}
              className="w-full p-3 rounded-lg bg-white/5 text-white border border-white/20 focus:outline-none focus:ring-2 focus:ring-purple-400"
            />
          </div>

          <div>
            <label className="text-gray-300 text-sm mb-1 block">Email</label>
            <input
              type="email"
              value={email}
              placeholder="Enter your email"
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-3 rounded-lg bg-white/5 text-white border border-white/20 focus:outline-none focus:ring-2 focus:ring-purple-400"
            />
          </div>

          <div>
            <label className="text-gray-300 text-sm mb-1 block">Bio</label>
            <input
              type="bio"
              value={bio}
              placeholder="Enter your Bio"
              onChange={(e) => setBio(e.target.value)}
              className="w-full p-3 rounded-lg bg-white/5 text-white border border-white/20 focus:outline-none focus:ring-2 focus:ring-purple-400"
            />
          </div>

          <button
            type="submit"
            disabled={updateUserMutation.isPending}
            className="w-full bg-purple-500 hover:bg-purple-600 text-white font-semibold py-3 rounded-lg transition-colors"
          >
            {updateUserMutation.isPending ? 'Saving...' : 'Save'}
          </button>
        </form>
      </div>
    </div>
  );
  
  const Route = createFileRoute('/profile')({
    component: withAuthenticationRequired(RouteComponent, {
      onRedirecting: () => (
        <div className="min-h-screen bg-linear-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
          <div className="text-white text-xl">Loading profile...</div>
        </div>
      ),
    }),
  });

}
