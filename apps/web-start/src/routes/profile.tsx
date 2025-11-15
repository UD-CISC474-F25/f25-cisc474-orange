import { createFileRoute } from '@tanstack/react-router';
import { useAuth0 } from '@auth0/auth0-react';
import { useState } from 'react';
import { useApiQuery, useUpdateUser, useCurrentUser, useDeleteUserClass, useClasses, useCreateAvailability, useUpdateAvailability, useDeleteAvailability, useUserClasses, useCreateClass, useAddClassToUser } from '../integrations/api';
import type {
  AvailabilityOut,
  AvailabilityCreateIn,
  AvailabilityUpdateIn,
  UserClassOut, ClassOut, ClassCreateIn,
  ClassUpdateIn,
  UserOut
} from '@repo/api';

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
  //const { user, isAuthenticated, isLoading: authLoading } = useAuth0();
  const { data: currentUser } = useCurrentUser()
  const [isAddingAvailability, setIsAddingAvailability] = useState(false);
  const [editingIdAvalability, setEditingIdAvailability] = useState<string | null>(null);
  const [isAddingCourse, setIsAddingCourse] = useState(false);
  const [editingIdCourse, setEditingIdCourse] = useState<string | null>(null);
  const createClass = useCreateClass();
  const addClassToUser = useAddClassToUser();
  const createAvailability = useCreateAvailability();
  const updateAvailability = useUpdateAvailability();
  const deleteAvailability = useDeleteAvailability();
  const { data: allClasses = [] } = useClasses(); // get all classes available to stop 
  const deleteUserClass = useDeleteUserClass();


  // classes flow, user clicks the dropdown button, finds all classes alr in class table, 
  // if the class user wants isnt available, create a new class, add the relation to userclasses
  // display classes in userclasses, and should also pop up in the dropdown 

  const { data: userClasses, isLoading: loadingClasses } = useApiQuery<
    Array<UserClassOut & { class: ClassOut }>>(['userClasses'], '/user-classes/me');
  const { data: availabilities, isLoading: loadingAvailabilities } =
    useApiQuery<Array<AvailabilityOut>>(['availabilities'], '/availabilities/me');



  // endpoints : fetch all classes (table : classes), mutation api.ts -> 
  // endpoints : create a class (table: classes ), mutation api.ts -> 
  // endpoints : list all user classes (table :userClasses ) api.ts -> 
  // endpoints : add class to user (table : userClasses ) api.ts -> 


  if (loadingAvailabilities || loadingClasses) {
    return (
      <div className="min-h-screen bg-linear-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }


  return (

    <div className="min-h-screen bg-linear-to-br from-slate-900 via-purple-900 to-slate-900 p-6 pb-24">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 p-6">
          <div className="flex items-center gap-4">
            {currentUser?.image && (
              <img
                src={currentUser.image}
                alt="Profile"
                className="w-20 h-20 rounded-full border-4 border-cyan-400/50"
              />
            )}
            <div>
              <h1 className="text-3xl font-bold text-white mb-1">
                {currentUser?.name || 'User'}
              </h1>
              <p className="text-gray-300">{currentUser?.email}</p>
            </div>
          </div>

          {/* Profile Information */}
          <ProfileSettings currentUser={
            currentUser
              ? {
                ...currentUser,
                name: currentUser.name ?? null,
                bio: currentUser.bio ?? null,
                email: currentUser.email ?? null,
                emailVerified: currentUser.emailVerified ? new Date(currentUser.emailVerified) : null,
              }
              : undefined
          } />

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
                    // user selected an existing class
                    classId = data.existingId;
                  } else {
                    // user is creating a new class
                    const created = await createClass.mutateAsync({
                      code: data.code,
                      title: data.title!,
                    });
                    classId = created.id;
                  }

                  await addClassToUser.mutateAsync({ classId });
                  setIsAddingCourse(false);
                }}
                onCancel={() => setIsAddingCourse(false)}
                isLoading={createClass.isPending || addClassToUser.isPending}
              />)}

            {userClasses && userClasses.length > 0 ? (
              <div className="space-y-3 mt-6">
                {userClasses.map((uclass) => (
                  <div
                    key={uclass.id}
                    className="bg-white/5 rounded-lg p-4 flex items-center justify-between"
                  >
                    <div className="text-white">
                      <span className="font-semibold">
                        {uclass.class.code}
                      </span>{' '}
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
                  {editingIdAvalability === availability.id ? (
                    <AvailabilityForm
                      initialData={availability}
                      onSubmit={async (data) => {
                        await updateAvailability.mutateAsync({
                          id: availability.id,
                          ...data,
                        });
                        setEditingIdAvailability(null);
                      }}
                      onCancel={() => setEditingIdAvailability(null)}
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
                          onClick={() => setEditingIdAvailability(availability.id)}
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
    ;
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
function CourseForm({
  onSubmit,
  onCancel,
  isLoading,
  existingClasses,
}: {
  onSubmit: (data: { code: string; title?: string; existingId?: string }) => Promise<void>;
  onCancel: () => void;
  isLoading: boolean;
  existingClasses: ClassOut[];
}) {

  const [mode, setMode] = useState<"existing" | "new">("existing");
  const [selectedId, setSelectedId] = useState("");
  const [code, setCode] = useState("");
  const [title, setTitle] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (mode === "existing") {
      await onSubmit({ existingId: selectedId, code: "" });
    } else {
      await onSubmit({ code, title });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white/5 p-4 space-y-4 rounded-lg">
      <div className="flex gap-4">
        <button
          type="button"
          onClick={() => setMode("existing")}
          className={`px-4 py-2 rounded-lg ${mode === "existing" ? "bg-green-600 text-white" : "bg-gray-700 text-gray-300"
            }`}
        >
          Choose Existing
        </button>

        <button
          type="button"
          onClick={() => setMode("new")}
          className={`px-4 py-2 rounded-lg ${mode === "new" ? "bg-green-600 text-white" : "bg-gray-700 text-gray-300"
            }`}
        >
          Create New
        </button>
      </div>

      {mode === "existing" ? (
        <>
          <label className="block text-sm text-gray-300">Select a class</label>
          <select
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            className="w-full p-2 bg-white/10 text-white rounded-lg border border-white/20"
            required
          >
            <option value="">-- Select a Class --</option>
            {existingClasses.map((cls) => (
              <option key={cls.id} value={cls.id}>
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
              className="w-full bg-white/10 border border-white/20 text-white p-2 rounded-lg"
              required
            />
          </div>

          <div>
            <label className="text-sm text-gray-300">Course Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-white/10 border border-white/20 text-white p-2 rounded-lg"
              required
            />
          </div>
        </div>
      )}

      <div className="flex justify-end gap-2 mt-4">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 bg-gray-600 text-white rounded-lg"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-4 py-2 bg-green-600 text-white rounded-lg"
          disabled={isLoading}
        >
          {isLoading ? "Saving..." : "Add"}
        </button>
      </div>
    </form>
  );
}
function ProfileSettings({ currentUser }: { currentUser: UserOut | undefined }) {
  const updateUser = useUpdateUser();

  const [name, setName] = useState(currentUser?.name ?? "");
  const [bio, setBio] = useState(currentUser?.bio ?? "");
  const [image, setImage] = useState(currentUser?.image ?? "");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateUser.mutateAsync({ name, bio, image });
  };

  return (
    <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 p-6">
      <h2 className="text-2xl font-bold text-white mb-4">Profile Settings</h2>

      <form onSubmit={handleSubmit} className="space-y-4">

        {/* Image URL */}
        <div>
          <label className="block text-sm text-gray-300 mb-1">Profile Image URL</label>
          <input
            type="url"
            value={image}
            onChange={(e) => setImage(e.target.value)}
            placeholder="https://example.com/profile.jpg"
            className="w-full px-3 py-2 bg-white/10 border border-white/20 text-white rounded-lg"
          />
        </div>

        {/* Name */}
        <div>
          <label className="block text-sm text-gray-300 mb-1">Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className="w-full px-3 py-2 bg-white/10 border border-white/20 text-white rounded-lg"
          />
        </div>

        {/* Bio */}
        <div>
          <label className="block text-sm text-gray-300 mb-1">Bio</label>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Write something about yourself..."
            className="w-full px-3 py-2 bg-white/10 border border-white/20 text-white rounded-lg h-24"
          />
        </div>

        <button
          type="submit"
          disabled={updateUser.isPending}
          className="px-4 py-2 bg-linear-to-r from-purple-500 to-pink-500 text-white font-semibold rounded-lg shadow-lg hover:scale-105 transition-all"
        >
          {updateUser.isPending ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}
