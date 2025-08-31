"use client";

import { useState, useEffect } from 'react';
import { Palette } from 'lucide-react';
import { Button } from '@/components/ui/button';

const themes = [
  { name: 'Green', primary: '120 100% 50%', accent: '120 100% 70%', background: '0 0% 0%' },
  { name: 'Purple', primary: '271 87% 53%', accent: '271 87% 73%', background: '0 0% 0%' },
  { name: 'Blue', primary: '220 100% 60%', accent: '220 100% 80%', background: '0 0% 0%' },
  { name: 'Red', primary: '0 100% 60%', accent: '0 100% 80%', background: '0 0% 0%' },
  { name: 'Orange', primary: '30 100% 60%', accent: '30 100% 80%', background: '0 0% 0%' },
  { name: 'Yellow', primary: '60 100% 50%', accent: '60 100% 70%', background: '0 0% 0%' },
  { name: 'Cyan', primary: '180 100% 50%', accent: '180 100% 70%', background: '0 0% 0%' },
  { name: 'Magenta', primary: '300 100% 60%', accent: '300 100% 80%', background: '0 0% 0%' },
  { name: 'Pink', primary: '330 100% 70%', accent: '330 100% 90%', background: '0 0% 0%' },
  { name: 'Teal', primary: '160 80% 40%', accent: '160 80% 60%', background: '0 0% 0%' },
];

const ThemeChanger = () => {
  const [currentThemeIndex, setCurrentThemeIndex] = useState(0);

  const applyTheme = (theme: typeof themes[0]) => {
    const root = document.documentElement;
    root.style.setProperty('--primary', theme.primary);
    root.style.setProperty('--accent', theme.accent);
    root.style.setProperty('--background', theme.background);
    root.style.setProperty('--ring', theme.primary);
  };

  useEffect(() => {
    applyTheme(themes[currentThemeIndex]);
  }, [currentThemeIndex]);

  const changeTheme = () => {
    setCurrentThemeIndex((prevIndex) => (prevIndex + 1) % themes.length);
  };

  return (
    <div className="fixed top-4 right-4 z-50">
      <Button onClick={changeTheme} size="icon" variant="ghost">
        <Palette className="h-6 w-6" />
        <span className="sr-only">Change Theme</span>
      </Button>
    </div>
  );
};

export default ThemeChanger;
