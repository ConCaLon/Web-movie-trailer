import React from 'react';

const About = ({ onNavigate }) => {
  return (
    <div className="pt-[100px] p-8 text-white">
      <div className="max-w-4xl mx-auto bg-gray-900 p-8 rounded">
        <div className="mb-4">
          <button onClick={() => onNavigate && onNavigate('home')} className="text-sm text-red-600 hover:underline">← Quay về trang chủ</button>
        </div>
        <h2 className="text-3xl font-bold mb-4">Về chúng tôi</h2>
        <p className="mb-4">
          Đây là một ứng dụng demo trình chiếu trailer phim, cung cấp danh sách phim hot,
          đề cử và chức năng tìm kiếm. Mục tiêu là tạo trải nghiệm xem trailer mượt mà
          và dễ sử dụng.
        </p>
        <p>
          Dự án sử dụng The Movie Database (TMDB) để lấy dữ liệu phim. 
        </p>
      </div>
    </div>
  );
};

export default About;
