import {useAppContext} from '../context/AppContext';

export function useChartTheme() {
  const {theme} = useAppContext();
  const isDark = theme === 'dark';

  return {
    isDark,
    gridStroke: isDark ? '#1E293B' : '#E2E8F0',
    axisStroke: isDark ? '#334155' : '#CBD5E1',
    tickFill: isDark ? '#94A3B8' : '#475569',
    labelFill: isDark ? '#CBD5E1' : '#334155',
    teal: isDark ? '#2DD4BF' : '#0D9488',
    tealDark: isDark ? '#14B8A6' : '#0F766E',
    navy: isDark ? '#60A5FA' : '#1E3A5F',
    sky: isDark ? '#38BDF8' : '#0284C7',
    slate: isDark ? '#94A3B8' : '#64748B',
    indigoSlate: isDark ? '#818CF8' : '#334155',
  };
}
