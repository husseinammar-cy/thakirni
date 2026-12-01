import { createContext, useContext } from 'react';
import type { User } from 'firebase/auth';
import type { UserDoc } from '@/lib/types';

export interface UserCtx { user: User | null; profile: UserDoc | null; loading: boolean; isAdmin: boolean }
export const UserContext = createContext<UserCtx>({ user: null, profile: null, loading: true, isAdmin: false });
export const useUser = () => useContext(UserContext);
