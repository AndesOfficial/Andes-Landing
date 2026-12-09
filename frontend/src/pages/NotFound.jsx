import React from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FaArrowRight } from 'react-icons/fa';

const NotFound = () => {
  return (
    <div className="min-h-[82vh] flex items-center justify-center bg-[#F6F4EF] px-4 sm:px-6 lg:px-8 pt-24 pb-16 font-sans text-[#081B33]">
      <Helmet>
        <title>404 - Page Not Found | Andes Laundry</title>
        <meta
          name="description"
          content="Sorry, the page you are looking for does not exist on Andes Laundry."
        />
      </Helmet>

      <div className="max-w-md w-full text-center bg-white rounded-3xl border border-[#E5E1D8] p-8 sm:p-10 shadow-soft space-y-5">
        <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#0A6FD8]">
          Error 404
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#081B33] tracking-[-0.03em]">
          Page not found
        </h1>
        <p className="text-sm sm:text-base text-[#526071] leading-relaxed">
          We couldn&apos;t find the page you were looking for. Head back home or browse our live Pune laundry rates.
        </p>
        <div className="pt-2 flex flex-col sm:flex-row justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#0A6FD8] hover:bg-[#0859B0] text-white text-sm font-semibold transition-colors"
          >
            <span>Go home</span>
            <FaArrowRight size={11} />
          </Link>
          <Link
            to="/services"
            className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-[#F6F4EF] hover:bg-[#EAE5DB] border border-[#E5E1D8] text-[#081B33] text-sm font-semibold transition-colors"
          >
            Browse services
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
