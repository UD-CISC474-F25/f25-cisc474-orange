import { createFileRoute } from '@tanstack/react-router'
import { useAuth0 } from '@auth0/auth0-react';
import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useApiMutation, useCurrentUser } from '../integrations/api';
import type { UserOut, UserUpdateIn } from '@repo/api';

export const Route = createFileRoute('/profile')({
  component: RouteComponent,
})

function RouteComponent() {
  const { data: currentUser } = useCurrentUser();
  const [newName, setNewName] = useState('');
  const [newEmail, setNetEmail] = useState('');
  const [newBio, setNewBio] = useState('');
  const [newUniversity, setNewUniversity] = useState('');
  const [newMajor, setNewMajor] = useState('');
  const [newYear, setNewYear] = useState<number | null>(null);


  const queryClient = useQueryClient();


  const mutation = useApiMutation<UserUpdateIn, UserOut>({
    endpoint: (variables) => ({
      path: '/users/me',
      method: 'POST',
    }),
    invalidateKeys: [['users', 'me']],
  });

  return (
    <div>
      <header>
        <h1>Create Profile</h1>
      </header>
      {mutation.isPending ? (
        <div>Creating Profile...</div>
      ) : (
        <>
          {mutation.isError ? (
            <div>Error creating profile: {mutation.error.message}</div>
          ) : null}
          {mutation.isSuccess ? (
            <div> Profile created successfully! ID: {mutation.data.id}</div>
          ) : null}
          <hr></hr>
          <div>
            <input
              type="text"
              placeholder="Name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
            />
          </div>
          <div>
            <input
              type="text"
              placeholder="Email"
              value={newEmail}
              onChange={(e) => setNetEmail(e.target.value)}
            />
          </div>
          <div>
            <input
              type="text"
              placeholder="Bio"
              value={newBio}
              onChange={(e) => setNewBio(e.target.value)}
            />
          </div>
          <div>
            <input
              type="text"
              placeholder="University"
              value={newUniversity}
              onChange={(e) => setNewUniversity(e.target.value)}
            />
          </div>

          <div>
            <input
              type="text"
              placeholder="Major"
              value={newMajor}
              onChange={(e) => setNewMajor(e.target.value)}
            />
          <div>
            <input
              type="number"
              placeholder="Year"
              value={newYear !== null ? newYear : ''}
              onChange={(e) => setNewYear(e.target.value ? parseInt(e.target.value) : null)}
            />
          </div>

          <div>
            <button
              onClick={() => {
                mutation.mutate({
                  name: newName,
                  email: newEmail,
                  bio: newBio,
                  university: newUniversity,
                  major: newMajor,
                  year: newYear,
                });
              }}
            >
              Create Profile
            </button>
          </div>
          <hr></hr>
          <div>
            <a href="/home">Back to Home</a>
          </div>
          
      
    </div>
        </>
      )}
    </div>
  );
}
          