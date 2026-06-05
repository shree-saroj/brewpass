// Google Identity Services loader (for buttons)
(function() {
  const po = document.createElement('script'); 
  po.type = 'text/javascript'; po.async = true;
  po.src = 'https://accounts.google.com/gsi/client';
  const s = document.getElementsByTagName('script')[0]; 
  s.parentNode?.insertBefore(po, s);
})();

