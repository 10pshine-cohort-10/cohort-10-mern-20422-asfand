import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import PropTypes from 'prop-types';
import {
  fetchCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
} from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const authEpochRef = useRef(0);
  const probeControllerRef = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    probeControllerRef.current = controller;
    const probeEpoch = authEpochRef.current;

    const loadUser = async () => {
      try {
        const data = await fetchCurrentUser(controller.signal);
        if (probeEpoch === authEpochRef.current && !controller.signal.aborted) {
          setUser(data.user);
        }
      } catch (err) {
        if (
          probeEpoch === authEpochRef.current &&
          !controller.signal.aborted &&
          err.name !== 'CanceledError' &&
          err.name !== 'AbortError'
        ) {
          setUser(null);
        }
      } finally {
        if (probeEpoch === authEpochRef.current && !controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadUser();

    return () => {
      controller.abort();
      if (probeControllerRef.current === controller) {
        probeControllerRef.current = null;
      }
    };
  }, []);

  const beginAuthTransition = useCallback(() => {
    authEpochRef.current += 1;
    if (probeControllerRef.current) {
      probeControllerRef.current.abort();
      probeControllerRef.current = null;
    }
    return authEpochRef.current;
  }, []);

  const runAuthMutation = useCallback(
    async (requestFn, getNextUser) => {
      const actionEpoch = beginAuthTransition();
      try {
        const data = await requestFn();
        const nextUser = getNextUser(data);
        if (actionEpoch === authEpochRef.current) {
          setUser(nextUser);
        }
        return nextUser;
      } finally {
        if (actionEpoch === authEpochRef.current) {
          setLoading(false);
        }
      }
    },
    [beginAuthTransition]
  );

  const login = useCallback(
    (credentials) => runAuthMutation(() => loginUser(credentials), (data) => data.user),
    [runAuthMutation]
  );

  const register = useCallback(
    (payload) => runAuthMutation(() => registerUser(payload), (data) => data.user),
    [runAuthMutation]
  );

  const logout = useCallback(
    () => runAuthMutation(() => logoutUser(), () => null),
    [runAuthMutation]
  );

  const value = useMemo(
    () => ({
      user,
      loading,
      login,
      register,
      logout,
    }),
    [user, loading, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
