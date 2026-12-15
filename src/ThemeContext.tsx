import React, { createContext, useContext } from 'react';
import { Theme, themes } from './theme';

const ThemeContext = createContext<Theme>(themes.light);
export const ThemeProvider = ThemeContext.Provider;
export const useTheme = () => useContext(ThemeContext);
