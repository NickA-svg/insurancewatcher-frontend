import React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClient, QueryClientProvider } from "react-query";
// import { ReactQueryDevtools } from "react-query/devtools";
import './index.css';
import App from './App';
import { pageKey, preload } from './pages';
import { infoPageFor } from './infoPages';
import { weekPageFor } from './weeks';
import { analysisPageFor } from './analysis';
import reportWebVitals from './reportWebVitals';


const root = ReactDOM.createRoot(document.getElementById('root'));
const queryClient = new QueryClient();

// load this page's code first, so the prerendered HTML stays up until the page can render in full
const path = window.location.pathname;
preload(pageKey(path, !!(infoPageFor(path) || weekPageFor(path) || analysisPageFor(path)))).catch(() => {}).finally(() => {
  root.render(
    <React.StrictMode>
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    </React.StrictMode>
  );
});

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
