import { createFileRoute } from '@tanstack/react-router';
import { useAuth0 } from '@auth0/auth0-react';
import { useState } from 'react';
import { useApiQuery, useApiMutation } from '../integrations/api';
import type {
  AvailabilityOut,
  AvailabilityCreateIn,
  AvailabilityUpdateIn,
} from '../../../../packages/api/src/availabilities';

export const Route = createFileRoute('/profile')({
  component: RouteComponent,
});

const DAYS_OF_WEEK = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

function RouteComponent() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth0();
  const [isAddingAvailability, setIsAddingAvailability] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Fetch user's availabilities
  const { data: availabilities, isLoading: loadingAvailabilities } =
    useApiQuery<AvailabilityOut[]>(['availabilities'], '/availabilities/me');

  // Create availability mutation
  const createAvailability = useApiMutation<
    Omit<AvailabilityCreateIn, 'userId'>,
    AvailabilityOut
  >({
    endpoint: () => ({
      path: '/availabilities',
      method: 'POST',
    }),
    invalidateKeys: [['availabilities']],
  });

  // Update availability mutation
  const updateAvailability = useApiMutation<
    AvailabilityUpdateIn & { id: string },
    AvailabilityOut
  >({
    endpoint: (variables) => ({
      path: `/availabilities/${variables.id}`,
      method: 'PATCH',
    }),
    invalidateKeys: [['availabilities']],
  });

  // Delete availability mutation
  const deleteAvailability = useApiMutation<{ id: string }, void>({
    endpoint: (variables) => ({
      path: `/availabilities/${variables.id}`,
      method: 'DELETE',
    }),
    invalidateKeys: [['availabilities']],
  });

  if (authLoading || loadingAvailabilities) {
    return (
      <div className="min-h-screen bg-linear-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  return (
    isAuthenticated && (
      <div className="min-h-screen bg-linear-to-br from-slate-900 via-purple-900 to-slate-900 p-6 pb-24">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Header */}
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 p-6">
            <div className="flex items-center gap-4">
              {user?.picture && (
                <img
                  src={user.picture}
                  alt="Profile"
                  className="w-20 h-20 rounded-full border-4 border-cyan-400/50"
                />
              )}
              <div>
                <h1 className="text-3xl font-bold text-white mb-1">
                  {user?.name || 'User'}
                </h1>
                <p className="text-gray-300">{user?.email}</p>
              </div>
            </div>
          </div>

          {/* Availability Section */}
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">
                Your Availability
              </h2>
              {!isAddingAvailability && (
                <button
                  onClick={() => setIsAddingAvailability(true)}
                  className="px-4 py-2 bg-linear-to-r from-cyan-500 to-blue-500 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
                >
                  + Add Availability
                </button>
              )}
            </div>

            {/* Add Availability Form */}
            {isAddingAvailability && (
              <AvailabilityForm
                onSubmit={async (data) => {
                  await createAvailability.mutateAsync(data);
                  setIsAddingAvailability(false);
                }}
                onCancel={() => setIsAddingAvailability(false)}
                isLoading={createAvailability.isPending}
              />
            )}

            {/* Availability List */}
            {availabilities && availabilities.length > 0 ? (
              <div className="space-y-3 mt-6">
                {availabilities.map((availability) => (
                  <div
                    key={availability.id}
                    className="bg-white/5 rounded-lg p-4 flex items-center justify-between"
                  >
                    {editingId === availability.id ? (
                      <AvailabilityForm
                        initialData={availability}
                        onSubmit={async (data) => {
                          await updateAvailability.mutateAsync({
                            id: availability.id,
                            ...data,
                          });
                          setEditingId(null);
                        }}
                        onCancel={() => setEditingId(null)}
                        isLoading={updateAvailability.isPending}
                      />
                    ) : (
                      <>
                        <div className="text-white">
                          <span className="font-semibold">
                            {availability.dayOfWeek}
                          </span>
                          <span className="text-gray-400 ml-4">
                            {availability.startTime} - {availability.endTime}
                          </span>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => setEditingId(availability.id)}
                            className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() =>
                              deleteAvailability.mutate({ id: availability.id })
                            }
                            className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
                            disabled={deleteAvailability.isPending}
                          >
                            Delete
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              !isAddingAvailability && (
                <div className="text-center py-12 text-gray-400">
                  <p className="mb-4">No availability set yet</p>
                  <p className="text-sm">
                    Add your availability to help others find time to study with
                    you
                  </p>
                </div>
              )
            )}
          </div>
        </div>
      </div>
    )
  );
}

// Availability Form Component
function AvailabilityForm({
  initialData,
  onSubmit,
  onCancel,
  isLoading,
}: {
  initialData?: AvailabilityOut;
  onSubmit: (data: Omit<AvailabilityCreateIn, 'userId'>) => Promise<void>;
  onCancel: () => void;
  isLoading: boolean;
}) {
  const [dayOfWeek, setDayOfWeek] = useState(
    initialData?.dayOfWeek || 'Monday',
  );
  const [startTime, setStartTime] = useState(initialData?.startTime || '09:00');
  const [endTime, setEndTime] = useState(initialData?.endTime || '17:00');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit({ dayOfWeek, startTime, endTime });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white/5 rounded-lg p-4 space-y-4"
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Day of Week
          </label>
          <select
            value={dayOfWeek}
            onChange={(e) => setDayOfWeek(e.target.value)}
            className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
            required
          >
            {DAYS_OF_WEEK.map((day) => (
              <option key={day} value={day} className="bg-slate-800">
                {day}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Start Time
          </label>
          <input
            type="time"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            End Time
          </label>
          <input
            type="time"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
            required
          />
        </div>
      </div>

      <div className="flex gap-2 justify-end">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors"
          disabled={isLoading}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-4 py-2 bg-linear-to-r from-cyan-500 to-blue-500 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={isLoading}
        >
          {isLoading ? 'Saving...' : initialData ? 'Update' : 'Add'}
        </button>
      </div>
    </form>
  );
}
