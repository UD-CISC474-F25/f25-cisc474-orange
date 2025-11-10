import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useAddUserClass,useCurrentUser } from '../integrations/api'


export const Route = createFileRoute('/createClass')({
    component: RouteComponent,
})


function RouteComponent() {
  const { data: currentUser } = useCurrentUser()
  const queryClient = useQueryClient()
  const addUserClass = useAddUserClass()

  const [classId, setClassId] = useState('')
  const [classTitle, setClassTitle] = useState('')

  const handleJoinClass = async () => {
    if (!currentUser) {
      alert('You must be logged in to join a class.')
      return
    }

    if (!classId.trim()) {
      alert('Please enter a valid Class ID.')
      return
    }

    try {
      await addUserClass.mutateAsync({
        userId: currentUser.id,
        classId,
        
      })

      /*
      await queryClient.invalidateQueries(['currentUser'])
      await queryClient.invalidateQueries(['classes'])*/

      alert(`Successfully joined class "${classTitle || classId}"!`)
      setClassId('')
      setClassTitle('')
    } catch (err: any) {
      console.error(err)
      alert('Failed to join class.')
    }
  }

  return (
    <div className="p-6 flex flex-col gap-3 max-w-sm mx-auto">
      <h1 className="text-xl font-bold text-center mb-2">Join or Create a Class</h1>

      <input
        type="text"
        placeholder="Enter Class ID"
        value={classId}
        onChange={(e) => setClassId(e.target.value)}
        className="border rounded p-2"
      />

      <input
        type="text"
        placeholder="Class Title (optional)"
        value={classTitle}
        onChange={(e) => setClassTitle(e.target.value)}
        className="border rounded p-2"
      />

      <button
        onClick={handleJoinClass}
        disabled={addUserClass.isPending}
        className="bg-blue-500 text-white rounded p-2 hover:bg-blue-600 transition"
      >
        {addUserClass.isPending ? 'Joining...' : 'Join Class'}
      </button>

      {addUserClass.isError && (
        <p className="text-red-500 mt-2">
          Error: {(addUserClass.error as any)?.message || 'Something went wrong.'}
        </p>
      )}

      {addUserClass.isSuccess && (
        <p className="text-green-500 mt-2">
          Successfully joined class {addUserClass.data.class?.title || classTitle}!
        </p>
      )}
    </div>
  )
}