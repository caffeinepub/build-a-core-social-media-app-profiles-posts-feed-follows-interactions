import { useState } from 'react';
import { Principal } from '@dfinity/principal';
import { useGetCallInvites, useInitiateCall, useAcceptCall, useDeclineCall } from '../../hooks/useInbox';
import { CallType, CallStatus } from '../../backend';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Phone, Video, Loader2, PhoneOff } from 'lucide-react';
import { toast } from 'sonner';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';

interface CallInvitesPanelProps {
  conversationWith: Principal;
}

export default function CallInvitesPanel({ conversationWith }: CallInvitesPanelProps) {
  const { identity } = useInternetIdentity();
  const { data: callInvites, refetch } = useGetCallInvites();
  const initiateCallMutation = useInitiateCall();
  const acceptCallMutation = useAcceptCall();
  const declineCallMutation = useDeclineCall();
  const [showIncomingDialog, setShowIncomingDialog] = useState(false);

  // Find pending incoming call from this conversation partner
  const incomingCall = callInvites?.find(
    (invite) =>
      invite.caller.toString() === conversationWith.toString() &&
      invite.recipient.toString() === identity?.getPrincipal().toString() &&
      invite.status === CallStatus.pending
  );

  // Show dialog when there's an incoming call
  useState(() => {
    if (incomingCall) {
      setShowIncomingDialog(true);
    }
  });

  const handleInitiateCall = async (callType: CallType) => {
    try {
      await initiateCallMutation.mutateAsync({
        recipient: conversationWith,
        callType,
      });
      toast.success(`${callType === CallType.audio ? 'Audio' : 'Video'} call invite sent`);
    } catch (error: any) {
      toast.error(error.message || 'Failed to initiate call');
    }
  };

  const handleAcceptCall = async () => {
    if (!incomingCall) return;
    try {
      await acceptCallMutation.mutateAsync(incomingCall.id);
      toast.success('Call accepted');
      setShowIncomingDialog(false);
      refetch();
    } catch (error: any) {
      toast.error(error.message || 'Failed to accept call');
    }
  };

  const handleDeclineCall = async () => {
    if (!incomingCall) return;
    try {
      await declineCallMutation.mutateAsync(incomingCall.id);
      toast.info('Call declined');
      setShowIncomingDialog(false);
      refetch();
    } catch (error: any) {
      toast.error(error.message || 'Failed to decline call');
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" disabled={initiateCallMutation.isPending}>
            {initiateCallMutation.isPending ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Phone className="h-5 w-5" />
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => handleInitiateCall(CallType.audio)}>
            <Phone className="mr-2 h-4 w-4" />
            Audio call
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => handleInitiateCall(CallType.video)}>
            <Video className="mr-2 h-4 w-4" />
            Video call
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Incoming Call Dialog */}
      {incomingCall && (
        <Dialog open={showIncomingDialog} onOpenChange={setShowIncomingDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                Incoming {incomingCall.callType === CallType.audio ? 'Audio' : 'Video'} Call
              </DialogTitle>
              <DialogDescription>
                You have an incoming call invite. Accept or decline?
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                variant="outline"
                onClick={handleDeclineCall}
                disabled={declineCallMutation.isPending || acceptCallMutation.isPending}
              >
                <PhoneOff className="mr-2 h-4 w-4" />
                Decline
              </Button>
              <Button
                onClick={handleAcceptCall}
                disabled={acceptCallMutation.isPending || declineCallMutation.isPending}
              >
                {acceptCallMutation.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : incomingCall.callType === CallType.audio ? (
                  <Phone className="mr-2 h-4 w-4" />
                ) : (
                  <Video className="mr-2 h-4 w-4" />
                )}
                Accept
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
