/**
 * Kết nối an toàn số Frontend Runtime Configuration
 *
 * - Khi triển khai tách riêng Frontend (Vercel / Netlify / Cloudflare Pages) và Backend (Render / Railway):
 *   Thay giá trị PEERSAFE_API_BASE bên dưới bằng URL Backend của bạn, ví dụ:
 *   window.PEERSAFE_API_BASE = 'https://ketnoiantoanso.onrender.com';
 *
 * - Khi chạy cùng một máy chủ (Backend phục vụ luôn Frontend hoặc qua reverse proxy):
 *   Để rỗng '' (mặc định).
 */
(function () {
  const params = new URLSearchParams(window.location.search);
  const queryApi = params.get('api');
  if (queryApi) {
    sessionStorage.setItem('peersafe_api_base', queryApi.replace(/\/+$/, ''));
  }

  const configuredBase = (
    window.PEERSAFE_API_BASE ||
    sessionStorage.getItem('peersafe_api_base') ||
    ''
  ).replace(/\/+$/, '');

  window.PEERSAFE_API_BASE = configuredBase;

  if (configuredBase) {
    const origFetch = window.fetch.bind(window);
    window.fetch = function (input, init) {
      if (typeof input === 'string' && input.startsWith('/api/')) {
        return origFetch(configuredBase + input, init);
      }
      return origFetch(input, init);
    };
  }
})();
