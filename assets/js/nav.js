// Active nav link highlighting
document.addEventListener('DOMContentLoaded', function() {
  const path = window.location.pathname;
  document.querySelectorAll('.nav-links a').forEach(link => {
    if (link.href && path.includes(link.getAttribute('href'))) {
      link.classList.add('active');
    }
  });
});
