'use client';
import {useEffect,useState} from 'react';
import {Moon,Sun} from 'lucide-react';
export default function ThemeToggle(){
 const [theme,setTheme]=useState<'dark'|'light'>('dark');
 useEffect(()=>{setTheme(document.documentElement.dataset.theme==='light'?'light':'dark')},[]);
 const toggle=()=>{const next=theme==='dark'?'light':'dark';document.documentElement.dataset.theme=next;try{localStorage.setItem('think-theme',next)}catch{}setTheme(next)};
 return <button type="button" className="theme-toggle" aria-label={theme==='dark'?'Switch to light mode':'Switch to dark mode'} title={theme==='dark'?'Light mode':'Dark mode'} onClick={toggle}>{theme==='dark'?<Sun size={15}/>:<Moon size={15}/>}</button>;
}
