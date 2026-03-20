import React, { useState, useEffect, useMemo } from 'react';
import { ThemeProvider, CssBaseline } from '@mui/material';
import {
  Box,
  Container,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  Grid,
  Paper,
  Alert,
  Avatar,
  Divider
} from '@mui/material';

import { motion } from 'framer-motion';
import {
  Security as SecurityIcon,
  ArrowBack as ArrowBackIcon
} from '@mui/icons-material';

import { getTheme } from './theme';
import Layout from './components/Layout';
import DashboardWidgets from './components/DashboardWidgets';

import ChatService from './services/ChatService';
import TransferService from './services/TransferService';
import AccountService from './services/AccountService';
import VoiceService from './services/VoiceService';
import StatementService from './services/StatementService';
import BillPaymentService from './services/BillPaymentService';
import CardManagementService from './services/CardManagementService';
import ChequeBookService from './services/ChequeBookService';
import LoanService from './services/LoanService';
import QueueManagementService from './services/QueueManagementService';

import AgentLogin from './pages/AgentLogin';
import AgentDashboard from './pages/AgentDashboard';
import FaceAuth from './components/FaceAuth';

function App() {
  const [darkMode, setDarkMode] = useState(false);
  const theme = useMemo(() => getTheme(darkMode), [darkMode]);

  const [currentRoute, setCurrentRoute] = useState(window.location.hash.replace('#/', '') || '');

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#/', '') || '';
      setCurrentRoute(hash);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const [authStep, setAuthStep] = useState('login');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [currentService, setCurrentService] = useState(null);

  const handleLogin = (e) => {
    e.preventDefault();
    alert("Demo OTP: 123456");
    setAuthStep('otp');
  };

  const handleOtpVerify = (e) => {
    e.preventDefault();
    setAuthStep('biometric');
  };

  const isLoggedIn = authStep === 'authenticated';

  const renderContent = () => {
    switch (currentRoute) {
      case 'agent-login':
        return <AgentLogin />;
      case 'agent-dashboard':
        return <AgentDashboard />;
      default:
        return renderCustomerApp();
    }
  };

  const renderCustomerApp = () => (
    <>
      {authStep === 'login' && (
        <Container maxWidth="sm" sx={{ mt: 8 }}>
          <Paper sx={{ p: 4 }}>
            <Typography variant="h4">Login</Typography>
            <form onSubmit={handleLogin}>
              <TextField fullWidth label="Email" value={email} onChange={(e) => setEmail(e.target.value)} sx={{ mb: 2 }} />
              <TextField fullWidth label="Password" type="password" sx={{ mb: 2 }} />
              <Button type="submit" variant="contained" fullWidth>Login</Button>
            </form>
          </Paper>
        </Container>
      )}

      {authStep === 'otp' && (
        <Container maxWidth="sm" sx={{ mt: 8 }}>
          <Paper sx={{ p: 4 }}>
            <Typography variant="h4">OTP</Typography>
            <form onSubmit={handleOtpVerify}>
              <TextField fullWidth label="Enter OTP" value={otp} onChange={(e) => setOtp(e.target.value)} sx={{ mb: 2 }} />
              <Button type="submit" variant="contained" fullWidth>Verify</Button>
            </form>
          </Paper>
        </Container>
      )}

      {authStep === 'biometric' && (
        <Container maxWidth="sm" sx={{ mt: 8 }}>
          <FaceAuth onSuccess={() => setAuthStep('authenticated')} />
        </Container>
      )}

      {isLoggedIn && (
        <Box>
          {currentService ? (
            <>
              <Button startIcon={<ArrowBackIcon />} onClick={() => setCurrentService(null)}>
                Back
              </Button>

              {currentService === 'chat' && <ChatService email={email} />}
              {currentService === 'transfer' && <TransferService />}
              {currentService === 'account' && <AccountService />}
              {currentService === 'voice' && <VoiceService />}
              {currentService === 'statement' && <StatementService />}
              {currentService === 'bill-pay' && <BillPaymentService />}
              {currentService === 'card' && <CardManagementService />}
              {currentService === 'cheque' && <ChequeBookService />}
              {currentService === 'loan' && <LoanService />}
              {currentService === 'queue' && <QueueManagementService />}
            </>
          ) : (
            <DashboardWidgets onServiceClick={setCurrentService} />
          )}
        </Box>
      )}
    </>
  );

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {isLoggedIn ? (
        <Layout>
          {renderContent()}
        </Layout>
      ) : (
        renderContent()
      )}
    </ThemeProvider>
  );
}

export default App;