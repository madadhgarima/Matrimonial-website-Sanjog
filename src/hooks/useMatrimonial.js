import { useContext } from 'react';
import { MatrimonialContext } from '../context/MatrimonialContext.jsx';

export function useMatrimonial() {
  const ctx = useContext(MatrimonialContext);
  if (!ctx) {
    throw new Error('useMatrimonial must be used inside MatrimonialProvider');
  }
  return ctx;
}
