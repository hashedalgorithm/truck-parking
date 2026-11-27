import { useContext } from 'react';
import { DetailContext } from '../context/DetailContext';

export function useDetail() {
  const value = useContext(DetailContext);
  if (!value) throw new Error('useDetail must be used within DetailProvider');
  return value;
}
