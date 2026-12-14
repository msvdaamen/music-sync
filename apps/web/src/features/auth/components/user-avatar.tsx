import type { JSX } from '@solidjs/web';
import { Show } from 'solid-js';
import { Avatar, AvatarFallback, AvatarImage, type AvatarShape } from '@/components/ui/avatar';

function initialsOf(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const letters = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  return letters.map((word) => word[0]?.toUpperCase()).join('') || '?';
}

// Decorative: callers show the user's name next to it.
export function UserAvatar(props: {
  user: { name: string; image: string | null };
  shape?: AvatarShape;
  class?: JSX.ClassValue;
}) {
  return (
    <Avatar shape={props.shape} class={props.class} aria-hidden="true">
      <Show when={props.user.image}>{(src) => <AvatarImage src={src()} alt="" />}</Show>
      <AvatarFallback>{initialsOf(props.user.name)}</AvatarFallback>
    </Avatar>
  );
}
