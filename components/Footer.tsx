import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-neutral-950 text-neutral-400 py-20 px-6 border-t border-neutral-900">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
        <div className="space-y-4">
          <h3 className="text-white font-serif text-2xl">CINE</h3>
          <p className="text-sm leading-relaxed max-w-xs">
            A curated streaming platform for the modern cinephile. 
            Discover, watch, and explore the art of film.
          </p>
        </div>

        <div className="space-y-4">
          <h4 className="text-white text-sm font-medium uppercase tracking-wider">Explore</h4>
          <ul className="space-y-2 text-sm">
            <li><Link href="/films" className="hover:text-white transition-colors">Films</Link></li>
            <li><Link href="/tv" className="hover:text-white transition-colors">TV Series</Link></li>
            <li><Link href="/collections" className="hover:text-white transition-colors">Collections</Link></li>
            <li><Link href="/journal" className="hover:text-white transition-colors">Journal</Link></li>
          </ul>
        </div>

        <div className="space-y-4">
          <h4 className="text-white text-sm font-medium uppercase tracking-wider">Company</h4>
          <ul className="space-y-2 text-sm">
            <li><Link href="/about" className="hover:text-white transition-colors">About Us</Link></li>
            <li><Link href="/careers" className="hover:text-white transition-colors">Careers</Link></li>
            <li><Link href="/press" className="hover:text-white transition-colors">Press</Link></li>
            <li><Link href="/contact" className="hover:text-white transition-colors">Contact</Link></li>
          </ul>
        </div>

        <div className="space-y-4">
          <h4 className="text-white text-sm font-medium uppercase tracking-wider">Legal</h4>
          <ul className="space-y-2 text-sm">
            <li><Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
            <li><Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link></li>
            <li><Link href="/cookies" className="hover:text-white transition-colors">Cookie Policy</Link></li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto mt-20 pt-8 border-t border-neutral-900 flex justify-between items-center text-xs">
        <p>&copy; {new Date().getFullYear()} CINE Platform. All rights reserved.</p>
        <div className="flex gap-4">
          <a href="#" className="hover:text-white transition-colors">Twitter</a>
          <a href="#" className="hover:text-white transition-colors">Instagram</a>
          <a href="#" className="hover:text-white transition-colors">Letterboxd</a>
        </div>
      </div>
    </footer>
  );
}
