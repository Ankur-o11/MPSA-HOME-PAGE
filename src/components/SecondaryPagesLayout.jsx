import React from 'react';
import { Outlet } from 'react-router-dom';
import '../styles/pages.css';
import '../styles/faculty.css';
import '../styles/gallery.css';

export default function SecondaryPagesLayout() {
  return <Outlet />;
}
