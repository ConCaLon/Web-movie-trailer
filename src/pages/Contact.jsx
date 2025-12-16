import React, { useState } from 'react';

const Contact = ({ onNavigate }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus(null);
    if (!name || !email || !message) {
      setStatus({ ok: false, msg: 'Vui lòng điền đầy đủ thông tin.' });
      return;
    }

    try {
      const res = await fetch('http://localhost:4000/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message }),
      });
      const json = await res.json();
      if (res.ok) {
        setStatus({ ok: true, msg: json.message || 'Gửi thành công.' });
        setName('');
        setEmail('');
        setMessage('');
      } else {
        setStatus({ ok: false, msg: json.error || 'Có lỗi xảy ra.' });
      }
    } catch (err) {
      setStatus({ ok: false, msg: 'Không thể kết nối tới server.' });
    }
  };

  return (
    <div className="pt-[100px] p-8 text-white">
      <div className="max-w-3xl mx-auto bg-gray-900 p-8 rounded">
        <div className="mb-4">
          <button onClick={() => onNavigate && onNavigate('home')} className="text-sm text-red-600 hover:underline">← Quay về trang chủ</button>
        </div>
        <h2 className="text-2xl font-bold mb-4">Liên hệ</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm">Tên</label>
            <input className="w-full p-2 rounded bg-black text-white border" value={name} onChange={(e)=>setName(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm">Email</label>
            <input className="w-full p-2 rounded bg-black text-white border" value={email} onChange={(e)=>setEmail(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm">Tin nhắn</label>
            <textarea className="w-full p-2 rounded bg-black text-white border" rows={6} value={message} onChange={(e)=>setMessage(e.target.value)} />
          </div>
          <div>
            <button className="px-4 py-2 bg-red-600 rounded" type="submit">Gửi</button>
          </div>
          {status && (
            <p className={status.ok ? 'text-green-400' : 'text-red-400'}>{status.msg}</p>
          )}
        </form>
      </div>
    </div>
  );
};

export default Contact;
