import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';

interface UserAvatarProps {
  avatarUrl?: string;
  displayName: string;
  className?: string;
}

export default function UserAvatar({ avatarUrl, displayName, className }: UserAvatarProps) {
  const fallbackInitial = displayName.charAt(0).toUpperCase();

  return (
    <Avatar className={className}>
      <AvatarImage src={avatarUrl || '/assets/generated/default-avatar.dim_256x256.png'} alt={displayName} />
      <AvatarFallback>{fallbackInitial}</AvatarFallback>
    </Avatar>
  );
}
