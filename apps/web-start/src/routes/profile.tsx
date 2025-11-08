import { createFileRoute } from '@tanstack/react-router'
import { useAuth0 } from '@auth0/auth0-react';
import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useCreateProfile, useCurrentUser,useUpdateUser, } from '../integrations/api';
import type { UserOut, UserUpdateIn } from '@repo/api';
import LogoutButton  from '/Users/yugandharashinde/fallcisc474/f25-cisc474-orange/apps/web-start/src/components/LogoutButton.tsx';

export const Route = createFileRoute('/profile')({
  component: RouteComponent,
})

function RouteComponent() {
  const { data: currentUser, isLoading: showLoading, refetch } = useCurrentUser();
  const updateUser = useUpdateUser();
  const createProfile = useCreateProfile();

  const [formData, setFormData] = useState<UserUpdateIn>({
    name: '',
    email: '',
    university: '',
    major: '',
    year: undefined,
    bio: '',
  });

  useEffect(() => {
    if (currentUser) {
      setFormData({
        name: currentUser.name || '',
        email: currentUser.email || '',
        university: currentUser.university || '',
        major: currentUser.major || '',
        year: currentUser.year || undefined,
        bio: currentUser.bio || '',
      });
    }
  }, [currentUser]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (currentUser) {
        await updateUser.mutateAsync(formData);
      } else {
        await createProfile.mutateAsync(formData);
      }
      await refetch(); // ensures currentUser updates
      alert('Profile saved successfully!');
    } catch (err) {
      console.error(err);
      alert('Failed to save profile');
    }
  };


  
if (showLoading) {
  return <div>Loading profile...</div>;
}

  return (
    <div className="profile-page">
      <h1>{currentUser ? 'Edit Your Profile' : 'Create Your Profile'}</h1>
      
      {/* Display current profile info above the form */}
      {currentUser && (
        <div className="profile-display">
          <p><strong>Name:</strong> {currentUser.name || '—'}</p>
          <p><strong>Email:</strong> {currentUser.email || '—'}</p>
          <p><strong>University:</strong> {currentUser.university || '—'}</p>
          <p><strong>Major:</strong> {currentUser.major || '—'}</p>
          <p><strong>Year:</strong> {currentUser.year || '—'}</p>
          <p><strong>Bio:</strong> {currentUser.bio || '—'}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ marginTop: '1rem' }}>
        <input
          name="name"
          value={formData.name ||''}
          onChange={handleChange}
          placeholder="Name"
        />
        <input
          name="email"
          value={formData.email ||''}
          onChange={handleChange}
          placeholder="Email"
        />
        <input
          name="university"
          value={formData.university || ''}
          onChange={handleChange}
          placeholder="University"
        />
        <input
          name="major"
          value={formData.major || ''}
          onChange={handleChange}
          placeholder="Major"
        />
        <input
          name="year"
          type="number"
          value={formData.year || ''}
          onChange={handleChange}
          placeholder="Year"
        />
        <textarea
          name="bio"
          value={formData.bio || ''}
          onChange={handleChange}
          placeholder="Bio"
        />
        <button type="submit" disabled={updateUser.isPending || createProfile.isPending}>
          {currentUser ? 'Update Profile' : 'Create Profile'}
        </button>
      </form>
    </div>
  );
};

