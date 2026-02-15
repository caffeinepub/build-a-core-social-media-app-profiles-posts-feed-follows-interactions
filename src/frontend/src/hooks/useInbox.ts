import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { useInternetIdentity } from './useInternetIdentity';
import type { DirectMessage, CallInvite, CallType } from '../backend';
import { Principal } from '@dfinity/principal';

// Get list of friends (mutual followers) for conversations
export function useGetFriends() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<Principal[]>({
    queryKey: ['friends'],
    queryFn: async () => {
      if (!actor || !identity) return [];
      const myPrincipal = identity.getPrincipal();
      const followData = await actor.getFollowData(myPrincipal);
      
      if (!followData) return [];

      // Find mutual followers (friends)
      const friends: Principal[] = [];
      for (const following of followData.following) {
        const theirFollowData = await actor.getFollowData(following);
        if (theirFollowData && theirFollowData.following.some(p => p.toString() === myPrincipal.toString())) {
          friends.push(following);
        }
      }
      
      return friends;
    },
    enabled: !!actor && !isFetching && !!identity,
  });
}

// Get messages for a specific conversation
export function useGetMessages(conversationWith: Principal | null) {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<DirectMessage[]>({
    queryKey: ['messages', conversationWith?.toString()],
    queryFn: async () => {
      if (!actor || !identity || !conversationWith) return [];
      
      const inboxItems = await actor.getInboxForUser();
      
      // Filter messages for this conversation
      const messages = inboxItems
        .filter(item => {
          if (item.itemType.__kind__ !== 'message') return false;
          const participants = item.participants;
          return participants.some(p => p.toString() === conversationWith.toString());
        })
        .map(item => item.lastMessage)
        .filter((msg): msg is DirectMessage => msg !== undefined && msg !== null);

      // Sort by timestamp
      return messages.sort((a, b) => Number(a.timestamp - b.timestamp));
    },
    enabled: !!actor && !isFetching && !!identity && !!conversationWith,
    refetchInterval: 3000, // Poll every 3 seconds
  });
}

// Send a message
export function useSendMessage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ recipient, content }: { recipient: Principal; content: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.sendMessage(recipient, content);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['messages', variables.recipient.toString()] });
      queryClient.invalidateQueries({ queryKey: ['inboxStats'] });
    },
  });
}

// Get call invites
export function useGetCallInvites() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<CallInvite[]>({
    queryKey: ['callInvites'],
    queryFn: async () => {
      if (!actor || !identity) return [];
      return actor.getCallInvitesForUser();
    },
    enabled: !!actor && !isFetching && !!identity,
    refetchInterval: 5000, // Poll every 5 seconds
  });
}

// Initiate a call
export function useInitiateCall() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ recipient, callType }: { recipient: Principal; callType: CallType }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.initiateCall(recipient, callType);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['callInvites'] });
    },
  });
}

// Accept a call
export function useAcceptCall() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (callId: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.acceptCall(callId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['callInvites'] });
    },
  });
}

// Decline a call
export function useDeclineCall() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (callId: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.declineCall(callId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['callInvites'] });
    },
  });
}
