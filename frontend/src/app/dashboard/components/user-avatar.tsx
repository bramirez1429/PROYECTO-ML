type UserAvatarProps = { name: string | null; username: string | null };

export default function UserAvatar({ name, username }: UserAvatarProps) {
  const source = name?.trim() || username?.trim() || 'U';
  const initials = source
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
  return (
    <span className="user-avatar" aria-hidden="true">
      {initials}
    </span>
  );
}
