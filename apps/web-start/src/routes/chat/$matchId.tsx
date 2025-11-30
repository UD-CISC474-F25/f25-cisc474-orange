import { createFileRoute, useParams } from '@tanstack/react-router'
import {useAuth} from '../../hooks/useAuth'
import { RealtimeChat } from '../../components/realtime-chat'
import { useApiQuery, useApiMutation, CurrentUser } from '../../integrations/api';
import { MessageCreateIn,MessageOut } from '../../../../../packages/api/src/messages';


export const Route = createFileRoute('/chat/$matchId')({
  component: RouteComponent,
})

interface ChatMessage {
  id: string
  content: string
  user: {
    name: string
  }
  createdAt: string
}
//get match info 

//get all prev messages 
 function useMessages(matchId: string) {
  return useApiQuery<Array<MessageOut>>(
    ['messages', matchId],             
    `/messages/id/${matchId}`,     
    {
      method: 'GET',
    }
  );
}

function useStoreMessage(){
  useApiMutation<MessageCreateIn, MessageOut>({
      path: '/messages',
      method: 'POST',
  });
}

function RouteComponent() {
  //
  const { matchId } = Route.useParams();
  console.log(matchId)
  const { data: messages, isLoading, error } = useMessages(matchId);
  console.log(messages)
  const storeMessage = useStoreMessage();
  const { data : user } = useAuth();

  if (isLoading) return <div>Loading messages...</div>
  if (error) return <div>Error loading messages: {error.message}</div>
  
  //converts messgae out to something realtime will accept 
  const chatmessage : ChatMessage[] = messages?.map((m) => ({
    id: m.id,
    content: m.content,
    createdAt: m.sentAt.toString(),
    user: {
      id: m.sender?.id || 'unknown', // pick sender as the "user"
      name: m.sender?.name || 'Unknown',
    },
  })) || [];

  // Store messages in your database
  /*const handleSendMessage = async (content: string) => {
    if (!matchId) return;
    await storeMessage.mutateAsync
    ({
      content,
      matchId,
      senderId: user?.id ,      // Replace with current user's id
      receiverId: matchId? // Replace with receiver's id
    });
  } */
  return <RealtimeChat roomName='mychat' username='johndoe' messages={chatmessage} />
}


 
