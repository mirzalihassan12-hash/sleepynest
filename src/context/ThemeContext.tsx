import React, { createContext, useContext, useState } from 'react'

interface Theme {
  background: string
  text: string
  card: string
  primary: string
  subtext: string
  border: string
}

const themes: Record<'light' | 'dark', Theme> = {
  light: {
    background: '#F7F7F7',
    text: '#1A1A1A',
    card: '#FFFFFF',
    primary: '#FF5A5F',
    subtext: '#777',
    border: '#E0E0E0',
  },
  dark: {
    background: '#1A1A1A',
    text: '#FFFFFF',
    card: '#2D2D2D',
    primary: '#FF5A5F',
    subtext: '#AAA',
    border: '#444',
  },
}

interface ThemeContextType {
  theme: Theme
  mode: 'light' | 'dark'
  toggle: () => void
}

const ThemeContext = createContext<ThemeContextType>({
  theme: themes.light,
  mode: 'light',
  toggle: () => {},
})

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<'light' | 'dark'>('light')
  const toggle = () => setMode((m) => (m === 'light' ? 'dark' : 'light'))

  return (
    <ThemeContext.Provider value={{ theme: themes[mode], mode, toggle }}>
      {children}
    </ThemeContext.Provider>
  )
}

export const useTheme = () => useContext(ThemeContext)
