import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../lib/theme';
import { cn } from './ui';

/**
 * iOS-style glass segmented switch: sun | moon with a sliding glass knob.
 * `onGreen` uses the tint glass for green surfaces (sidebar).
 */
export default function ThemeToggle({ onGreen = false, compact = false }) {
  const { theme, toggle } = useTheme();
  const dark = theme === 'dark';

  if (compact) {
    return (
      <button
        onClick={toggle}
        aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
        title={dark ? 'Light mode' : 'Dark mode'}
        className="glass-clear lg-press relative grid size-9 cursor-pointer place-items-center overflow-hidden rounded-full text-zinc-700"
      >
        <Sun className={cn('absolute size-[18px] text-amber-500 transition-all duration-500', dark ? 'rotate-90 scale-0 opacity-0' : 'rotate-0 scale-100 opacity-100')} />
        <Moon className={cn('absolute size-[17px] text-brand-700 transition-all duration-500', dark ? 'rotate-0 scale-100 opacity-100' : '-rotate-90 scale-0 opacity-0')} />
      </button>
    );
  }

  return (
    <button
      onClick={toggle}
      role="switch"
      aria-checked={dark}
      aria-label="Dark mode"
      className={cn(
        'lg-press relative flex h-10 w-full cursor-pointer items-center rounded-full p-1',
        onGreen ? 'glass-tint' : 'glass-clear',
      )}
    >
      {/* sliding knob */}
      <span
        className={cn(
          'absolute top-1 h-8 w-[calc(50%-4px)] rounded-full transition-all duration-500 ease-[cubic-bezier(.3,1.4,.5,1)]',
          'bg-white/90 shadow-[inset_0_1px_1px_rgb(255_255_255),0_4px_12px_-4px_rgb(0_0_0/0.35)]',
          dark ? 'left-[calc(50%+2px)] !bg-[#221c45]/90 shadow-[inset_0_1px_1px_rgb(255_255_255/0.2),0_4px_12px_-4px_rgb(0_0_0/0.6)]' : 'left-1',
        )}
      />
      <span className={cn('relative z-10 flex flex-1 items-center justify-center gap-1.5 text-xs font-bold transition-colors duration-300',
        dark ? (onGreen ? 'text-white/60' : 'text-zinc-500') : 'text-amber-600')}>
        <Sun className="size-4" /> Light
      </span>
      <span className={cn('relative z-10 flex flex-1 items-center justify-center gap-1.5 text-xs font-bold transition-colors duration-300',
        dark ? 'text-[#bcadff]' : (onGreen ? 'text-white/60' : 'text-zinc-500'))}>
        <Moon className="size-4" /> Dark
      </span>
    </button>
  );
}
