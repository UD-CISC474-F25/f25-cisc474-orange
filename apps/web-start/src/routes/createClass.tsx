import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useAddUserClass,useCurrentUser } from '../integrations/api'




export const Route = createFileRoute('/createClass')({
    component: RouteComponent,
})

function RouteComponent() {
    const { data: currentUser } = useCurrentUser();
    const [classId, setClassId] = useState('');
    const [newname, setNewName] = useState('');
    const addUserClass = useAddUserClass();
    const queryClient = useQueryClient();

    

    return (
        <div className="p-6 flex flex-col gap-3 max-w-sm mx-auto">
            <input
        type="text"
        placeholder="Enter Class ID"
        value={classId}
        onChange={(e) => setClassId(e.target.value)}
        className="border rounded p-2"
      />
            <input
                type="text"
                placeholder="Class Title (e.g. Intro to Networking)"
                value={classId}
                onChange={(e) => setClassId(e.target.value)}
                className="border rounded p-2"
            />
            <button
        onClick={() =>
          addUserClass.mutate({
            userId: currentUser?.id ?? '',
            classId,
          })
        }
        disabled={addUserClass.isPending}
        className="bg-blue-500 text-white rounded p-2"
      >
        {addUserClass.isPending ? 'Joining...' : 'Join Class'}
      </button>

      {addUserClass.isError && (
        <p className="text-red-500 mt-2">
          Error: {addUserClass.error.message}
        </p>
      )}

      {addUserClass.isSuccess && (
        <p className="text-green-500 mt-2">
          Successfully joined class {addUserClass.data.class?.title}!
        </p>
      )}
        </div>
    )
}
