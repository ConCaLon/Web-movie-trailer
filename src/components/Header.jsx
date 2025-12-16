import React, { useState, useContext } from 'react';
import PropTypes from 'prop-types';
import { AuthContext } from '../context/AuthContext';

function Header({ onSearch, onNavigate, currentPage }) {
  const [textSearch, setSearch] = useState('');
  const [showUserMenu, setShowUserMenu] = useState(false);
  const { user, logout, openAuthModal } = useContext(AuthContext);

  const handleLogout = () => {
    logout();
    setShowUserMenu(false);
  };

  // Click outside to close menu
  React.useEffect(() => {
    const handleClickOutside = (event) => {
      if (showUserMenu && !event.target.closest('.user-menu-container')) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showUserMenu]);

  return (
    <div className="p-4 bg-black flex items-center justify-between fixed top-0 left-0 right-0 z-50">
      <div className="flex items-center space-x-4">
        <button onClick={() => onNavigate && onNavigate('home')} className="text-[30px] uppercase font-bold text-red-700 focus:outline-none">
          Movie
        </button>
        <nav className="flex items-center space-x-4">
          <button onClick={() => onNavigate('home')} className={`text-white transition-colors ${currentPage==='home' ? 'text-red-500' : 'hover:text-red-600'}`}>
            Home
          </button>
          <button onClick={() => onNavigate('about')} className={`text-white transition-colors ${currentPage==='about' ? 'text-red-500' : 'hover:text-red-600'}`}>
            About
          </button>
          <button onClick={() => onNavigate('contact')} className={`text-white transition-colors ${currentPage==='contact' ? 'text-red-500' : 'hover:text-red-600'}`}>
            Contact
          </button>
        </nav>
      </div>
      
      <div className="flex items-center space-x-4">
        <input
          type="text"
          placeholder="Search"
          className="p-3 text-black bg-white border border-gray-300 rounded focus:outline-none focus:border-red-600"
          onChange={(e) => setSearch(e.target.value)}
          value={textSearch}
        />
        <button
          className="p-2 text-white bg-red-600 rounded hover:bg-red-700 transition-colors"
          onClick={() => onSearch(textSearch)}
        >
          Search
        </button>

        {user ? (
          <div className="relative user-menu-container">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center space-x-2 text-white hover:text-red-600 transition-colors"
            >
              <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center font-bold">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <span className="hidden md:block">{user.name}</span>
            </button>

            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-gray-900 border border-gray-700 rounded shadow-lg">
                <div className="p-4 border-b border-gray-700">
                  <p className="text-white font-semibold">{user.name}</p>
                  <p className="text-gray-400 text-sm">{user.email}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2 text-white hover:bg-gray-800 transition-colors"
                >
                  Đăng xuất
                </button>
              </div>
            )}
          </div>
        ) : (
          <button
            onClick={openAuthModal}
            className="px-4 py-2 bg-red-600 text-white font-semibold rounded hover:bg-red-700 transition-colors"
          >
            Đăng nhập
          </button>
        )}
      </div>
    </div>
  );
}

Header.propTypes = {
  onSearch: PropTypes.func,
};

export default Header;