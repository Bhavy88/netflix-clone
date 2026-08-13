import React from 'react';

const NetflixLogo = ({ className = "h-8 md:h-10" }) => {
  return (
    <svg
      className={`${className} cursor-pointer fill-current text-red-600 transition-transform duration-200 hover:scale-105`}
      viewBox="0 0 111 30"
      aria-label="Netflix Logo"
    >
      <path d="M105.062 14.28L111 30h-5.938l-3.323-9.539h-7.677L90.739 30h-5.677l5.938-15.72L85.2 0h5.831l3.215 9.108H101.9L105.115 0h5.831l-5.884 14.28zM93.308 15.015l2.492-7.154 2.446 7.154h-4.938zM78.6 30H73.2V0h5.4v30zm-11.838 0h-5.4V0h5.4v30zM57.692 4.985H50.8v7.538h6.185v4.985H50.8V30h-5.4V0h12.292v4.985zm-22.384 0h-6.893v7.538h6.185v4.985h-6.185V30h-5.4V0h12.293v4.985zM22.062 4.985h-6.185V30h-5.4V4.985H4.292V0h17.77v4.985zM0 30V0h5.4v25.015h6.6V30H0z" />
    </svg>
  );
};

export default NetflixLogo;
