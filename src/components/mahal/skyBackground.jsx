import { useMemo } from 'react';
import { ThemeProvider, createTheme, useTheme } from '@mui/material/styles';

/**
 * Sky-blue page background for the public mahal booking pages (find a hall, hall details, booking status).
 * Light mode only: the page background turns sky blue (#e0f2fe, Tailwind sky-100) and secondary text gets
 * one step darker (slate-600) so it stays readable on the blue (6.9:1 instead of 4.2:1). Cards stay white.
 * Dark mode keeps the normal dark background.
 */
export const SKY_BLUE = '#e0f2fe';

const useSkyTheme = () => {
  const outer = useTheme();
  return useMemo(
    () =>
      outer.palette.mode === 'dark'
        ? outer
        : createTheme(outer, { palette: { background: { default: SKY_BLUE }, text: { secondary: '#475569' } } }),
    [outer],
  );
};

/** Wrap a page so it renders on the sky-blue background. */
export const withSkyBackground = (Page) =>
  function SkyBackgroundPage(props) {
    const theme = useSkyTheme();
    return (
      <ThemeProvider theme={theme}>
        <Page {...props} />
      </ThemeProvider>
    );
  };
