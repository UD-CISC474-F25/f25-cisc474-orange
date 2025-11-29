import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { useApiQuery, useApiMutation, CurrentUser } from '../integrations/api';
import type {
    AvailabilityOut,
    AvailabilityCreateIn,
    AvailabilityUpdateIn,
} from '../../../../packages/api/src/availabilities';
import { useAuth } from '../hooks/useAuth';
import type { UserUpdateIn } from '../../../../packages/api/src/users';
import type { ClassOut, ClassCreateIn } from '../../../../packages/api/src/classes';
import type { UserClassOut, UserClassCreateIn } from '../../../../packages/api/src/user-classes';
import LogoutButton from '../components/LogoutButton';

export const Route = createFileRoute('/profile')({
    component: RouteComponent,
});

function useUpdateUser() {
    return useApiMutation<UserUpdateIn, CurrentUser>({
        endpoint: () => ({ path: '/users/me', method: 'PATCH' }),
        invalidateKeys: [['users', 'me']],
    });
}

const useClasses = () => useApiQuery<Array<ClassOut>>(['classes'], '/classes');

const useCreateClass = () =>
    useApiMutation<ClassCreateIn, ClassOut>({
        path: '/classes',
        method: 'POST',
        invalidateKeys: [['users', 'me']],
    });

const useAddClassToUser = () =>
    useApiMutation<UserClassCreateIn, UserClassOut>({
        path: '/user-classes',
        method: 'POST',
        invalidateKeys: [['users', 'me']],
    });

