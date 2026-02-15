import Text "mo:core/Text";
import Principal "mo:core/Principal";
import List "mo:core/List";
import Map "mo:core/Map";
import Time "mo:core/Time";
import Iter "mo:core/Iter";
import Array "mo:core/Array";
import MixinAuthorization "authorization/MixinAuthorization";
import Runtime "mo:core/Runtime";
import Nat "mo:core/Nat";
import Order "mo:core/Order";
import AccessControl "authorization/access-control";
import Migration "migration";

// Specify the data migration function in with-clause
(with migration = Migration.run)
actor {
  // Types
  public type UserProfile = {
    username : Text;
    displayName : Text;
    bio : ?Text;
    avatarUrl : ?Text;
  };

  public type Post = {
    id : Nat;
    author : Principal;
    content : Text;
    imageUrl : ?Text;
    timestamp : Int;
    likes : Nat;
    likedBy : List.List<Principal>;
    comments : [Comment];
  };

  public type Comment = {
    author : Principal;
    content : Text;
    timestamp : Int;
  };

  public type FollowData = {
    followers : List.List<Principal>;
    following : List.List<Principal>;
  };

  public type DirectMessage = {
    id : Nat;
    sender : Principal;
    recipient : Principal;
    content : Text;
    timestamp : Int;
    read : Bool;
  };

  public type CallInvite = {
    id : Nat;
    caller : Principal;
    recipient : Principal;
    callType : CallType;
    timestamp : Int;
    status : CallStatus;
  };

  public type CallType = {
    #audio;
    #video;
  };

  public type CallStatus = {
    #pending;
    #accepted;
    #declined;
  };

  public type UserMessageMetadata = {
    user : Principal;
    unreadMessages : Nat;
    lastMessageTimestamp : Int;
  };

  public type PostView = {
    id : Nat;
    author : Principal;
    content : Text;
    imageUrl : ?Text;
    timestamp : Int;
    likes : Nat;
    likesArray : [Principal];
    comments : [Comment];
  };

  public type FollowDataView = {
    followers : [Principal];
    following : [Principal];
  };

  public type MessageThread = {
    messages : [DirectMessage];
    unreadCount : Nat;
  };

  public type InboxItem = {
    itemType : InboxItemType;
    participants : [Principal];
    lastMessage : ?DirectMessage;
    unreadCount : Nat;
    timestamp : Int;
    status : ?CallStatus;
  };

  public type InboxItemType = {
    #message;
    #callInvite : CallType;
  };

  module Post {
    public func compareByTimestamp(a : Post, b : Post) : Order.Order {
      Int.compare(b.timestamp, a.timestamp); // Newest first
    };
  };

  var nextPostId = 1;
  var nextMessageId = 1;
  var nextCallId = 1;

  // Storage maps
  let userProfiles = Map.empty<Principal, UserProfile>();
  let posts = Map.empty<Nat, Post>();
  let socialGraph = Map.empty<Principal, FollowData>();
  let directMessages = Map.empty<Nat, DirectMessage>();
  let callInvites = Map.empty<Nat, CallInvite>();

  // Initialize the user system state
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Helper function to check if two users are friends (mutually follow each other)
  func areFriends(user1 : Principal, user2 : Principal) : Bool {
    let user1Data = socialGraph.get(user1);
    let user2Data = socialGraph.get(user2);

    switch (user1Data, user2Data) {
      case (?data1, ?data2) {
        data1.following.contains(user2) and data2.following.contains(user1)
      };
      case _ { false };
    };
  };

  // Profile Management
  public shared ({ caller }) func createOrUpdateProfile(username : Text, displayName : Text, bio : ?Text, avatarUrl : ?Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create/update profiles");
    };

    let profile : UserProfile = {
      username;
      displayName;
      bio;
      avatarUrl;
    };

    userProfiles.add(caller, profile);
  };

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access their profile");
    };
    userProfiles.get(caller);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    userProfiles.get(user);
  };

  // Post Management
  public shared ({ caller }) func createPost(content : Text, imageUrl : ?Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create posts");
    };

    let post : Post = {
      id = nextPostId;
      author = caller;
      content;
      imageUrl;
      timestamp = Time.now();
      likes = 0;
      likedBy = List.empty<Principal>();
      comments = [];
    };

    posts.add(nextPostId, post);
    nextPostId += 1;
    post.id;
  };

  public shared ({ caller }) func deletePost(postId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete posts");
    };

    switch (posts.get(postId)) {
      case (null) { Runtime.trap("Post not found") };
      case (?post) {
        // Only the author or an admin can delete the post
        if (post.author != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: You can only delete your own posts");
        };
        posts.remove(postId);
      };
    };
  };

  public query ({ caller }) func getPosts(offset : Nat, limit : Nat) : async [PostView] {
    posts.values().toArray().sort(Post.compareByTimestamp).sliceToArray(offset, offset + limit).map(
      func(post) {
        {
          post with
          likesArray = post.likedBy.toArray();
        };
      }
    );
  };

  // Like/Unlike Post
  public shared ({ caller }) func likePost(postId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can like posts");
    };

    switch (posts.get(postId)) {
      case (null) { Runtime.trap("Post not found") };
      case (?post) {
        // Check if user already liked the post
        if (post.likedBy.contains(caller)) {
          Runtime.trap("You have already liked this post");
        };

        post.likedBy.add(caller);
        let updatedPost : Post = {
          post with
          likes = post.likes + 1;
          likedBy = post.likedBy;
        };
        posts.add(postId, updatedPost);
      };
    };
  };

  func removeFollower(followers : List.List<Principal>, followerToRemove : Principal) : List.List<Principal> {
    let filteredFollowers = followers.filter(
      func(follower) {
        follower != followerToRemove;
      }
    );
    List.fromArray(filteredFollowers.toArray());
  };

  func removeFollowing(following : List.List<Principal>, userToUnfollow : Principal) : List.List<Principal> {
    let filteredFollowing = following.filter(
      func(user) {
        user != userToUnfollow;
      }
    );
    List.fromArray(filteredFollowing.toArray());
  };

  public shared ({ caller }) func unlikePost(postId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can unlike posts");
    };

    switch (posts.get(postId)) {
      case (null) { Runtime.trap("Post not found") };
      case (?post) {
        // Check if user has liked the post
        if (not post.likedBy.contains(caller)) {
          Runtime.trap("You have not liked this post");
        };

        let newLikedBy = removeFollower(post.likedBy, caller);

        let updatedPost : Post = {
          post with
          likes = if (post.likes > 0) { post.likes - 1 } else { 0 };
          likedBy = newLikedBy;
        };
        posts.add(postId, updatedPost);
      };
    };
  };

  // Follow/Unfollow Management
  public shared ({ caller }) func followUser(userToFollow : Principal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can follow other users");
    };

    if (caller == userToFollow) {
      Runtime.trap("You cannot follow yourself");
    };

    let callerData = switch (socialGraph.get(caller)) {
      case (null) {
        {
          followers = List.empty<Principal>();
          following = List.empty<Principal>();
        };
      };
      case (?data) { data };
    };

    let userToFollowData = switch (socialGraph.get(userToFollow)) {
      case (null) {
        {
          followers = List.empty<Principal>();
          following = List.empty<Principal>();
        };
      };
      case (?data) { data };
    };

    // Avoid duplicate following
    if (callerData.following.contains(userToFollow)) {
      Runtime.trap("You are already following this user");
    };

    callerData.following.add(userToFollow);
    userToFollowData.followers.add(caller);

    socialGraph.add(caller, callerData);
    socialGraph.add(userToFollow, userToFollowData);
  };

  public shared ({ caller }) func unfollowUser(userToUnfollow : Principal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can unfollow other users");
    };

    let callerData = switch (socialGraph.get(caller)) {
      case (null) { Runtime.trap("You are not following this user") };
      case (?data) { data };
    };

    let userToUnfollowData = switch (socialGraph.get(userToUnfollow)) {
      case (null) { Runtime.trap("User not found") };
      case (?data) { data };
    };

    if (not callerData.following.contains(userToUnfollow)) {
      Runtime.trap("You are not following this user");
    };

    let newFollowing = removeFollowing(callerData.following, userToUnfollow);
    let newFollowers = removeFollower(userToUnfollowData.followers, caller);

    let updatedCallerData : FollowData = {
      callerData with following = newFollowing
    };
    let updatedUserData : FollowData = {
      userToUnfollowData with followers = newFollowers
    };

    socialGraph.add(caller, updatedCallerData);
    socialGraph.add(userToUnfollow, updatedUserData);
  };

  public query ({ caller }) func getFollowData(user : Principal) : async ?FollowDataView {
    switch (socialGraph.get(user)) {
      case (null) { null };
      case (?followData) {
        ?{
          followData with
          followers = followData.followers.toArray();
          following = followData.following.toArray();
        };
      };
    };
  };

  public query ({ caller }) func searchUsers(searchTerm : Text) : async [UserProfile] {
    userProfiles.values().toArray().filter(
      func(profile) {
        profile.username.contains(#text searchTerm) or profile.displayName.contains(#text searchTerm)
      }
    );
  };

  // Direct Messaging - Only friends can message each other
  public shared ({ caller }) func sendMessage(recipient : Principal, content : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can send messages");
    };

    // Check if sender and recipient are friends
    if (not areFriends(caller, recipient)) {
      Runtime.trap("Unauthorized: You can only send messages to friends (users who mutually follow each other)");
    };

    let message : DirectMessage = {
      id = nextMessageId;
      sender = caller;
      recipient;
      content;
      timestamp = Time.now();
      read = false;
    };

    directMessages.add(nextMessageId, message);
    nextMessageId += 1;
    message.id;
  };

  public query ({ caller }) func getInboxForUser() : async [InboxItem] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access their inbox");
    };

    let messagesForUser = directMessages.values().toArray().filter(
      func(msg) {
        msg.recipient == caller or msg.sender == caller;
      }
    );

    let items : [InboxItem] = messagesForUser.map(
      func(msg) {
        {
          itemType = #message;
          participants = [msg.sender, msg.recipient];
          lastMessage = ?msg;
          unreadCount = 0;
          timestamp = msg.timestamp;
          status = null;
        };
      }
    );

    items;
  };

  public query ({ caller }) func getInboxStats() : async {
    unreadCount : Nat;
    unreadMessages : [DirectMessage];
    unreadStatus : [Bool];
  } {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access inbox stats");
    };

    let messages = directMessages.values().toArray();
    let unreadMessages = messages.filter(
      func(msg) {
        msg.recipient == caller and not msg.read
      }
    );

    let unreadStatus = if (unreadMessages.size() > 0) {
      Array.tabulate(unreadMessages.size(), func(_i) { true });
    } else { [] };

    {
      unreadCount = unreadMessages.size();
      unreadMessages;
      unreadStatus;
    };
  };

  public shared ({ caller }) func markMessageAsRead(messageId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can mark messages as read");
    };

    switch (directMessages.get(messageId)) {
      case (null) { Runtime.trap("Message not found") };
      case (?message) {
        if (message.recipient != caller) {
          Runtime.trap("Unauthorized: You can only mark your own messages as read");
        };

        let updatedMessage : DirectMessage = {
          message with read = true
        };
        directMessages.add(messageId, updatedMessage);
      };
    };
  };

  public shared ({ caller }) func markMessagesAsRead(messageIds : [Nat]) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can mark messages as read");
    };

    for (msgId in messageIds.values()) {
      switch (directMessages.get(msgId)) {
        case (null) {};
        case (?message) {
          if (message.recipient == caller) {
            let updatedMessage : DirectMessage = {
              message with read = true
            };
            directMessages.add(msgId, updatedMessage);
          };
        };
      };
    };
  };

  public shared ({ caller }) func markAllDirectMessagesAsRead() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can mark messages as read");
    };

    let messages = directMessages.values().toArray();
    for (msg in messages.values()) {
      if (msg.recipient == caller) {
        let updatedMessage : DirectMessage = {
          msg with read = true
        };
        directMessages.add(msg.id, updatedMessage);
      };
    };
  };

  // Call Invite Features - Only friends can initiate calls
  public shared ({ caller }) func initiateCall(recipient : Principal, callType : CallType) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can initiate calls");
    };

    // Check if caller and recipient are friends
    if (not areFriends(caller, recipient)) {
      Runtime.trap("Unauthorized: You can only initiate calls with friends (users who mutually follow each other)");
    };

    let callInvite : CallInvite = {
      id = nextCallId;
      caller;
      recipient;
      callType;
      timestamp = Time.now();
      status = #pending;
    };

    callInvites.add(nextCallId, callInvite);
    nextCallId += 1;
    callInvite.id;
  };

  public shared ({ caller }) func acceptCall(callId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can accept calls");
    };

    switch (callInvites.get(callId)) {
      case (null) { Runtime.trap("Call invite not found") };
      case (?invite) {
        if (invite.recipient != caller) {
          Runtime.trap("Unauthorized: You can only accept calls addressed to you");
        };

        let updatedInvite : CallInvite = {
          invite with status = #accepted
        };
        callInvites.add(callId, updatedInvite);
      };
    };
  };

  public shared ({ caller }) func declineCall(callId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can decline calls");
    };

    switch (callInvites.get(callId)) {
      case (null) { Runtime.trap("Call invite not found") };
      case (?invite) {
        if (invite.recipient != caller) {
          Runtime.trap("Unauthorized: You can only decline calls addressed to you");
        };

        let updatedInvite : CallInvite = {
          invite with status = #declined
        };
        callInvites.add(callId, updatedInvite);
      };
    };
  };

  public query ({ caller }) func getCallInvitesForUser() : async [CallInvite] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access call invites");
    };

    callInvites.values().toArray().filter(
      func(invite) {
        invite.recipient == caller or invite.caller == caller;
      }
    );
  };

  public shared ({ caller }) func addComment(postId : Nat, content : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can comment");
    };

    let comment : Comment = {
      author = caller;
      content;
      timestamp = Time.now();
    };

    switch (posts.get(postId)) {
      case (null) { Runtime.trap("Post not found") };
      case (?post) {
        let updatedPost : Post = {
          post with
          comments = post.comments.concat([comment])
        };
        posts.add(postId, updatedPost);
      };
    };
  };

  public query ({ caller }) func getPostsMetadata(_offset : Nat, _limit : Nat) : async [({ id : Nat; author : Principal; content : Text; imageUrl : ?Text; timestamp : Int })] {
    posts.values().toArray().map(
      func(post) {
        {
          id = post.id;
          author = post.author;
          content = post.content;
          imageUrl = post.imageUrl;
          timestamp = post.timestamp;
        };
      }
    );
  };

  public query ({ caller }) func getPostsCount() : async Nat {
    posts.size();
  };
};
