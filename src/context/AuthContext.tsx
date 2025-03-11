import React, {createContext, useReducer, useEffect, ReactNode} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Define the auth state shape
interface AuthState {
  isLoggedIn: boolean;
  userRole: 'admin' | 'trainer' | 'client' | null;
  token: string | null;
}

// Define action types
type AuthAction =
  | {
      type: 'LOGIN';
      payload: {token: string; userRole: 'admin' | 'trainer' | 'client'};
    }
  | {type: 'LOGOUT'}
  | {
      type: 'RESTORE_TOKEN';
      payload: {token: string; userRole: 'admin' | 'trainer' | 'client'};
    };

interface AuthContextProps extends AuthState {
  login: (
    token: string,
    userRole: 'admin' | 'trainer' | 'client',
  ) => Promise<void>;
  logout: () => Promise<void>;
}

const initialState: AuthState = {
  isLoggedIn: false,
  userRole: null,
  token: null,
};

export const AuthContext = createContext<AuthContextProps>({
  ...initialState,
  login: async () => {},
  logout: async () => {},
});

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'LOGIN':
      return {
        isLoggedIn: true,
        token: action.payload.token,
        userRole: action.payload.userRole,
      };
    case 'LOGOUT':
      return {isLoggedIn: false, token: null, userRole: null};
    case 'RESTORE_TOKEN':
      return {
        isLoggedIn: true,
        token: action.payload.token,
        userRole: action.payload.userRole,
      };
    default:
      return state;
  }
}

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({children}: AuthProviderProps) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  const storeLoginInfo = async (
    token: string,
    userRole: 'admin' | 'trainer' | 'client',
  ) => {
    try {
      const loginData = {token, userRole};
      await AsyncStorage.setItem('@login', JSON.stringify(loginData));
    } catch (error) {
      console.error('Error storing login info', error);
    }
  };

  const removeLoginInfo = async () => {
    try {
      await AsyncStorage.removeItem('@login');
    } catch (error) {
      console.error('Error removing login info', error);
    }
  };

  const login = async (
    token: string,
    userRole: 'admin' | 'trainer' | 'client',
  ) => {
    await storeLoginInfo(token, userRole);
    dispatch({type: 'LOGIN', payload: {token, userRole}});
  };

  const logout = async () => {
    await removeLoginInfo();
    dispatch({type: 'LOGOUT'});
  };

  const restoreToken = async () => {
    try {
      const storedData = await AsyncStorage.getItem('@login');
      if (storedData) {
        const {token, userRole} = JSON.parse(storedData);
        dispatch({type: 'RESTORE_TOKEN', payload: {token, userRole}});
      }
    } catch (error) {
      console.error('Error restoring login info', error);
    }
  };

  useEffect(() => {
    restoreToken();
  }, []);

  return (
    <AuthContext.Provider value={{...state, login, logout}}>
      {children}
    </AuthContext.Provider>
  );
};
