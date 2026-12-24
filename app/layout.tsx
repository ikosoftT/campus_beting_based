import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'Think — Campus predictions', description: 'The campus prediction playground. Predict project evaluations with virtual dollars.' };
export default function RootLayout({children}:{children:React.ReactNode}) {return <html lang="en" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{__html:"try{if(localStorage.getItem('think-theme')==='light')document.documentElement.dataset.theme='light'}catch{}"}}/></head><body>{children}</body></html>}
