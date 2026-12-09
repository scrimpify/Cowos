import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { BrandStyle, TestRibbon, ToastHost } from './lib';
import { Spaces } from './pages/Home';
import { Root } from './pages/Landing';
import { ProductPage } from './pages/Product';
import { PickTime } from './pages/PickTime';
import { Seats } from './pages/Seats';
import { CheckoutSummary, Verify, PayPage } from './pages/Checkout';
import { Confirmed } from './pages/Confirmed';
import { PassPage } from './pages/Pass';
import { BookingsList, BookingDetail } from './pages/Bookings';
import { Invoices } from './pages/Invoices';
import { Profile } from './pages/Profile';
import { Tour, RequestToBook } from './pages/Tour';
import { DoorCheckin } from './pages/DoorCheckin';

export function App() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return (
    <ToastHost>
      <BrandStyle />
      <div className="app">
        <TestRibbon />
        <Routes>
          <Route path="/" element={<Root />} />
          <Route path="/spaces" element={<Spaces />} />
          <Route path="/p/:id" element={<ProductPage />} />
          <Route path="/p/:id/times" element={<PickTime />} />
          <Route path="/p/:id/seat" element={<Seats />} />
          <Route path="/p/:id/request" element={<RequestToBook />} />
          <Route path="/checkout" element={<CheckoutSummary />} />
          <Route path="/checkout/verify" element={<Verify />} />
          <Route path="/checkout/:ref" element={<PayPage />} />
          <Route path="/confirmed/:ref" element={<Confirmed />} />
          <Route path="/pass/:ref" element={<PassPage />} />
          <Route path="/bookings" element={<BookingsList />} />
          <Route path="/bookings/:id" element={<BookingDetail />} />
          <Route path="/invoices" element={<Invoices />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/signin" element={<Verify signInOnly />} />
          <Route path="/tour" element={<Tour />} />
          <Route path="/checkin/:locId" element={<DoorCheckin />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </ToastHost>
  );
}
