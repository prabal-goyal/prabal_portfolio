import { useEffect, useState } from 'react';

const CHARACTER_DELAY_MS = 35;

export function Typewriter({ text }: { text: string }) {
  const [length, setLength] = useState(0);
  const done = length >= text.length;

  useEffect(() => {
    const timer = setInterval(() => {
      setLength((current) => {
        if (current >= text.length) {
          clearInterval(timer);
          return current;
        }
        return current + 1;
      });
    }, CHARACTER_DELAY_MS);
    return () => clearInterval(timer);
  }, [text]);

  return (
    <span>
      <span aria-hidden="true">{text.slice(0, length)}</span>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className={`ml-px text-accent ${done ? 'opacity-0' : 'animate-[blink_0.8s_infinite]'}`}>
        |
      </span>
    </span>
  );
}
