import { useEffect, useState } from "react";

// Sadə hash router: əlavə paket tələb etmir, Vercel-də də problemsiz işləyir.
// Ünvanlar belə görünür: /#/dersler, /#/kabinet
function currentPath() {
  const h = window.location.hash.replace(/^#/, "").split("?")[0];
  return h || "/";
}

// Ünvandakı ?a=b hissəsini oxuyur, məs. #/yaris?c=...
export function getQuery(name) {
  const q = window.location.hash.split("?")[1] ?? "";
  return new URLSearchParams(q).get(name);
}

export function useRoute() {
  // Bütün hash saxlanılır ki, yalnız ?sorğu hissəsi dəyişəndə də səhifə yenilənsin
  const [hash, setHash] = useState(() => window.location.hash);
  const path = currentPath();
  useEffect(() => {
    const onChange = () => {
      setHash(window.location.hash);
      window.scrollTo({ top: 0 });
    };
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return hash !== undefined ? path : "/";
}

export function Link({ to, children, ...props }) {
  return (
    <a href={`#${to}`} {...props}>
      {children}
    </a>
  );
}

export function navigate(to) {
  window.location.hash = to;
}
