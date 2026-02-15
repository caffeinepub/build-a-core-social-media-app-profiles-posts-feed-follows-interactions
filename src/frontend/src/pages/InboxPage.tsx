import { useState } from 'react';
import RequireAuthAction from '../components/common/RequireAuthAction';
import ConversationList from '../components/inbox/ConversationList';
import MessageThread from '../components/inbox/MessageThread';
import { Principal } from '@dfinity/principal';

export default function InboxPage() {
  const [selectedConversation, setSelectedConversation] = useState<Principal | null>(null);

  return (
    <RequireAuthAction action="access your inbox">
      <div className="flex h-[calc(100vh-4rem)] flex-col md:h-[calc(100vh-5rem)]">
        <div className="border-b border-border px-4 py-4 md:px-6">
          <h1 className="text-2xl font-bold">Inbox</h1>
          <p className="text-sm text-muted-foreground">Message your friends</p>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Conversation List - Left Pane */}
          <div className={`w-full border-r border-border md:w-80 ${selectedConversation ? 'hidden md:block' : 'block'}`}>
            <ConversationList
              selectedConversation={selectedConversation}
              onSelectConversation={setSelectedConversation}
            />
          </div>

          {/* Message Thread - Right Pane */}
          <div className={`flex-1 ${selectedConversation ? 'block' : 'hidden md:flex md:items-center md:justify-center'}`}>
            {selectedConversation ? (
              <MessageThread
                conversationWith={selectedConversation}
                onBack={() => setSelectedConversation(null)}
              />
            ) : (
              <div className="hidden text-center text-muted-foreground md:block">
                <p>Select a conversation to start messaging</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </RequireAuthAction>
  );
}
