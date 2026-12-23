// The two drawings that move: the chameleon waving hello, and the window it sleeps in at night. Each moves for a few
// seconds when it comes into view, and again under the pointer (home.css).
import * as React from 'react';
import { say } from '../words';
import day from './day.png';
import night from './night.png';
import { Art } from './Art';
import zzz from './zzz.png';

/** Marks an element while it is in view. */
function useSeen() {
  const ref = React.useRef<HTMLDivElement>(null);
  const [seen, setSeen] = React.useState(false);
  React.useEffect(() => {
    const watch = new IntersectionObserver(([e]) => setSeen(e!.isIntersecting), { threshold: 0.8 });
    watch.observe(ref.current!);
    return () => watch.disconnect();
  }, []);
  return { ref, 'data-seen': seen || undefined };
}

/** The globe turned to where the language is spoken, and the chameleon saying hello in it. */
export function Hello({ language, brand }: { language: string; brand: string }) {
  return <div className="site-hello" dir="ltr">
    <Art name={`globe-${language}`} brand="sky" />
    <div {...useSeen()} className="site-hello__wave">
      <div className="site-hello__says"><span className="sr-only" dir="auto">{say('Hello!')}</span><Art name={`hello-${language}`} brand={brand} /></div>
      <Art name="wave" brand={brand} /><Art name="waveIn" brand={brand} /><Art name="waveOut" brand={brand} />
    </div>
  </div>;
}

/** The window: a plant by day, and at night the lamp is on and the chameleon sleeps on the sill. */
export function Window({ dark, brand }: { dark: boolean; brand: string }) {
  return <div {...useSeen()} className="site-window" dir="ltr" aria-hidden="true">
    <img src={dark ? night : day} alt="" />
    {dark && <><Art name="asleep" brand={brand} /><i style={{ backgroundImage: `url(${zzz})` }} /></>}
  </div>;
}
