import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

const KEY = 'portfolio_admin_theme';
const ThemeContext = createContext(null);

const systemPrefersDark = () => window.matchMedia?.('(prefers-color-scheme: dark)').matches;
const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function applyTheme(theme) {
  document.documentElement.classList.toggle('dark', theme === 'dark');
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0b0a18' : '#f4f2fb');
}

/**
 * Switch theme without flicker.
 * Per-element CSS transitions can't animate gradients, blurs or CSS variables,
 * so some parts used to snap while others faded. Instead the browser snapshots
 * the old page and cross-fades it into the new one as a single image
 * (View Transitions API). Per-element transitions are paused during the swap so
 * nothing animates on its own underneath the fade.
 */
function switchTheme(update) {
  const root = document.documentElement;
  root.classList.add('no-trans');
  const done = () => requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('no-trans')));

  if (!document.startViewTransition || reducedMotion()) {
    update();
    done();
    return;
  }
  const vt = document.startViewTransition(() => flushSync(update));
  vt.finished.finally(done);
}

export function ThemeProvider({ children }) {
  // index.html already set the class before first paint; read it back
  const [theme, setTheme] = useState(() => (document.documentElement.classList.contains('dark') ? 'dark' : 'light'));
  const themeRef = useRef(theme);

  const setThemeSmooth = useCallback((next) => {
    if (next === themeRef.current) return;
    themeRef.current = next;
    switchTheme(() => {
      applyTheme(next);
      setTheme(next);
    });
  }, []);

  // follow the OS setting until the user picks a theme themselves
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!mq) return undefined;
    const onChange = () => {
      if (localStorage.getItem(KEY)) return;
      setThemeSmooth(systemPrefersDark() ? 'dark' : 'light');
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [setThemeSmooth]);

  const toggle = useCallback(() => {
    const next = themeRef.current === 'dark' ? 'light' : 'dark';
    localStorage.setItem(KEY, next);
    setThemeSmooth(next);
  }, [setThemeSmooth]);

  const value = useMemo(() => ({ theme, toggle }), [theme, toggle]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
