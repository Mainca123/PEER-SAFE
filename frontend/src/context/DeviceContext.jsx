import React, { createContext, useContext, useEffect, useState } from 'react';

const MOBILE_UA_REGEX =
  /Android|webOS|iPhone|iPod|BlackBerry|IEMobile|Opera Mini|Mobile Safari/i;

function computeDeviceState() {
  if (typeof window === 'undefined') {
    return {
      mode: 'desktop',
      isMobile: false,
      isDesktop: true,
      isTouch: false,
      width: 1280
    };
  }

  const width = window.innerWidth || document.documentElement?.clientWidth || 1280;
  const isCoarsePointer = Boolean(window.matchMedia?.('(pointer: coarse)')?.matches);
  const hasNoHover = Boolean(window.matchMedia?.('(hover: none)')?.matches);
  const isMobileUA =
    Boolean(navigator.userAgentData?.mobile) || MOBILE_UA_REGEX.test(navigator.userAgent || '');

  // Multi-signal automatic classification:
  // 1. Narrow viewports (< 1024px) always use the Mobile layout (bottom tabbar, single-column flow)
  // 2. Mobile phones in landscape (mobile UA + width < 1200px) stay in Mobile layout
  // 3. Touch-only devices without fine pointer (< 1100px) stay in Mobile layout
  // 4. Otherwise use Desktop layout (left sidebar + fluid multi-column workspace)
  const isMobile =
    width < 1024 ||
    (isMobileUA && width < 1200) ||
    (isCoarsePointer && hasNoHover && width < 1100);

  return {
    mode: isMobile ? 'mobile' : 'desktop',
    isMobile,
    isDesktop: !isMobile,
    isTouch: isCoarsePointer || 'ontouchstart' in window,
    width
  };
}

const DeviceContext = createContext(computeDeviceState());

export function DeviceProvider({ children }) {
  const [device, setDevice] = useState(computeDeviceState);

  useEffect(() => {
    const sync = () => {
      const next = computeDeviceState();
      document.documentElement.dataset.device = next.mode;
      setDevice((prev) =>
        prev.mode === next.mode &&
        prev.isTouch === next.isTouch &&
        Math.abs(prev.width - next.width) < 16
          ? prev
          : next
      );
    };

    sync();
    window.addEventListener('resize', sync);
    window.addEventListener('orientationchange', sync);

    const coarseQuery = window.matchMedia?.('(pointer: coarse)');
    if (coarseQuery?.addEventListener) {
      coarseQuery.addEventListener('change', sync);
    }

    return () => {
      window.removeEventListener('resize', sync);
      window.removeEventListener('orientationchange', sync);
      if (coarseQuery?.removeEventListener) {
        coarseQuery.removeEventListener('change', sync);
      }
    };
  }, []);

  return <DeviceContext.Provider value={device}>{children}</DeviceContext.Provider>;
}

export function useDeviceMode() {
  return useContext(DeviceContext);
}
