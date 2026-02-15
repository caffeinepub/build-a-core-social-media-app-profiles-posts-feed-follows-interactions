import Map "mo:core/Map";
import Nat "mo:core/Nat";
import List "mo:core/List";
import Principal "mo:core/Principal";

module {
  // Types from old actor
  type OldUserProfile = {
    username : Text;
    displayName : Text;
    bio : ?Text;
    avatarUrl : ?Text;
  };

  type OldPost = {
    id : Nat;
    author : Principal;
    content : Text;
    imageUrl : ?Text;
    timestamp : Int;
    likes : Nat;
    likedBy : List.List<Principal>;
    comments : [Comment];
  };

  type Comment = {
    author : Principal;
    content : Text;
    timestamp : Int;
  };

  type FollowData = {
    followers : List.List<Principal>;
    following : List.List<Principal>;
  };

  type OldActor = {
    nextPostId : Nat;
    userProfiles : Map.Map<Principal, OldUserProfile>;
    posts : Map.Map<Nat, OldPost>;
    socialGraph : Map.Map<Principal, FollowData>;
  };

  // Types from new actor
  type NewActor = {
    nextPostId : Nat;
    nextMessageId : Nat;
    nextCallId : Nat;
    userProfiles : Map.Map<Principal, OldUserProfile>;
    posts : Map.Map<Nat, OldPost>;
    socialGraph : Map.Map<Principal, FollowData>;
    directMessages : Map.Map<Nat, DirectMessage>;
    callInvites : Map.Map<Nat, CallInvite>;
  };

  type DirectMessage = {
    id : Nat;
    sender : Principal;
    recipient : Principal;
    content : Text;
    timestamp : Int;
    read : Bool;
  };

  type CallInvite = {
    id : Nat;
    caller : Principal;
    recipient : Principal;
    callType : CallType;
    timestamp : Int;
    status : CallStatus;
  };

  type CallType = {
    #audio;
    #video;
  };

  type CallStatus = {
    #pending;
    #accepted;
    #declined;
  };

  public func run(old : OldActor) : NewActor {
    {
      old with
      nextMessageId = 1;
      nextCallId = 1;
      directMessages = Map.empty<Nat, DirectMessage>();
      callInvites = Map.empty<Nat, CallInvite>();
    };
  };
};
