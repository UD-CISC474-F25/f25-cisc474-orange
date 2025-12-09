import { createFileRoute, useParams, Link } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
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

export const Route = createFileRoute('/chat/$matchId')({
  component: RouteComponent,
});

function RouteComponent() {

  
  const { matchId } = Route.useParams();
  console.log(matchId);
  const { data: messages, isLoading, error } = useMessages(matchId);
  console.log(messages);
  const storeMessage = useStoreMessage();
  const { user: CurrentUser } = useAuth();
  const match = useMatch(matchId);
  const [chatMessages, setChatMessages] = useState<MessageOut[]>([]);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const createReview = useCreateReview();

  const supabase = createClient();

  const otherUser = match.data
    ? match.data.initiator.id === CurrentUser?.id
      ? match.data.receiver
      : match.data.initiator
    : null;

  useEffect(() => {
    if (messages) setChatMessages(messages);
  }, [messages]);

  const sendMessage = async (receiverId: string, content: string) => {
    const { data, error } = await supabase
      .from('messages')
      .insert([
        { sender_id: CurrentUser?.id, receiver_id: receiverId, content },
      ]);
    if (error) console.error(error);
  };

  // Subscribe to Realtime channel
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
        },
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
    const receiverId =
      match.data?.initiator.id === CurrentUser?.id
        ? match.data?.receiver.id
        : match.data?.initiator.id;
    // message to store
    const messageToSave = await storeMessage.mutateAsync({
      content,
      matchId,
      senderId: CurrentUser.id,
      receiverId,
    });
    // persistence
    setChatMessages((prev) => [...prev, messageToSave]);
  };

  // Handle review submission
  // NOTE: Requires otherUser.id to be available
  // If match.data doesn't load, this will show an error
  const handleSubmitReview = async (rating: number, comment: string) => {
    console.log('handleSubmitReview called with:', { rating, comment });
    console.log('otherUser:', otherUser);

    // Validate we have the other user's ID
    if (!otherUser?.id) {
      console.error('No otherUser ID available!');
      alert(
        'Cannot submit review - unable to identify the other user. Please try refreshing the page.',
      );
      return;
    }

    try {
      console.log('Submitting review to API for user:', otherUser.id);
      const result = await createReview.mutateAsync({
        revieweeId: otherUser.id, // ID of person being reviewed
        rating,
        comment: comment || undefined,
      });
      console.log('Review submitted successfully:', result);
      alert('Review submitted successfully!');
    } catch (error: any) {
      console.error('Review submission error:', error);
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
              className="px-4 py-2 bg-gradient-to-r from-yellow-500 to-orange-500 text-white font-semibold rounded-lg shadow-lg hover:scale-105 transition-all flex items-center gap-2"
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
            roomName={`chat-${matchId}`}
            username={CurrentUser?.name || 'You'}
            messages={chatMessages.map((m) => ({
              id: m.id,
              content: m.content,
              createdAt: new Date(m.sentAt).toISOString(),
              user: {
                name: m.sender?.id === CurrentUser?.id ? 'You' : m.sender?.name ?? 'Them',
              },
              createdAt: (m.sentAt
                ? new Date(m.sentAt)
                : new Date()
              ).toISOString(),
            }))}
          />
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
  return useApiQuery<MatchOut>(['matches', matchId], `matches/${matchId}`, {
    method: 'GET',
  });
}
//get all prev messages
function useMessages(matchId: string) {
  return useApiQuery<Array<MessageOut>>(
    ['messages', matchId],
    `/messages/id/${matchId}`,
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
