import { createRoot, hydrateRoot } from 'react-dom/client';
import { App } from './App';
import './styles/base.css';
import './styles/site.css';
import './styles/components.css';
import './styles/pages.css';
import './styles/discover.css';
import './styles/home-scenes.css';
import './styles/responsive.css';
import './styles/page-backdrops.css';
import './styles/operations.css';
import './styles/languages.css';
import './styles/review.css';
import './styles/media-fit.css';

const root = document.getElementById('root')!;
// Preserve pre-rendered content and image requests during the first paint.
const query = new URLSearchParams(location.search);
const personalised = ['safari','destination','activity','stay','interest','style','month','travelers','payment','token'].some(key => query.has(key));
const privateWorkflow = /^\/(?:staff|proposal)(?:\/|$)/.test(location.pathname);
if (root.hasChildNodes() && !personalised && !privateWorkflow) hydrateRoot(root, <App language="en" search="" />);
else createRoot(root).render(<App />);

import './styles/brief.css';

import './styles/readiness.css';
import './styles/visual-guide.css';

import './styles/photo-preview.css';

import './styles/home-video-header.css';
