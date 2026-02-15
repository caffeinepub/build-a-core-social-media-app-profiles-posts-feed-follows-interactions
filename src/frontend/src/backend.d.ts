import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface CallInvite {
    id: bigint;
    status: CallStatus;
    recipient: Principal;
    callType: CallType;
    timestamp: bigint;
    caller: Principal;
}
export type InboxItemType = {
    __kind__: "message";
    message: null;
} | {
    __kind__: "callInvite";
    callInvite: CallType;
};
export interface Comment {
    content: string;
    author: Principal;
    timestamp: bigint;
}
export interface PostView {
    id: bigint;
    content: string;
    author: Principal;
    likes: bigint;
    imageUrl?: string;
    timestamp: bigint;
    likesArray: Array<Principal>;
    comments: Array<Comment>;
}
export interface FollowDataView {
    followers: Array<Principal>;
    following: Array<Principal>;
}
export interface InboxItem {
    status?: CallStatus;
    participants: Array<Principal>;
    lastMessage?: DirectMessage;
    unreadCount: bigint;
    timestamp: bigint;
    itemType: InboxItemType;
}
export interface UserProfile {
    bio?: string;
    username: string;
    displayName: string;
    avatarUrl?: string;
}
export interface DirectMessage {
    id: bigint;
    content: string;
    read: boolean;
    recipient: Principal;
    sender: Principal;
    timestamp: bigint;
}
export enum CallStatus {
    pending = "pending",
    accepted = "accepted",
    declined = "declined"
}
export enum CallType {
    audio = "audio",
    video = "video"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    acceptCall(callId: bigint): Promise<void>;
    addComment(postId: bigint, content: string): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createOrUpdateProfile(username: string, displayName: string, bio: string | null, avatarUrl: string | null): Promise<void>;
    createPost(content: string, imageUrl: string | null): Promise<bigint>;
    declineCall(callId: bigint): Promise<void>;
    deletePost(postId: bigint): Promise<void>;
    followUser(userToFollow: Principal): Promise<void>;
    getCallInvitesForUser(): Promise<Array<CallInvite>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getFollowData(user: Principal): Promise<FollowDataView | null>;
    getInboxForUser(): Promise<Array<InboxItem>>;
    getInboxStats(): Promise<{
        unreadMessages: Array<DirectMessage>;
        unreadStatus: Array<boolean>;
        unreadCount: bigint;
    }>;
    getPosts(offset: bigint, limit: bigint): Promise<Array<PostView>>;
    getPostsCount(): Promise<bigint>;
    getPostsMetadata(_offset: bigint, _limit: bigint): Promise<Array<{
        id: bigint;
        content: string;
        author: Principal;
        imageUrl?: string;
        timestamp: bigint;
    }>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    initiateCall(recipient: Principal, callType: CallType): Promise<bigint>;
    isCallerAdmin(): Promise<boolean>;
    likePost(postId: bigint): Promise<void>;
    markAllDirectMessagesAsRead(): Promise<void>;
    markMessageAsRead(messageId: bigint): Promise<void>;
    markMessagesAsRead(messageIds: Array<bigint>): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    searchUsers(searchTerm: string): Promise<Array<UserProfile>>;
    sendMessage(recipient: Principal, content: string): Promise<bigint>;
    unfollowUser(userToUnfollow: Principal): Promise<void>;
    unlikePost(postId: bigint): Promise<void>;
}
