import ReactLoading, { ReactLoading as Named } from 'react-loading';
import { createRoot } from 'react-dom/client';
import { createElement } from 'react';

if (ReactLoading == null || ReactLoading !== Named) {
  throw new Error('default and named exports must be the same component');
}

createRoot(document.getElementById('root')).render(
  createElement(ReactLoading, {
    type: 'spin',
    color: '#000',
    height: 32,
    width: 32,
  }),
);
