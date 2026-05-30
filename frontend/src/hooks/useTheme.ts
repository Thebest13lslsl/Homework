import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { setTheme, toggleTheme as toggleThemeAction } from '../store/slices/uiSlice';

export const useTheme = () => {
  const dispatch = useAppDispatch();
  const theme = useAppSelector((state) => state.ui.theme);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    dispatch(toggleThemeAction());
  };

  const setDarkMode = () => {
    dispatch(setTheme('dark'));
  };

  const setLightMode = () => {
    dispatch(setTheme('light'));
  };

  return {
    theme,
    isDark: theme === 'dark',
    toggleTheme,
    setDarkMode,
    setLightMode,
  };
};
