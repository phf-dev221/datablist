import { createContext, useContext, useState, useEffect } from 'react';
import { createUser } from '../mock/mockUsers';
import { userService } from '../services/userServices';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loadingUser, setLoadingUser] = useState(true);

useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
        setLoadingUser(false)
        return
    }

    userService.me()
        .then(res => setUser(res.data))
        .catch(() => {
            // token expiré ou invalide
            localStorage.removeItem('token')
            setUser(null)
        })
        .finally(() => setLoadingUser(false))
}, [])


const login = async (email, password) => {
  try {
    const response = await userService.loginRequest(email, password );

    const { access_token, user } = response.data;

    setUser(user);

    localStorage.setItem('token', access_token);
    localStorage.setItem('currentUser', JSON.stringify(user));

    return { success: true };

  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || "Invalid credentials"
    };
  }
};

const signup = async (data) => {
    try {
        const result = await userService.register(data)
        if (result.data) {
            return { success: true }
        }
        return { success: false, error: 'Signup failed' }
    } catch (error) {
        return {
            success: false,
            error: error.response?.data?.error || 'Signup failed. Please try again.'
        }
    }
}

const logout = () => {
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('currentUser');
};

  const value = {
    user,
    login,
    signup,
    logout
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loadingUser, login, logout, signup }}>
        {children}
    </AuthContext.Provider>
)
};
