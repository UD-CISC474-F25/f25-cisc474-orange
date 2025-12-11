import {
  createFileRoute,
  useParams,
  Link,
  useLocation,
} from '@tanstack/react-router';
import { useEffect, useState, useRef } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { RealtimeChat } from '../../components/realtime-chat';
import {
  useApiQuery,
  useApiMutation,
  CurrentUser,
} from '../../integrations/api';
import { MatchOut } from '../../../../../packages/api/src/matches';
import {
  MessageCreateIn,
  MessageOut,
} from '../../../../../packages/api/src/messages';
import { ReviewCreateIn } from '../../../../../packages/api/src/reviews';
import { createClient } from '../../lib/supabase/client';
import { ReviewModal } from '../../components/review-modal';
import { Star } from 'lucide-react';
import type { RealtimeChannel } from '@supabase/supabase-js';

interface ChatRouteState {
  matchId?: string;
}

export const Route = createFileRoute('/chat/$matchId')({
  component: RouteComponent,
});

function RouteComponent() {
  const { user: CurrentUser, isLoading: authLoading} = useAuth();

  const supabase = createClient();
  const channelRef = useRef<RealtimeChannel | null>(null);

  const { matchId } = Route.useParams();
  const { state } = useLocation() as { state?: ChatRouteState };

  const { data: match, isLoading: matchLoading } = useMatch(matchId);

  const {
    data: messages,
    isLoading: messagesLoading,
    error: messagesError,
  } = useMessages(matchId);

  const storeMessage = useStoreMessage();
  const [chatMessages, setChatMessages] = useState<MessageOut[]>([]);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const createReview = useCreateReview();

  const otherUser = getOtherUser(match, CurrentUser?.id);
  const [input, setInput] = useState('');
  // load

  useEffect(() => {
    if (!messages) return;
    setChatMessages(messages);
  }, [messages]);

  // Subscribe to Realtime channel
  useEffect(() => {
    if (!CurrentUser) return;

    const channel = supabase.channel(`chat-${matchId}`, {
      config: { broadcast: { ack: true } },
    });

    channelRef.current = channel;

    channel.on('broadcast', { event: 'new_message' }, (payload) => {
      const msg = payload.payload as MessageOut;
    
      if (msg.sender.id === CurrentUser?.id) return;
    
      setChatMessages((prev) => [...prev, msg]);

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

    if (!CurrentUser || !match) {
      console.warn('Missing user or match');
      return;
    }
  
    const receiverId =
      match.initiator.id === CurrentUser.id
        ? match.receiver.id
        : match.initiator.id;
  
    try {
      console.log(' Sending:', content);
  
      const saved = await storeMessage.mutateAsync({
        content,
        matchId,
        senderId: CurrentUser.id,
        receiverId,
      });
  
      console.log(' Saved:', saved);
  
      setChatMessages((prev) => [...prev, saved]);

      await channelRef.current?.send({
        type: 'broadcast',
        event: 'new_message',
        payload: saved,
      });
    } catch (err: any) {
      console.error(' Send failed:', err);
      alert(err?.message ?? 'Send failed');
    }
  };

  // Handle review submission
  // NOTE: Requires otherUser.id to be available
  // If match.data doesn't load, this will show an error
  const handleSubmitReview = async (rating: number, comment: string) => {
    console.log('handleSubmitReview called with:', { rating, comment });

    if (authLoading) {
      console.warn('Auth still loading');
      return;
    }
  
    if (!CurrentUser || !match) {
      console.warn('Missing user or match');
      return;
    }
    // Validate we have the other user's ID
    if (!match || !CurrentUser) {
      console.error('Missing match or current user data');
      alert('Cannot submit review - please try refreshing the page.');
      return;
    }

    // Get the other user's ID from the match table
    const otherUserId =
      match.initiator.id === CurrentUser.id
        ? match.receiver.id
        : match.initiator.id;

    console.log('Current user ID:', CurrentUser.id);
    console.log('Other user ID:', otherUserId);


    try {
      console.log('Submitting review to API for user:', otherUserId);

      const result = await createReview.mutateAsync({
        revieweeId: otherUserId, // ID of person being reviewed (from match table)
        rating,
        comment: comment || undefined,
      });

      console.log('Review API response:', result);

      // Close modal on success
      setIsReviewModalOpen(false);
      alert('Review submitted successfully!');
    } catch (error: any) {
      console.error('Review submission error:', error);
      console.error('Error details:', error.response?.data || error.message);

      if (error.message?.includes('already reviewed')) {
        alert('You have already reviewed this user!');
      } else {
        alert(`Failed to submit review: ${error.message || 'Unknown error'}`);
      }
    }
  };

  // console.log('match.data:', match.data);
  // console.log('otherUser:', otherUser);
  // console.log('isReviewModalOpen:', isReviewModalOpen);
  // console.log('Will render modal?', Boolean(otherUser));

  useEffect(() => {
    console.log('RAW messages from API:', messages);
    console.log('messagesLoading:', messagesLoading);
    console.log('messagesError:', messagesError);
  }, [messages, messagesLoading, messagesError]);

  console.log('other user name', otherUser?.name);
  console.log('matchId value:', matchId);
  console.log('match ', match);

  if (matchLoading || !match || !CurrentUser) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-900 via-purple-900 to-slate-900 p-6 pb-24">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 p-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-1">Chat</h1>
            {match && (
              <p className="text-gray-300">
                With:{' '}
                {match.initiator.id === CurrentUser.id
                  ? match.receiver.name
                  : match.initiator.name}
              </p>
            )}
          </div>
          <div className="flex gap-3">
            {/* Rate User Button - Opens review modal */}
            <button
              onClick={() => {
                console.log(
                  'Button clicked! Current state:',
                  isReviewModalOpen,
                );
                setIsReviewModalOpen(true);
                console.log('State should now be true');
              }}
              className="px-4 py-2 bg-gradient-to-r from-yellow-500 to-orange-500 text-white font-semibold rounded-lg shadow-lg hover:scale-105 transition-all flex items-center gap-2 cursor-pointer"
            >
              <Star size={20} />
              Rate User
            </button>

            <Link
              to="/matches"
              className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-semibold rounded-lg shadow-lg hover:scale-105 transition-all"
            >
              ← Back
            </Link>
          </div>
        </div>

        <div className="bg-card text-card-foreground border border-border rounded-xl shadow-xl p-4">
          <RealtimeChat
            key={matchId}
            roomName={`chat-${matchId}`}
            username={CurrentUser?.name || 'You'}
            messages={chatMessages.map((m) => ({
              id: m.id,
              content: m.content,
              createdAt: new Date(m.sentAt).toISOString(),
              user: {
                id: m.sender?.id,
                name:
                  m.sender?.id === CurrentUser.id
                    ? CurrentUser.name
                    : (otherUser?.name ?? 'Them'),
              },
            }))}
            showInput={false}
            
            
          />
          {/*input form*/}
          <form
  onSubmit={(e) => {
    e.preventDefault();

    if (!input.trim()) return;

    handleSendMessage(input.trim());
    setInput('');
  }}
  className="flex gap-2 pt-2 border-t border-white/10"
>
  <input
    value={input}
    onChange={(e) => setInput(e.target.value)}
    placeholder="Type a message…"
    className="
      flex-1 px-4 py-2 rounded-lg
    bg-slate-900 text-white caret-white
    placeholder-gray-400
    outline-none focus:ring focus:ring-cyan-500/40
    "
  />

  <button
    type="submit"
    className="
      px-4 py-2 rounded-lg
      bg-linear-to-r from-cyan-500 to-blue-500
      text-white font-semibold
      hover:opacity-90
    "
  >
    Send
  </button>
</form>
    
        </div>
      </div>

      {/* Review Modal - allows users to rate each other after study sessions */}
      <ReviewModal
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        userName={otherUser?.name || 'User'}
        onSubmit={handleSubmitReview}
      />
    </div>
  );
}

interface ChatMessage {
  id: string;
  content: string;
  user: {
    name: string;
  };
  createdAt: string;
}
//get match info
function useMatch(matchId: string) {
  return useApiQuery<MatchOut>(['matches', matchId], `/matches/${matchId}`, {
    method: 'GET',
  });
}
//get all prev messages
function useMessages(matchId: string) {
  return useApiQuery<Array<MessageOut>>(
    ['messages', matchId],
    `/messages/match/${matchId}`,
    {
      method: 'GET',
    },
  );
}

function useStoreMessage() {
  return useApiMutation<MessageCreateIn, MessageOut>({
    path: '/messages',
    method: 'POST',
  });
}

function useCreateReview() {
  return useApiMutation<ReviewCreateIn, any>({
    path: '/reviews',
    method: 'POST',
  });
}

function getOtherUser(
  match: MatchOut | undefined,
  currentUserId: string | undefined,
) {
  if (!match || !currentUserId) return null;
  return match.initiator.id === currentUserId
    ? match.receiver
    : match.initiator;
}
