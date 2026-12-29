import { useEffect, useRef } from 'react';
import { keepPlace } from './lib/scroll';
import { Ask } from './sections/Ask';
import { Faq, Finale, Footer } from './sections/Finale';
import { Evening, Games } from './sections/Games';
import { Header, Hero } from './sections/Hero';
import { HostSection } from './sections/Host';
import { Journey } from './sections/Journey';
import { Shots } from './sections/Shots';

export function App({ onReady }: { onReady(): void }) {
  // the sections' own effects run before this one, so by now every picture is in the queue
  const told = useRef(false);
  useEffect(() => {
    if (told.current) return;
    told.current = true;
    onReady();
  }, [onReady]);
  useEffect(keepPlace, []);
  return (
    <>
      <a href="#how" className="skip">
        К содержанию
      </a>
      <Header />
      <main>
        <Hero />
        <Journey />
        <Ask />
        <Games />
        <Evening />
        <HostSection />
        <Shots />
        <Finale />
        <Faq />
      </main>
      <Footer />
    </>
  );
}
