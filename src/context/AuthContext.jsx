import React, { createContext, useState, useEffect } from 'react';
import PropTypes from 'prop-types';

const AuthContext = createContext();

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Load user from localStorage when component mounts
  useEffect(() => {
    const savedUser = localStorage.getItem('movieUser');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  // Register function
  const register = (userData) => {
    const users = JSON.parse(localStorage.getItem('movieUsers') || '[]');
    
    // Check if email already exists
    if (users.some(u => u.email === userData.email)) {
      return { success: false, message: 'Email đã được sử dụng' };
    }

    const newUser = {
      id: Date.now().toString(),
      name: userData.name,
      email: userData.email,
      password: userData.password,
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    localStorage.setItem('movieUsers', JSON.stringify(users));

    // Auto login after register
    const userWithoutPassword = { ...newUser };
    delete userWithoutPassword.password;
    setUser(userWithoutPassword);
    localStorage.setItem('movieUser', JSON.stringify(userWithoutPassword));

    return { success: true, message: 'Đăng ký thành công' };
  };

  // Login function
  const login = (email, password) => {
    const users = JSON.parse(localStorage.getItem('movieUsers') || '[]');
    const foundUser = users.find(u => u.email === email && u.password === password);

    if (foundUser) {
      const userWithoutPassword = { ...foundUser };
      delete userWithoutPassword.password;
      setUser(userWithoutPassword);
      localStorage.setItem('movieUser', JSON.stringify(userWithoutPassword));
      return { success: true, message: 'Đăng nhập thành công' };
    }

    return { success: false, message: 'Email hoặc mật khẩu không đúng' };
  };

  // Logout function
  const logout = () => {
    setUser(null);
    localStorage.removeItem('movieUser');
  };

  const openAuthModal = () => setIsAuthModalOpen(true);
  const closeAuthModal = () => setIsAuthModalOpen(false);

  return (
    <AuthContext.Provider 
      value={{ 
        user, 
        register, 
        login, 
        logout,
        isAuthModalOpen,
        openAuthModal,
        closeAuthModal
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export { AuthProvider, AuthContext };