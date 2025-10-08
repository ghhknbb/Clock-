
import React from 'react';

const SettingsIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-1.007 1.11-1.226.55-.22 1.156-.22 1.706 0 .55.22 1.02.684 1.11 1.226M12 21.75V19.5M12 4.5V2.25m-3 14.25h-1.5M16.5 18.75h-1.5m-6.75-11.25h-1.5M16.5 7.5h-1.5M3 12h1.5M21 12h-1.5m-15.75 4.5l-1.06-1.06M20.25 5.25l-1.06 1.06M5.25 5.25l1.06 1.06M18.19 18.19l1.06 1.06M12 16.5a4.5 4.5 0 110-9 4.5 4.5 0 010 9z" />
  </svg>
);

export default SettingsIcon;
