import { createFileRoute } from '@tanstack/react-router'
import LogoutButton from '../components/LogoutButton'
import { useAuth0 } from '@auth0/auth0-react';

export const Route = createFileRoute('/home')({
    component: RouteComponent,
})

function RouteComponent() {
    const { user, isAuthenticated, isLoading } = useAuth0();

    if (isLoading) return <div>
        Loading...
    </div>;

    return (
        isAuthenticated && (
            <div>
                User Information: {JSON.stringify(user, null, 2)}.
                <LogoutButton />
            </div>
        )
    )
}
