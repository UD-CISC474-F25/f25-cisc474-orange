import { createFileRoute, useParams,Link } from '@tanstack/react-router'
import{useEffect,useState} from 'react'
import {useAuth} from '../../hooks/useAuth'
import { RealtimeChat } from '../../components/realtime-chat'
import { useApiQuery, useApiMutation, CurrentUser } from '../../integrations/api';
import { MatchOut } from '../../../../../packages/api/src/matches';
import { MessageCreateIn,MessageOut } from '../../../../../packages/api/src/messages';
import { createClient } from '../../lib/supabase/client';

export const Route = createFileRoute('/chat/$matchId')({
  component: RouteComponent,
})

function RouteComponent() {
  //
  const { matchId } = Route.useParams();
  console.log(matchId)
  const { data: messages, isLoading, error } = useMessages(matchId);
  console.log(messages)
  const storeMessage = useStoreMessage();
  const { user : CurrentUser } = useAuth();
  const match = useMatch(matchId);
  const [chatMessages, setChatMessages] = useState<MessageOut[]>([]);

  const supabase = createClient();

  useEffect(() => {
    if (messages) setChatMessages(messages);
  }, [messages]);

  const sendMessage = async (receiverId: string, content: string) => {
    const { data, error } = await supabase
      .from('messages')
      .insert([{ sender_id: CurrentUser?.id, receiver_id: receiverId, content }]);
    if (error) console.error(error);
  };

  useEffect(() => {
    if (!CurrentUser) return;

    const channel = supabase
      .channel(`messages:${matchId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `receiver_id=eq.${CurrentUser.id}`, // listen for messages to current user
        },
        (payload) => {
          setChatMessages((prev) => [...prev, payload.new as MessageOut]);
        }
      )
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, [CurrentUser, supabase, matchId]);

 
  // Store messages in your database
  

  const handleSendMessage = async (content: string) => {
    
    if (!match.data || !CurrentUser) return;
    // setting recieverId correctly 
    const receiverId = match.data?.initiator.id === CurrentUser?.id 
    ? match.data?.receiver.id 
    : match.data?.initiator.id
    // message to store 
    const messageToSave = await storeMessage.mutateAsync({
      content,
      matchId,
      senderId: CurrentUser.id,
      receiverId , 
    });
    // persistence 
  setChatMessages((prev) => [...prev, messageToSave]);
  };

  return  (<div className="min-h-screen bg-linear-to-br from-slate-900 via-purple-900 to-slate-900 p-6 pb-24">
  <div className="max-w-4xl mx-auto space-y-6">

    {/* HEADER */}
    <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 p-6 flex items-center justify-between">
      <div>
        <h1 className="text-3xl font-bold text-white mb-1">
          Chat
        </h1>

        {match.data && (
          <p className="text-gray-300">
            With: {match.data.initiator.id === CurrentUser?.id
              ? match.data.receiver.name
              : match.data.initiator.name}
          </p>
        )}
      </div>
      <Link
            to="/matches"
            className="px-4 py-2 bg-linear-to-r from-cyan-500 to-blue-500 text-white font-semibold rounded-lg shadow-lg hover:scale-105 transition-all"
          >
            ← Back
          </Link>
        </div>

        
        <div className="bg-card text-card-foreground border border-border rounded-xl shadow-xl p-4">
        <RealtimeChat
            roomName={`chat-${matchId}`}
            username={CurrentUser?.name || 'You'}
            messages={chatMessages.map((m) => ({
              id: m.id,
              content: m.content,
              user: {
                name: m.sender?.id === CurrentUser?.id ? 'You' : 'Them',
              },
              createdAt: (m.sentAt ? new Date(m.sentAt) : new Date()).toISOString(),
            }))}
            onSend={handleSendMessage}
          />
        </div>
      </div>
    </div>
  );
}




interface ChatMessage {
  id: string
  content: string
  user: {
    name: string
  }
  createdAt: string
}
//get match info 
 function useMatch(matchId :string){
  return useApiQuery<MatchOut>(
    ['matches',matchId],
    `matches/${matchId}`,
    {
      method : 'GET'
    }
  )
 }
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
  return useApiMutation<MessageCreateIn, MessageOut>({
      path: '/messages',
      method: 'POST',
  });
}