import { useContext } from 'react';
import AuthContext from './authValue';

export function useAuth() {
  return useContext(AuthContext);
}
