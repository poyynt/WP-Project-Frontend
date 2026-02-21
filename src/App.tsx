import React from 'react';
import logo from './logo.svg';
import './App.css';
import {AuthProvider} from "./authContext";
import Router from "./components/Router";

function App() {
  return (
      <AuthProvider>
        <div className="root">
          <Router />
        </div>
      </AuthProvider>
  );
}

export default App;
