import React from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import { AppBar, Toolbar, Typography, Container, Box, Button } from '@mui/material';

const App: React.FC = () => {
  return (
    <div className="App">
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            FHIR to ONEISS Transformer
          </Typography>
          <Box>
            <Button color="inherit" component={Link} to="/">Dashboard</Button>
            <Button color="inherit" component={Link} to="/jobs">Jobs</Button>
            <Button color="inherit" component={Link} to="/fhir-browser">FHIR Browser</Button>
            <Button color="inherit" component={Link} to="/config">Configuration</Button>
          </Box>
        </Toolbar>
      </AppBar>
      
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/jobs" element={<JobsList />} />
          <Route path="/jobs/:id" element={<JobDetails />} />
          <Route path="/fhir-browser" element={<FhirBrowser />} />
          <Route path="/config" element={<Configuration />} />
        </Routes>
      </Container>
    </div>
  );
};

// Placeholder components - these would be implemented in actual files
const Dashboard: React.FC = () => {
  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Dashboard
      </Typography>
      <Typography variant="body1">
        Welcome to the FHIR to ONEISS transformation service.
      </Typography>
    </Box>
  );
};

const JobsList: React.FC = () => {
  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Job List
      </Typography>
      <Typography variant="body1">
        This page will list all transformation jobs.
      </Typography>
    </Box>
  );
};

const JobDetails: React.FC = () => {
  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Job Details
      </Typography>
      <Typography variant="body1">
        This page will show details for a specific transformation job.
      </Typography>
    </Box>
  );
};

const FhirBrowser: React.FC = () => {
  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        FHIR Browser
      </Typography>
      <Typography variant="body1">
        This page will allow browsing FHIR resources.
      </Typography>
    </Box>
  );
};

const Configuration: React.FC = () => {
  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Configuration
      </Typography>
      <Typography variant="body1">
        This page will allow managing application configuration.
      </Typography>
    </Box>
  );
};

export default App;