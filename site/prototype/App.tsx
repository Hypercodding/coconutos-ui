'use client';
import { Account, Ask, Home, Invoices, Project, Projects, Support, Thread } from './portal';
import { Pay, Quote, Review, Sign, SignIn } from './public';
import { ProtoProvider } from './store';

function screen(route: string) {
  const [path] = route.split('?');
  const [a = '', b = ''] = path.replace(/^\//, '').split('/');
  switch (a) {
    case '': return <Home />;
    case 'projects': return <Projects />;
    case 'project': return <Project />;
    case 'invoices': return <Invoices />;
    case 'support': return <Support />;
    case 'thread': return <Thread resolved={b === 'resolved'} />;
    case 'ask': return <Ask />;
    case 'account': return <Account />;
    case 'pay': return <Pay state={b as never} />;
    case 'quote': return <Quote state={b as never} />;
    case 'sign': return <Sign state={b as never} />;
    case 'review': return <Review state={b as never} />;
    case 'signin': return <SignIn state={b as never} />;
    case 'expired': return <SignIn state="expired" />;
    default: return <Home />;
  }
}

/** The clickable client portal. Every screen is a hash route, e.g. /prototype#/pay/failed. */
export default function PrototypeApp() {
  return <ProtoProvider>{(route) => <div key={route}>{screen(route)}</div>}</ProtoProvider>;
}
