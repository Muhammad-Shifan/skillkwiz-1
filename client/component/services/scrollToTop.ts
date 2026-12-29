export function scrollToTop(): void {
  if (typeof window === 'undefined') return;
  const doScroll = () => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  };
  doScroll();
  if (typeof window.requestAnimationFrame === 'function') {
    window.requestAnimationFrame(doScroll);
  }
}
