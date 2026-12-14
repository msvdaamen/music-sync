import type { JSX } from '@solidjs/web';
import {
  MenuContent as MenuContentPrimitive,
  MenuItem as MenuItemPrimitive,
  MenuItemIcon as MenuItemIconPrimitive,
  MenuSeparator as MenuSeparatorPrimitive,
} from '@ui-sdk/solid/menu';
import { type ComponentProps, omit } from 'solid-js';

type WithClass<T> = Omit<T, 'class'> & { class?: JSX.ClassValue };

export function MenuContent(props: WithClass<ComponentProps<typeof MenuContentPrimitive>>) {
  const rest = omit(props, 'class');
  return (
    <MenuContentPrimitive
      sideOffset={6}
      collisionPadding={12}
      {...rest}
      class={[
        'z-50 flex min-w-48 flex-col gap-0.5 rounded-xl border border-border bg-background p-1 text-foreground shadow-lg outline-none',
        'origin-(--transform-origin) transition-[opacity,scale] duration-150 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0',
        props.class,
      ]}
    />
  );
}

export function MenuItem(props: WithClass<ComponentProps<typeof MenuItemPrimitive>>) {
  const rest = omit(props, 'class');
  return (
    <MenuItemPrimitive
      {...rest}
      class={[
        'flex h-9 cursor-default items-center gap-2.5 rounded-lg px-2.5 text-sm text-foreground no-underline outline-none select-none',
        'data-highlighted:bg-muted data-disabled:opacity-55 data-pending:cursor-progress',
        'data-destructive:text-destructive',
        props.class,
      ]}
    />
  );
}

export function MenuItemIcon(props: WithClass<ComponentProps<typeof MenuItemIconPrimitive>>) {
  const rest = omit(props, 'class');
  return (
    <MenuItemIconPrimitive
      {...rest}
      class={[
        'grid size-4 shrink-0 place-items-center text-muted-foreground [&>svg]:size-4',
        props.class,
      ]}
    />
  );
}

export function MenuSeparator(props: WithClass<ComponentProps<typeof MenuSeparatorPrimitive>>) {
  const rest = omit(props, 'class');
  return <MenuSeparatorPrimitive {...rest} class={['-mx-1 my-1 h-px bg-border', props.class]} />;
}
