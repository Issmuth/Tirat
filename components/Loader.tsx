import React from 'react';

interface LoaderProps {
  message?: string;
  fullScreen?: boolean;
}

export function Loader({ message = 'Loading...', fullScreen = false }: LoaderProps) {
  const content = (
    <div className="relative flex flex-col items-center justify-center animate-in fade-in zoom-in duration-500">
      <div className="absolute inset-0 bg-primary/20 blur-2xl rounded-full animate-pulse shadow-[0_0_40px_rgba(var(--color-primary),0.3)]"></div>
      <div className="relative w-14 h-14 border-[5px] border-primary/10 border-t-primary rounded-full animate-spin mb-6 shadow-lg"></div>
      <div className="font-headline font-extrabold text-primary tracking-[0.2em] uppercase text-xs animate-pulse bg-primary/5 px-4 py-2 rounded-full border border-primary/10">
        {message}
      </div>
    </div>
  );

  if (fullScreen) {
    return (
      <main className="ml-64 flex-1 p-12 bg-surface min-h-screen flex flex-col items-center justify-center">
        {content}
      </main>
    );
  }

  return (
    <div className="w-full flex flex-col items-center justify-center py-24">
      {content}
    </div>
  );
}
