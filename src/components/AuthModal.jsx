import React, { useState, useContext } from 'react';
import Modal from 'react-modal';
import { AuthContext } from '../context/AuthContext';

Modal.setAppElement('#root');

const AuthModal = () => {
  const { isAuthModalOpen, closeAuthModal, login, register } = useContext(AuthContext);
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
    setSuccess('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (isLogin) {
      // Login
      if (!formData.email || !formData.password) {
        setError('Vui lòng điền đầy đủ thông tin');
        return;
      }

      const result = login(formData.email, formData.password);
      if (result.success) {
        setSuccess(result.message);
        setTimeout(() => {
          closeAuthModal();
          resetForm();
        }, 1000);
      } else {
        setError(result.message);
      }
    } else {
      // Register
      if (!formData.name || !formData.email || !formData.password || !formData.confirmPassword) {
        setError('Vui lòng điền đầy đủ thông tin');
        return;
      }

      if (formData.password !== formData.confirmPassword) {
        setError('Mật khẩu xác nhận không khớp');
        return;
      }

      if (formData.password.length < 6) {
        setError('Mật khẩu phải có ít nhất 6 ký tự');
        return;
      }

      const result = register({
        name: formData.name,
        email: formData.email,
        password: formData.password
      });

      if (result.success) {
        setSuccess(result.message);
        setTimeout(() => {
          closeAuthModal();
          resetForm();
        }, 1000);
      } else {
        setError(result.message);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      password: '',
      confirmPassword: ''
    });
    setError('');
    setSuccess('');
  };

  const switchMode = () => {
    setIsLogin(!isLogin);
    resetForm();
  };

  const handleClose = () => {
    closeAuthModal();
    resetForm();
  };

  return (
    <Modal
      isOpen={isAuthModalOpen}
      onRequestClose={handleClose}
      style={{
        overlay: {
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.75)',
          zIndex: 9999,
        },
        content: {
          position: 'absolute',
          top: '50%',
          left: '50%',
          right: 'auto',
          bottom: 'auto',
          marginRight: '-50%',
          transform: 'translate(-50%, -50%)',
          background: '#1a1a1a',
          border: '1px solid #333',
          borderRadius: '8px',
          padding: '0',
          maxWidth: '450px',
          width: '90%',
        },
      }}
      contentLabel="Auth Modal"
    >
      <div className="p-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-white">
            {isLogin ? 'Đăng Nhập' : 'Đăng Ký'}
          </h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-white text-2xl"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-white mb-2">Họ và tên</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full p-3 bg-gray-800 text-white border border-gray-600 rounded focus:outline-none focus:border-red-600"
                placeholder="Nhập họ và tên"
              />
            </div>
          )}

          <div>
            <label className="block text-white mb-2">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full p-3 bg-gray-800 text-white border border-gray-600 rounded focus:outline-none focus:border-red-600"
              placeholder="Nhập email"
            />
          </div>

          <div>
            <label className="block text-white mb-2">Mật khẩu</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="w-full p-3 bg-gray-800 text-white border border-gray-600 rounded focus:outline-none focus:border-red-600"
              placeholder="Nhập mật khẩu"
            />
          </div>

          {!isLogin && (
            <div>
              <label className="block text-white mb-2">Xác nhận mật khẩu</label>
              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                className="w-full p-3 bg-gray-800 text-white border border-gray-600 rounded focus:outline-none focus:border-red-600"
                placeholder="Nhập lại mật khẩu"
              />
            </div>
          )}

          {error && (
            <div className="bg-red-600/20 border border-red-600 text-red-400 p-3 rounded">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-green-600/20 border border-green-600 text-green-400 p-3 rounded">
              {success}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3 bg-red-600 text-white font-bold rounded hover:bg-red-700 transition-colors"
          >
            {isLogin ? 'Đăng Nhập' : 'Đăng Ký'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-gray-400">
            {isLogin ? 'Chưa có tài khoản?' : 'Đã có tài khoản?'}{' '}
            <button
              onClick={switchMode}
              className="text-red-600 hover:text-red-500 font-semibold"
            >
              {isLogin ? 'Đăng ký ngay' : 'Đăng nhập'}
            </button>
          </p>
        </div>
      </div>
    </Modal>
  );
};

export default AuthModal;