import { useContext } from 'react';
import { HomeContext } from '../context/HomeContext';

export function useHome() {
  const value = useContext(HomeContext);
  if (!value) throw new Error('useHome must be used within HomeProvider');
  return value;
}
