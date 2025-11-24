import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col bg-stone-50 selection:bg-banana-200">
      <main className="flex-grow">
        {children}
      </main>
      <footer className="py-6 text-center text-stone-400 text-sm">
        <p>Powered by Google Gemini 2.5 Flash & Flash Image (Nano Banana)</p>
      </footer>
    </div>
  );
};