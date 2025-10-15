import Link from 'next/link';
import Image from 'next/image';

export default function Footer() {
  return (
    <footer className="text-sm  bg-background-primary">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 gap-y-10">
          {/* Main content */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* Logo column */}
            <div>
              <Link href="/" className="hover:opacity-80 transition-opacity flex items-center">
                <Image
                  src="/kofi-plain.svg"
                  alt="Kofi Finance"
                  width={30}
                  height={30}
                  className="mr-2"
                />
              </Link>
            </div>

            {/* App column */}
            <div>
              <h3 className="text-white mb-4">App</h3>
              <ul className="grid gap-y-3">
                <li>
                  <Link href="/mint" className="hover:text-white transition-colors">
                    Mint
                  </Link>
                </li>
                <li>
                  <Link href="/stake" className="hover:text-white transition-colors">
                    Stake
                  </Link>
                </li>
              </ul>
            </div>

            {/* Social Media column */}
            <div>
              <h3 className="text-white mb-4">Social Media</h3>
              <ul className="grid gap-y-3">
                <li>
                  <a
                    href="https://x.com/kofi_finance"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors text-text-secondary"
                  >
                    Twitter
                  </a>
                </li>
                <li>
                  <a
                    href="https://discord.kofi.finance"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors text-text-secondary"
                  >
                    Discord
                  </a>
                </li>
              </ul>
            </div>

            {/* Resources column */}
            <div>
              <h3 className="text-white mb-4">Resources</h3>
              <ul className="grid gap-y-3">
                <li>
                  <a
                    href="https://docs.kofi.finance"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors text-text-secondary"
                  >
                    Documentation
                  </a>
                </li>
                <li>
                  <a
                    href="https://github.com/kofifinance"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors text-text-secondary"
                  >
                    Github
                  </a>
                </li>
                <li>
                  <Link
                    href="/terms"
                    className="hover:text-white transition-colors text-text-secondary"
                  >
                    Terms of use
                  </Link>
                </li>
                <li>
                  <Link
                    href="/disclaimer"
                    className="hover:text-white transition-colors text-text-secondary"
                  >
                    Disclaimer
                  </Link>
                </li>
                <li>
                  <Link
                    href="/privacy"
                    className="hover:text-white transition-colors text-text-secondary"
                  >
                    Privacy Policy
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Audits section */}
          <div className="pt-6 ">
            <h3 className="text-white mb-4">Audited by</h3>
            <div className="flex gap-6 items-center">
              <a
                href="https://github.com/KofiFinance/audits/blob/main/Kofi%20Finance%20-%20Ottersec%20Audit%20Report.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:opacity-80 transition-opacity flex items-center"
              >
                <Image
                  src="/ottersec-logo.svg"
                  alt="Ottersec Audit Report"
                  width={120}
                  height={32}
                  className="object-contain h-8 w-auto"
                />
              </a>
              <a
                href="https://github.com/KofiFinance/audits/blob/main/Kofi%20Finance%20-%20Zenith%20Audit%20Report.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:opacity-80 transition-opacity flex items-center"
              >
                <Image
                  src="/zenith-logo.png"
                  alt="Zenith Audit Report"
                  width={120}
                  height={32}
                  className="object-contain h-8 w-auto"
                />
              </a>
            </div>
          </div>

          {/* Copyright */}
          <div className="pt-6 border-t border-white/10">
            <span className="text-text-secondary text-xs">
              © {new Date().getFullYear()} Kofi Finance - All rights reserved
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
