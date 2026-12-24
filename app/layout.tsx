import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'Think — Campus predictions', description: 'The campus prediction playground. Predict project evaluations with virtual coins.' };
export default function RootLayout({children}:{children:React.ReactNode}) {return <html lang="en"><body>{children}</body></html>}
