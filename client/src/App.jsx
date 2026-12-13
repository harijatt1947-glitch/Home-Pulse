import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import PublicLayout from './components/PublicLayout.jsx';
import BuyerLayout from './components/BuyerLayout.jsx';
import PortalLayout from './components/PortalLayout.jsx';
import RequireRole from './components/RequireRole.jsx';
import { Toasts } from './components/ui.jsx';

// Each group of screens is its own download, so the public site stays light.
const group = (loader) => (name) => lazy(() => loader().then((m) => ({ default: m[name] })));
const pub = group(() => import('./pages/public/index.js'));
const auth = group(() => import('./pages/auth/index.js'));
const buyer = group(() => import('./pages/buyer/index.jsx'));
const agent = group(() => import('./pages/agent/index.js'));
const admin = group(() => import('./pages/admin/index.js'));

const Home = pub('Home');
const Explore = pub('Explore');
const PropertyDetails = pub('PropertyDetails');
const HowItWorks = pub('HowItWorks');
const About = pub('About');
const Contact = pub('Contact');
const Legal = pub('Legal');
const NotFound = pub('NotFound');

const GetStarted = auth('GetStarted');
const Register = auth('Register');
const AgentRegister = auth('AgentRegister');
const VerifyEmail = auth('VerifyEmail');
const EmailVerified = auth('EmailVerified');
const Login = auth('Login');
const ForgotPassword = auth('ForgotPassword');
const ResetPassword = auth('ResetPassword');
const Onboarding = auth('Onboarding');
const VerificationResult = auth('VerificationResult');
const AdminLogin = auth('AdminLogin');
const AdminForgot = auth('AdminForgot');
const AdminCheckInbox = auth('AdminCheckInbox');
const AdminSetPassword = auth('AdminSetPassword');

const BuyerOverview = buyer('Overview');
const SavedProperties = buyer('SavedProperties');
const SavedSearches = buyer('SavedSearches');
const BuyerInquiries = buyer('Inquiries');
const BuyerNotifications = buyer('Notifications');
const BuyerAccount = buyer('Account');

const AgentOverview = agent('Overview');
const MyListings = agent('MyListings');
const ListingDetail = agent('ListingDetail');
const AddProperty = agent('AddProperty');
const AgentInquiries = agent('Inquiries');
const Performance = agent('Performance');
const Profile = agent('Profile');
const VerificationStatus = agent('VerificationStatus');
const AgentSettings = agent('Settings');
const AgentHelp = agent('Help');

const Dashboard = admin('Dashboard');
const AgentVerification = admin('AgentVerification');
const Moderation = admin('Moderation');
const UserManagement = admin('UserManagement');
const Reports = admin('Reports');
const Locations = admin('Locations');
const ClusterConfig = admin('ClusterConfig');
const Analytics = admin('Analytics');
const AuditLogs = admin('AuditLogs');
const AdminSettings = admin('Settings');
const AdminHelp = admin('Help');

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <Suspense fallback={<div className="loading">Loading…</div>}>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route index element={<Home />} />
            <Route path="explore" element={<Explore />} />
            <Route path="property/:id" element={<PropertyDetails />} />
            <Route path="how-it-works" element={<HowItWorks />} />
            <Route path="about" element={<About />} />
            <Route path="contact" element={<Contact />} />
            <Route path="privacy" element={<Legal kind="privacy" />} />
            <Route path="terms" element={<Legal kind="terms" />} />
            <Route path="*" element={<NotFound />} />
          </Route>

          <Route path="get-started" element={<GetStarted />} />
          <Route path="register" element={<Register />} />
          <Route path="register/agent" element={<AgentRegister />} />
          <Route path="verify-email" element={<VerifyEmail />} />
          <Route path="email-verified" element={<EmailVerified />} />
          <Route path="login" element={<Login />} />
          <Route path="forgot-password" element={<ForgotPassword />} />
          <Route path="reset-password" element={<ResetPassword />} />
          <Route path="onboarding" element={<Onboarding />} />
          <Route path="onboarding/:result" element={<VerificationResult />} />
          <Route path="admin/login" element={<AdminLogin />} />
          <Route path="admin/forgot" element={<AdminForgot />} />
          <Route path="admin/check-inbox" element={<AdminCheckInbox />} />
          <Route path="admin/set-password" element={<AdminSetPassword />} />

          <Route path="buyer" element={<RequireRole role="buyer"><BuyerLayout /></RequireRole>}>
            <Route index element={<BuyerOverview />} />
            <Route path="saved" element={<SavedProperties />} />
            <Route path="searches" element={<SavedSearches />} />
            <Route path="inquiries" element={<BuyerInquiries />} />
            <Route path="notifications" element={<BuyerNotifications />} />
            <Route path="account" element={<BuyerAccount />} />
          </Route>

          <Route path="agent" element={<RequireRole role="agent"><PortalLayout key="agent" kind="agent" /></RequireRole>}>
            <Route index element={<AgentOverview />} />
            <Route path="listings" element={<MyListings />} />
            <Route path="listings/:id" element={<ListingDetail />} />
            <Route path="add" element={<AddProperty />} />
            <Route path="inquiries" element={<AgentInquiries />} />
            <Route path="performance" element={<Performance />} />
            <Route path="profile" element={<Profile />} />
            <Route path="verification" element={<VerificationStatus />} />
            <Route path="settings" element={<AgentSettings />} />
            <Route path="help" element={<AgentHelp />} />
          </Route>

          <Route path="admin" element={<RequireRole role="admin"><PortalLayout key="admin" kind="admin" /></RequireRole>}>
            <Route index element={<Dashboard />} />
            <Route path="verification" element={<AgentVerification />} />
            <Route path="listings" element={<Moderation />} />
            <Route path="users" element={<UserManagement />} />
            <Route path="reports" element={<Reports />} />
            <Route path="locations" element={<Locations />} />
            <Route path="clusters" element={<ClusterConfig />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="audit" element={<AuditLogs />} />
            <Route path="settings" element={<AdminSettings />} />
            <Route path="help" element={<AdminHelp />} />
          </Route>
        </Routes>
      </Suspense>
      <Toasts />
    </>
  );
}
