import Link from 'next/link';

type Variant = 'primary' | 'ghost';

const base =
  'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-[background-color,box-shadow,transform,border-color] duration-200 hover:-translate-y-px active:translate-y-0 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50';

const variants: Record<Variant, string> = {
  primary: 'bg-accent text-bg hover:bg-accent-strong hover:shadow-[0_0_28px_-4px_var(--color-accent)]',
  ghost: 'border border-border bg-surface/60 text-fg hover:border-accent/50 hover:bg-surface-2',
};

type LinkProps = { href: string } & Omit<React.ComponentProps<typeof Link>, 'href' | 'className'>;
type NativeButtonProps = { href?: undefined } & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'className'>;
type Props = { variant?: Variant; className?: string } & (LinkProps | NativeButtonProps);

export function Button({ variant = 'primary', className = '', ...props }: Props) {
  const cls = `${base} ${variants[variant]} ${className}`;
  if (typeof props.href === 'string') {
    return <Link {...(props as LinkProps)} className={cls} />;
  }
  const { type = 'button', ...rest } = props as NativeButtonProps;
  return <button type={type} {...rest} className={cls} />;
}
