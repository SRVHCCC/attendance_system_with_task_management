// src/components/Layout.js
import React from 'react';
import Header from './Header';
import Footer from './Footer';
import './Header.css'; // optional styling

const Layout = ({ children }) => {
  return (
    <div className="layout">
      {/* Header */}
      <Header />

      {/* Main content */}
      <main className="layout-content">
        {children}
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default Layout;
