export default {
  mounted(el, binding) {
    const { src, placeholder, error } = binding.value || {};
    const observerOptions = {
      rootMargin: '200px',
      threshold: 0.1
    };

    el.classList.add('lazy-img');
    el.src = placeholder || 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';

    const loadImage = (src) => {
      const img = new Image();
      img.src = src;
      img.onload = () => {
        el.src = src;
        el.classList.add('loaded');
      };
      img.onerror = () => {
        el.src = error || placeholder;
        el.classList.add('error');
      };
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          loadImage(src);
          observer.unobserve(el);
        }
      });
    }, observerOptions);

    observer.observe(el);
  }
};