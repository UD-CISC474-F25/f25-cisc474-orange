import { createFileRoute, Link } from '@tanstack/react-router';
import { useEffect, useState, useRef } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { RealtimeChat } from '../../components/realtime-chat';
import { useApiQuery, useApiMutation } from '../../integrations/api';
import type { MessageCreateIn, MessageOut } from '../../../../../packages/api/src/messages';
import type { RealtimeChannel } from '@supabase/supabase-js';
import { MatchOut } from '../../../../../packages/api/src/matches';
import { createClient } from '../../lib/supabase/client';

export const Route = createFileRoute('/chat/$matchId')({
  component: RouteComponent,
});

function RouteComponent() {

  
  const { matchId } = Route.useParams();
  const { user: CurrentUser } = useAuth();
  const match = useMatch(matchId);
  const storeMessage = useStoreMessage();
  
  const supabase = createClient();
/*useEffect(() => {
  const test = async () => {
    const { data, error } = await supabase.from('Message').select('*').limit(1);
    console.log(data, error);
  };
  test();
}, []);*/

  const [chatMessages, setChatMessages] = useState<MessageOut[]>([]);
  const channelRef = useRef<RealtimeChannel | null>(null);
  //console.log(import.meta.env.VITE_SUPABASE_PUBLISHABLE_OR_ANON_KEY)
  //console.log(import.meta.env.VITE_SUPABASE_URL)
  // Load old messages
  useEffect(() => {
    const loadMessages = async () => {
      const { data } = await supabase
        .from('Message')
        .select(`
          id,
          content,
          sentAt,
          match(id, initiatorId, receiverId, classId, createdAt),
          sender(id, name),
          receiver(id, name)
        `)
        .eq('matchId', matchId)
        .order('sentAt', { ascending: true });

        if (data) {
          const messages: MessageOut[] = data.map((m: any) => ({
            id: m.id,
            content: m.content,
            sentAt: new Date(m.sentAt),
            match: m.match
              ? { ...m.match, createdAt: new Date(m.match.createdAt) }
              : undefined,
            sender: m.sender ? { ...m.sender } : undefined,
            receiver: m.receiver ? { ...m.receiver } : undefined,
          }));
      
          setChatMessages(messages);
        }
    };

    loadMessages();
  }, [matchId]);

  // Subscribe to Realtime channel
  useEffect(() => {
    if (!CurrentUser) return;

    const channel = supabase.channel(`chat-${matchId}`, {
      config: { broadcast: { ack: true } },
    });

    channelRef.current = channel;

    channel.on('broadcast', { event: 'new_message' }, (payload) => {
      const msg = payload.payload as MessageOut;

      setChatMessages((prev) =>
        prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]
      );
    });

    channel.subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        console.log('Realtime channel ready:', `chat-${matchId}`);
      }
    });

    return () => {
      channel.unsubscribe();
    };
  }, [CurrentUser, matchId]);

  // Send + broadcast
  const handleSendMessage = async (content: string) => {
    if (!CurrentUser || !match.data) return;

    const receiverId =
      match.data.initiator.id === CurrentUser.id
        ? match.data.receiver.id
        : match.data.initiator.id;

    try {
      // Save in backend (NestJS)
      const saved: MessageOut = await storeMessage.mutateAsync({
        content,
        matchId,
        senderId: CurrentUser.id,
        receiverId,
      });

      // Optimistic update
      setChatMessages((prev) => [...prev, saved]);

      // Broadcast to others
      await channelRef.current?.send({
        type: 'broadcast',
        event: 'new_message',
        payload: saved,
      });
    } catch (err) {
      console.error('Send message failed:', err);
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-900 via-purple-900 to-slate-900 p-6 pb-24">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 p-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-1">Chat</h1>
            {match.data && (
              <p className="text-gray-300">
                With:{' '}
                {match.data.initiator.id === CurrentUser?.id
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
              createdAt: new Date(m.sentAt).toISOString(),
              user: {
                name: m.sender?.id === CurrentUser?.id ? 'You' : m.sender?.name ?? 'Them',
              },
            }))}
            onMessage={(msgs) => {
              const text = msgs[0]?.content;
              if (text) handleSendMessage(text);
            }}
          />
        </div>
      </div>
    </div>
  );
}
function useMatch(matchId: string) {
  return useApiQuery<MatchOut>(['matches', matchId], `matches/${matchId}`, { method: 'GET' });
}

function useStoreMessage() {
  return useApiMutation<MessageCreateIn, MessageOut>({
    path: '/messages',
    method: 'POST',
  });
}
