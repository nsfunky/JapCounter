import { Heart } from 'lucide-react';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="app-footer">
      <p>
        © {new Date().getFullYear()}. Built with{' '}
        <Heart size={14} className="footer-heart" fill="#ef4444" color="#ef4444" />{' '}
        by Nishant
      </p>
    </footer>
  );
}
