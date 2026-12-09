import { Routes, Route, useLocation, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import { useEffect, Suspense, lazy } from "react";
import './App.css';
import MyFooter from './components/MyFooter';
import DashboardLayout from "./components/DashboardLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import { ToastContainer } from 'react-toastify';

import 'react-toastify/dist/ReactToastify.css';
import { Intercom } from '@intercom/messenger-js-sdk';
import MobileStickyBtn from "./components/MobileStickyBtn";
import { useAuth } from "./context/AuthContext";
import { httpsCallable } from "firebase/functions";
import { functions } from "./firebase";
import PageLoader from './components/common/PageLoader';
import { routeLoaders, schedulePublicRoutePrefetch } from './utils/routePrefetch';

// Lazy Load Pages (public routes share cached loaders for background idle prefetching)
const LandingPage = lazy(routeLoaders["/"]);
const AboutPage = lazy(routeLoaders["/about"]);
const Working = lazy(routeLoaders["/working"]);
const AndesAssured = lazy(routeLoaders["/andes-assured"]);
const TermsAndConditions = lazy(() => import("./pages/TermsAndConditions"));
const PrivacyPolicy = lazy(() => import("./pages/privacypolicy"));
const DownloadPage = lazy(routeLoaders["/download"]);
const NewServicePage = lazy(routeLoaders["/services"]);
const Dashboard = lazy(() => import("./pages/Dashboard"));
const MyOrders = lazy(() => import("./pages/MyOrders"));
const WalletPage = lazy(() => import("./pages/WalletPage"));
const OffersReferralsPage = lazy(() => import("./pages/OffersReferralsPage"));
const SubscriptionsPage = lazy(() => import("./pages/SubscriptionsPage"));
const HostelOrdersPage = lazy(() => import("./pages/HostelOrdersPage"));
const ComplaintsPage = lazy(() => import("./pages/ComplaintsPage"));
const Profile = lazy(() => import("./pages/Profile"));
const SignUp = lazy(() => import("./pages/SignUp"));
const Login = lazy(() => import("./pages/Login"));
const OrderPlacement = lazy(() => import("./pages/OrderPlacement"));
const OrderConfirmation = lazy(() => import("./pages/OrderConfirmation"));
const NotFound = lazy(() => import("./pages/NotFound"));
const ContactUs = lazy(routeLoaders["/contact"]);
const Calculator = lazy(() => import("./pages/Calculator"));
const TeamOrderSummary = lazy(() => import("./pages/TeamOrderSummary"));

function App() {
  const location = useLocation();
  const { currentUser } = useAuth();

  // Always snap to the top of the page on route navigation (prevents landing mid-page)
  useEffect(() => {
    if (location.hash) {
      const target = document.querySelector(location.hash);
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [location.pathname, location.search, location.hash]);

  // Gently prefetch public marketing pages during idle time so switching nav tabs never stutters
  useEffect(() => {
    if (location.pathname.startsWith('/dashboard')) return undefined;
    return schedulePublicRoutePrefetch(location.pathname);
  }, []);

  useEffect(() => {
    let isMounted = true;

    if (currentUser) {
      const bootIntercomSecurely = async () => {
        try {
          const generateIntercomHash = httpsCallable(functions, 'generateIntercomHash');
          const result = await generateIntercomHash();

          if (isMounted) {
            Intercom({
              app_id: 'p0z99uur',
              name: currentUser.displayName || currentUser.fullName || currentUser.name || "Andes User",
              email: currentUser.email,
              user_id: currentUser.uid || currentUser.id,
              intercom_user_jwt: result.data.intercom_user_jwt,
            });
          }
        } catch (err) {
          console.error("Failed to generate Intercom Identity Verification Hash:", err);
          if (isMounted) {
            Intercom({ app_id: 'p0z99uur' });
          }
        }
      };

      bootIntercomSecurely();
    } else {
      Intercom({
        app_id: 'p0z99uur',
      });
    }

    return () => {
      isMounted = false;
    };
  }, [currentUser]);

  const toastPortal = (
    <ToastContainer
      position="bottom-center"
      autoClose={2600}
      hideProgressBar
      newestOnTop
      closeOnClick
      pauseOnFocusLoss
      draggable
      pauseOnHover
      theme="light"
    />
  );

  if (location.pathname.startsWith('/dashboard')) {
    return (
      <>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Dashboard />} />
              <Route path="orders" element={<MyOrders />} />
              <Route path="wallet" element={<WalletPage />} />
              <Route path="offers" element={<OffersReferralsPage />} />
              <Route path="subscriptions" element={<SubscriptionsPage />} />
              <Route path="hostel" element={<HostelOrdersPage />} />
              <Route path="complaints" element={<ComplaintsPage />} />
              <Route path="profile" element={<Profile />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Route>
          </Routes>
        </Suspense>
        {toastPortal}
      </>
    );
  }

  if (location.pathname === '/cococalculator') {
    return (
      <>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/cococalculator" element={<Calculator />} />
          </Routes>
        </Suspense>
        {toastPortal}
      </>
    );
  }

  if (location.pathname === '/team/order-summary') {
    return (
      <>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route
              path="/team/order-summary"
              element={
                <ProtectedRoute>
                  <TeamOrderSummary />
                </ProtectedRoute>
              }
            />
          </Routes>
        </Suspense>
        {toastPortal}
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="flex flex-col min-h-screen">
        <div className="flex-grow">
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/working" element={<Working />} />
              <Route path="/andes-assured" element={<AndesAssured />} />
              <Route path="/other" element={<TermsAndConditions />} />
              <Route path="/privacypolicy" element={<PrivacyPolicy />} />
              <Route path="/download" element={<DownloadPage />} />
              <Route path="/services" element={<NewServicePage />} />
              <Route path="/contact" element={<ContactUs />} />
              <Route path="/cococalculator" element={<Calculator />} />

              {/* Public Auth & Checkout Routes */}
              <Route path="/signup" element={<SignUp />} />
              <Route path="/login" element={<Login />} />
              <Route path="/order" element={<OrderPlacement />} />
              <Route path="/order-confirmation" element={<OrderConfirmation />} />

              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </div>
        <MyFooter />
      </div>

      {toastPortal}
      <MobileStickyBtn />
    </>
  );
}

export default App;
