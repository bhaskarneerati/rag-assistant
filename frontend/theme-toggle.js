(function () {
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
  }

  // Initial theme application to prevent flash
  const savedTheme = localStorage.getItem('theme') || 'light';
  applyTheme(savedTheme);

  document.addEventListener('DOMContentLoaded', () => {
    // Sync theme across tabs and iframes
    window.addEventListener('storage', (e) => {
      if (e.key === 'theme' && e.newValue) {
        applyTheme(e.newValue);
      }
    });

    // Only inject the toggle button if it's the top window
    // This avoids double buttons when pages are embedded in iframes (like the dashboard demo view)
    if (window.self === window.top) {
      if (!document.querySelector('.theme-toggle-btn')) {
        const toggleBtn = document.createElement('button');
        toggleBtn.className = 'theme-toggle-btn';
        toggleBtn.setAttribute('aria-label', 'Toggle theme');
        toggleBtn.innerHTML = `
          <svg class="moon-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
          </svg>
          <svg class="sun-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="5"></circle>
            <line x1="12" y1="1" x2="12" y2="3"></line>
            <line x1="12" y1="21" x2="12" y2="23"></line>
            <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
            <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
            <line x1="1" y1="12" x2="3" y2="12"></line>
            <line x1="21" y1="12" x2="23" y2="12"></line>
            <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
            <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
          </svg>
        `;

        document.body.appendChild(toggleBtn);

        toggleBtn.addEventListener('click', () => {
          const currentTheme = document.documentElement.getAttribute('data-theme');
          const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

          applyTheme(newTheme);
          localStorage.setItem('theme', newTheme);

          // Manually trigger storage event for the same window's iframes
          // though modern browsers might not need this for same-origin iframes, 
          // but it ensures sync across the same page's frames.
          window.dispatchEvent(new StorageEvent('storage', {
            key: 'theme',
            newValue: newTheme
          }));
        });
      }
    }
  });
})();
