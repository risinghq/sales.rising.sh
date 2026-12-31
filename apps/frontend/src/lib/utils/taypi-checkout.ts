/** TAYPI's checkout.js v2, as its documentation describes it. */
type TaypiCheckout = {
  publicKey: string;
  open(options: {
    sessionToken: string;
    onSuccess?: () => void;
    onExpired?: () => void;
    onClose?: () => void;
    onError?: (error: unknown) => void;
  }): void;
};

const loaded = () => (window as { Taypi?: TaypiCheckout }).Taypi;

/** Loads the checkout once; a failed load can be tried again. */
export function loadTaypi(src: string): Promise<TaypiCheckout> {
  const ready = loaded();
  if (ready) return Promise.resolve(ready);

  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.onload = () => {
      const taypi = loaded();
      if (taypi) resolve(taypi);
      else reject(new Error("checkout.js loaded without Taypi"));
    };
    script.onerror = () => reject(new Error("checkout.js did not load"));
    document.head.appendChild(script);
  });
}