const useDeleteUserClass = () =>
    useApiMutation<{ id: string }, void>({
        endpoint: (variables) => ({
            path: `/user-classes/${variables.id}`,
            method: 'DELETE',
        }),
        invalidateKeys: [['users', 'me'], ['userClasses']],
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
    const { user: dbUser, isLoading: isDbLoading } = useAuth();
    const [isAddingCourse, setIsAddingCourse] = useState(false);
    const [isAddingAvailability, setIsAddingAvailability] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);

    const createClass = useCreateClass();
    const addClassToUser = useAddClassToUser();
    const { data: allClasses = [] } = useClasses();
    const deleteUserClass = useDeleteUserClass();

    const createAvailability = useApiMutation<
        Omit<AvailabilityCreateIn, 'userId'>,
        AvailabilityOut
    >({
        endpoint: () => ({
            path: '/availabilities',
            method: 'POST',
        }),
        invalidateKeys: [['users', 'me']],
    });

    const updateAvailability = useApiMutation<
        AvailabilityUpdateIn & { id: string },
        AvailabilityOut
    >({
        endpoint: (variables) => ({
            path: `/availabilities/${variables.id}`,
            method: 'PATCH',
        }),
        invalidateKeys: [['users', 'me']],
    });

    const deleteAvailability = useApiMutation<{ id: string }, void>({
        endpoint: (variables) => ({
            path: `/availabilities/${variables.id}`,
            method: 'DELETE',
        }),
        invalidateKeys: [['users', 'me']],
    });

    // Check what's missing
    const missingItems = [];
    if (!dbUser?.bio) missingItems.push('bio');
    if (!dbUser?.classes || dbUser.classes.length === 0) missingItems.push('courses');
    if (!dbUser?.availabilities || dbUser.availabilities.length === 0) missingItems.push('availability');
    
    const showNotification = missingItems.length > 0;

    return (
        <div className="min-h-screen bg-linear-to-br from-slate-900 via-purple-900 to-slate-900 p-6 pb-24">
            <div className="max-w-4xl mx-auto space-y-6">
                {/* Header */}
                <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 p-6">
                    <div className="flex items-center justify-between flex-wrap gap-4">
                        <div>
                            <h1 className="text-3xl font-bold text-white mb-2">
                                Your Profile
                            </h1>
                            <p className="text-gray-300">
                                Manage your profile, courses, and availability
                            </p>
                        </div>
                        <LogoutButton />
                    </div>
                </div>

                {/* Setup Notification */}
                {showNotification && (
                    <div className="bg-gradient-to-r from-yellow-600/20 to-orange-600/20 backdrop-blur-lg rounded-2xl shadow-2xl border border-yellow-400/30 p-6">
                        <div className="flex items-start gap-4">
                            <div className="text-3xl">⚠️</div>
                            <div className="flex-1">
                                <h2 className="text-xl font-bold text-yellow-300 mb-2">
                                    Finish Setting Up Your Profile
                                </h2>
                                <p className="text-yellow-200 mb-3">
                                    Complete your profile to start connecting with study partners. You're missing:
                                </p>
                                <ul className="list-disc list-inside text-yellow-100 space-y-1">
                                    {missingItems.map((item) => (
                                        <li key={item} className="capitalize">{item}</li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>
                )}

                {/* Profile Settings */}
                <ProfileSettings dbUser={dbUser} />

                {/* Courses Section */}
                <div className="bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20 p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-2xl font-bold text-white">Your Courses</h2>

                        {!isAddingCourse && (
                            <button
                                onClick={() => setIsAddingCourse(true)}
                                className="px-4 py-2 bg-linear-to-r from-emerald-500 to-green-500 text-white font-semibold rounded-lg shadow-lg hover:scale-105 transition-all duration-200"
                            >
                                + Add Course
                            </button>
                        )}
                    </div>

                    {isAddingCourse && (
                        <CourseForm
                            existingClasses={allClasses}
                            onSubmit={async (data) => {
                                let classId: string;

                                if (data.existingId) {
                                    classId = data.existingId;
                                } else {
                                    const created = await createClass.mutateAsync({
                                        code: data.code,
                                        title: data.title!,
                                    });
                                    classId = created.id;
                                }

                                await addClassToUser.mutateAsync({ userId: dbUser?.id || '', classId });
                                setIsAddingCourse(false);
                            }}
                            onCancel={() => setIsAddingCourse(false)}
                            isLoading={createClass.isPending || addClassToUser.isPending}
                        />
                    )}

                    {Array.isArray(dbUser?.classes) && dbUser.classes.length > 0 ? (
                        <div className="space-y-3 mt-6">
                            {dbUser.classes.map((uclass: any) => (
                                <div
                                    key={uclass.id}
                                    className="bg-white/5 rounded-lg p-4 flex items-center justify-between"
                                >
                                    <div className="text-white">
                                        <span className="font-semibold">{uclass.class.code}</span>{' '}
                                        <span className="text-gray-400">{uclass.class.title}</span>
                                    </div>

                                    <button
                                        onClick={() => deleteUserClass.mutate({ id: uclass.id })}
                                        disabled={deleteUserClass.isPending}
                                        className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
                                    >
                                        Delete
                                    </button>
                                </div>
                            ))}
                        </div>
                    ) : (
                        !isAddingCourse && (
                            <div className="text-center py-12 text-gray-400">
                                <p className="mb-4">You haven't added any courses yet.</p>
                                <p className="text-sm">
                                    Add courses to connect with others taking the same classes.
                                </p>
                            </div>
                        )
                    )}
                </div>

                {/* Availability Section */}
                <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-2xl font-bold text-white">Your Availability</h2>

                        {!isAddingAvailability && (
                            <button
                                onClick={() => setIsAddingAvailability(true)}
                                className="px-4 py-2 bg-linear-to-r from-cyan-500 to-blue-500 text-white font-semibold rounded-lg shadow-lg hover:scale-105 transition-all duration-200"
                            >
                                + Add Availability
                            </button>
                        )}
                    </div>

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

                    {dbUser?.availabilities && dbUser.availabilities.length > 0 ? (
                        <div className="space-y-3 mt-6">
                            {dbUser.availabilities.map((availability) => (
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
                                                    {availability.startTime} – {availability.endTime}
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
                                                    disabled={deleteAvailability.isPending}
                                                    className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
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
                                <p className="text-sm">Add your availability to help others find study times with you</p>
                            </div>
                        )
                    )}
                </div>
            </div>
        </div>
    );
}

function ProfileSettings({ dbUser }: { dbUser: any }) {
    const updateUser = useUpdateUser();

    const [name, setName] = useState(dbUser?.name ?? '');
    const [bio, setBio] = useState(dbUser?.bio ?? '');
    const [image, setImage] = useState(dbUser?.image ?? '');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await updateUser.mutateAsync({ name, bio, image });
    };

    return (
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 p-6">
            <h2 className="text-2xl font-bold text-white mb-4">Profile Settings</h2>

            <form onSubmit={handleSubmit} className="space-y-4">
                {/* Image Preview */}
                {image && (
                    <div className="flex justify-center">
                        <img
                            src={image}
                            alt="Profile preview"
                            className="w-24 h-24 rounded-full border-4 border-cyan-400/50"
                        />
                    </div>
                )}

                {/* Image URL */}
                <div>
                    <label className="block text-sm text-gray-300 mb-1">
                        Profile Image URL
                    </label>
                    <input
                        type="url"
                        value={image}
                        onChange={(e) => setImage(e.target.value)}
                        placeholder="https://example.com/profile.jpg"
                        className="w-full px-3 py-2 bg-white/10 border border-white/20 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    />
                </div>

                {/* Name */}
                <div>
                    <label className="block text-sm text-gray-300 mb-1">
                        Name
                    </label>
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name"
                        className="w-full px-3 py-2 bg-white/10 border border-white/20 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    />
                </div>

                {/* Bio */}
                <div>
                    <label className="block text-sm text-gray-300 mb-1">
                        Bio
                    </label>
                    <textarea
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        placeholder="Write something about yourself..."
                        className="w-full px-3 py-2 bg-white/10 border border-white/20 text-white rounded-lg h-24 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    />
                </div>

                <button
                    type="submit"
                    disabled={updateUser.isPending}
                    className="w-full px-4 py-2 bg-linear-to-r from-purple-500 to-pink-500 text-white font-semibold rounded-lg shadow-lg hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {updateUser.isPending ? 'Saving...' : 'Save Changes'}
                </button>
            </form>
        </div>
    );
}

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
    const [dayOfWeek, setDayOfWeek] = useState(initialData?.dayOfWeek || 'Monday');
    const [startTime, setStartTime] = useState(initialData?.startTime || '09:00');
    const [endTime, setEndTime] = useState(initialData?.endTime || '17:00');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await onSubmit({ dayOfWeek, startTime, endTime });
    };

    return (
        <form onSubmit={handleSubmit} className="bg-white/5 rounded-lg p-4 space-y-4">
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

function CourseForm({
    onSubmit,
    onCancel,
    isLoading,
    existingClasses,
}: {
    onSubmit: (data: { code: string; title?: string; existingId?: string }) => Promise<void>;
    onCancel: () => void;
    isLoading: boolean;
    existingClasses: Array<ClassOut>;
}) {
    const [mode, setMode] = useState<'existing' | 'new'>('existing');
    const [selectedId, setSelectedId] = useState('');
    const [code, setCode] = useState('');
    const [title, setTitle] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (mode === 'existing') {
            await onSubmit({ existingId: selectedId, code: '' });
        } else {
            await onSubmit({ code, title });
        }
    };

    return (
        <form onSubmit={handleSubmit} className="bg-white/5 p-4 space-y-4 rounded-lg">
            <div className="flex gap-4">
                <button
                    type="button"
                    onClick={() => setMode('existing')}
                    className={`px-4 py-2 rounded-lg transition-colors ${
                        mode === 'existing'
                            ? 'bg-green-600 text-white'
                            : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                >
                    Choose Existing
                </button>

                <button
                    type="button"
                    onClick={() => setMode('new')}
                    className={`px-4 py-2 rounded-lg transition-colors ${
                        mode === 'new'
                            ? 'bg-green-600 text-white'
                            : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                >
                    Create New
                </button>
            </div>

            {mode === 'existing' ? (
                <>
                    <label className="block text-sm text-gray-300">Select a class</label>
                    <select
                        value={selectedId}
                        onChange={(e) => setSelectedId(e.target.value)}
                        className="w-full p-2 bg-white/10 text-white rounded-lg border border-white/20 focus:outline-none focus:ring-2 focus:ring-green-500"
                        required
                    >
                        <option value="">-- Select a Class --</option>
                        {existingClasses.map((cls) => (
                            <option key={cls.id} value={cls.id} className="bg-slate-800">
                                {cls.code} — {cls.title}
                            </option>
                        ))}
                    </select>
                </>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="text-sm text-gray-300">Course Code</label>
                        <input
                            type="text"
                            value={code}
                            onChange={(e) => setCode(e.target.value)}
                            className="w-full bg-white/10 border border-white/20 text-white p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                            placeholder="e.g., CS101"
                            required
                        />
                    </div>

                    <div>
                        <label className="text-sm text-gray-300">Course Title</label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="w-full bg-white/10 border border-white/20 text-white p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                            placeholder="e.g., Introduction to CS"
                            required
                        />
                    </div>
                </div>
            )}

            <div className="flex justify-end gap-2 mt-4">
                <button
                    type="button"
                    onClick={onCancel}
                    className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors"
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={isLoading}
                >
                    {isLoading ? 'Saving...' : 'Add'}
                </button>
            </div>
        </form>
    );
}