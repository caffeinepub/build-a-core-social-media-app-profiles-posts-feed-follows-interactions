# Specification

## Summary
**Goal:** Add an authenticated Inbox for direct messages between friends, plus basic audio/video call invites (not real-time calling).

**Planned changes:**
- Add an auth-gated “Inbox” destination to primary navigation on desktop (sidebar) and mobile (bottom navigation).
- Create a new auth-gated `/inbox` page with a conversation/friends list and a message thread view (responsive layout for small screens).
- Implement backend data models and authenticated APIs for friend-only direct messaging with persistence and basic pagination for message retrieval.
- Implement backend data models and APIs for basic call invites (audio/video) with persisted status updates (pending/accepted/declined/canceled/expired), restricted to friends.
- Add React Query hooks and frontend wiring for inbox messages and call invites using existing actor-based query/mutation patterns, including cache invalidation/refetching and user-friendly error handling (e.g., not friends).

**User-visible outcome:** Signed-in users can open Inbox to message mutual-follow friends, view message history with timestamps, and send/receive basic audio/video call invites that can be accepted or declined with status shown in the thread.
