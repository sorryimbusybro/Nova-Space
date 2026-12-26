import React from 'react';

interface BrandAppIconProps {
  iconKey?: string;
  monogram: string;
  accentHex: string;
  name: string;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_MAP = {
  sm: 'h-9 w-9 rounded-[10px]',
  md: 'h-14 w-14 rounded-[15px]',
  lg: 'h-16 w-16 rounded-[18px]',
};

/**
 * Renders crisp, offline-safe full-color app icons matching familiar Android/Google
 * launcher iconography, with a clean typographic monogram fallback for custom URLs.
 */
export const BrandAppIcon: React.FC<BrandAppIconProps> = ({
  iconKey,
  monogram,
  accentHex,
  name,
  size = 'md',
}) => {
  const box = SIZE_MAP[size];

  const renderGlyph = (): React.ReactNode => {
    switch (iconKey) {
      case 'playstore':
        return (
          <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
            <rect width="64" height="64" rx="16" fill="#FFFFFF" />
            <path d="M18 14.5c-.6.6-1 1.6-1 2.9v29.2c0 1.3.4 2.3 1 2.9l.2.1 16.4-16.4v-.4L18.2 14.4l-.2.1z" fill="#32BBFF" />
            <path d="M40.1 38.7l-5.5-5.5v-.4l5.5-5.5.1.1 6.5 3.7c1.9 1.1 1.9 2.8 0 3.8l-6.5 3.7-.1.1z" fill="#FFCE00" />
            <path d="M40.2 38.6L34.6 33 18 49.5c.6.7 1.6.7 2.8.1l19.4-11z" fill="#F04438" />
            <path d="M40.2 27.4l-19.4-11c-1.2-.7-2.2-.6-2.8.1L34.6 33l5.6-5.6z" fill="#00F076" />
          </svg>
        );

      case 'youtube':
        return (
          <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
            <rect width="64" height="64" rx="16" fill="#FFFFFF" />
            <rect x="10" y="17" width="44" height="30" rx="9" fill="#FF0000" />
            <path d="M27.5 25.5L39.5 32l-12 6.5V25.5z" fill="#FFFFFF" />
          </svg>
        );

      case 'gmail':
        return (
          <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
            <rect width="64" height="64" rx="16" fill="#FFFFFF" />
            <path d="M13 21.5V44c0 1.7 1.3 3 3 3h6V28.5l10 7.5 10-7.5V47h6c1.7 0 3-1.3 3-3V21.5c0-3.3-3.8-5.1-6.4-3.1L32 28 19.4 18.4c-2.6-2-6.4-.2-6.4 3.1z" fill="#EA4335" />
            <path d="M13 21.5V44c0 1.7 1.3 3 3 3h6V28.5L13 21.5z" fill="#4285F4" />
            <path d="M51 21.5V44c0 1.7-1.3 3-3 3h-6V28.5l9-7z" fill="#34A853" />
            <path d="M42 28.5l9-7v-1c0-2.6-2.9-4.1-5-2.5L42 21v7.5z" fill="#FBBC04" />
          </svg>
        );

      case 'maps':
        return (
          <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
            <rect width="64" height="64" rx="16" fill="#FFFFFF" />
            <path d="M32 13c-8.3 0-15 6.6-15 14.8 0 11 15 23.2 15 23.2s15-12.2 15-23.2C47 19.6 40.3 13 32 13z" fill="#34A853" />
            <path d="M32 13c-8.3 0-15 6.6-15 14.8 0 3.7 1.5 7.4 3.8 10.9L32 27.8V13z" fill="#EA4335" />
            <path d="M32 13v14.8l11.2 10.9c2.3-3.5 3.8-7.2 3.8-10.9C47 19.6 40.3 13 32 13z" fill="#4285F4" />
            <path d="M20.8 38.7C24.2 44 29 48.6 32 51c3-2.4 7.8-7 11.2-12.3L32 27.8 20.8 38.7z" fill="#FBBC04" />
            <circle cx="32" cy="27.5" r="6.2" fill="#FFFFFF" />
          </svg>
        );

      case 'drive':
        return (
          <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
            <rect width="64" height="64" rx="16" fill="#FFFFFF" />
            <path d="M25 16h14l13 22H38L25 16z" fill="#FBBC04" />
            <path d="M12 38l7 11 13-22-7-11L12 38z" fill="#0F9D58" />
            <path d="M19 49h26l7-11H26l-7 11z" fill="#4285F4" />
          </svg>
        );

      case 'docs':
        return (
          <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
            <rect width="64" height="64" rx="16" fill="#FFFFFF" />
            <path d="M19 12h18l10 10v28a3 3 0 0 1-3 3H19a3 3 0 0 1-3-3V15a3 3 0 0 1 3-3z" fill="#4285F4" />
            <path d="M37 12l10 10H39a2 2 0 0 1-2-2v-8z" fill="#A1C2FA" />
            <rect x="23" y="30" width="18" height="3" rx="1.5" fill="#FFFFFF" />
            <rect x="23" y="36.5" width="18" height="3" rx="1.5" fill="#FFFFFF" />
            <rect x="23" y="43" width="12" height="3" rx="1.5" fill="#FFFFFF" />
          </svg>
        );

      case 'sheets':
        return (
          <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
            <rect width="64" height="64" rx="16" fill="#FFFFFF" />
            <path d="M19 12h18l10 10v28a3 3 0 0 1-3 3H19a3 3 0 0 1-3-3V15a3 3 0 0 1 3-3z" fill="#0F9D58" />
            <path d="M37 12l10 10H39a2 2 0 0 1-2-2v-8z" fill="#87CEAC" />
            <rect x="22" y="29" width="20" height="16" rx="2" fill="none" stroke="#FFFFFF" strokeWidth="2.6" />
            <line x1="22" y1="35" x2="42" y2="35" stroke="#FFFFFF" strokeWidth="2.2" />
            <line x1="22" y1="40" x2="42" y2="40" stroke="#FFFFFF" strokeWidth="2.2" />
            <line x1="30" y1="29" x2="30" y2="45" stroke="#FFFFFF" strokeWidth="2.2" />
          </svg>
        );

      case 'calendar':
        return (
          <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
            <rect width="64" height="64" rx="16" fill="#FFFFFF" />
            <rect x="14" y="14" width="36" height="36" rx="6" fill="#4285F4" />
            <rect x="21" y="22" width="22" height="21" rx="2.5" fill="#FFFFFF" />
            <path d="M50 42l-8 8h8v-8z" fill="#34A853" />
            <path d="M42 14h8v10h-8V14z" fill="#1967D2" />
            <path d="M14 42h8v8h-8v-8z" fill="#FBBC04" />
            <text x="32" y="38.5" textAnchor="middle" fill="#1967D2" fontSize="15" fontWeight="700" fontFamily="sans-serif">
              26
            </text>
          </svg>
        );

      case 'photos':
        return (
          <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
            <rect width="64" height="64" rx="16" fill="#FFFFFF" />
            <path d="M32 32V13c5.5 0 10 4.2 10 9.5S37.5 32 32 32z" fill="#FBBC04" />
            <path d="M32 32h19c0 5.5-4.2 10-9.5 10S32 37.5 32 32z" fill="#EA4335" />
            <path d="M32 32v19c-5.5 0-10-4.2-10-9.5S26.5 32 32 32z" fill="#4285F4" />
            <path d="M32 32H13c0-5.5 4.2-10 9.5-10S32 26.5 32 32z" fill="#34A853" />
          </svg>
        );

      case 'meet':
        return (
          <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
            <rect width="64" height="64" rx="16" fill="#FFFFFF" />
            <rect x="13" y="21" width="27" height="22" rx="4" fill="#00AC47" />
            <path d="M40 27.5l10-7v23l-10-7v-9z" fill="#00AC47" />
            <path d="M13 21h14v11H13V21z" fill="#0066DA" />
            <path d="M27 21h13v11H27V21z" fill="#FFBA00" />
            <path d="M13 32h14v11H13V32z" fill="#2684FC" />
          </svg>
        );

      case 'translate':
        return (
          <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
            <rect width="64" height="64" rx="16" fill="#FFFFFF" />
            <rect x="26" y="22" width="26" height="28" rx="4" fill="#DADCE0" />
            <text x="39" y="42" textAnchor="middle" fill="#5F6368" fontSize="18" fontWeight="700" fontFamily="sans-serif">
              文
            </text>
            <rect x="12" y="14" width="26" height="28" rx="4" fill="#4285F4" />
            <text x="25" y="34.5" textAnchor="middle" fill="#FFFFFF" fontSize="17" fontWeight="700" fontFamily="sans-serif">
              G
            </text>
          </svg>
        );

      case 'keep':
        return (
          <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
            <rect width="64" height="64" rx="16" fill="#FBBC04" />
            <path d="M32 16c-6.6 0-12 5.4-12 12 0 4.5 2.5 8.4 6.2 10.4V42h11.6v-3.6c3.7-2 6.2-5.9 6.2-10.4 0-6.6-5.4-12-12-12z" fill="#FFFFFF" />
            <rect x="26.5" y="44.5" width="11" height="4" rx="2" fill="#FFFFFF" />
          </svg>
        );

      case 'whatsapp':
        return (
          <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
            <rect width="64" height="64" rx="16" fill="#25D366" />
            <path d="M32 14c-9.9 0-18 8-18 17.8 0 3.2.8 6.3 2.5 9L14 50l9.5-2.5c2.6 1.4 5.5 2.2 8.5 2.2 9.9 0 18-8 18-17.9C50 22 41.9 14 32 14z" fill="#FFFFFF" />
            <path d="M32 18c-7.7 0-14 6.2-14 13.8 0 2.7.8 5.2 2.2 7.4l.4.6-1.4 5.2 5.4-1.4.6.4c2.1 1.2 4.4 1.9 6.8 1.9 7.7 0 14-6.2 14-13.9C46 24.2 39.7 18 32 18z" fill="#25D366" />
            <path d="M26.5 24.5c-.5-.5-1-.5-1.5-.5s-1.2.4-1.7 1c-.6.7-1.2 1.8-1.2 3.3 0 2.2 1.6 4.4 2.3 5.2.9 1.2 3.4 4.8 7.5 6.4 3.4 1.4 4.3 1.2 5.2 1 .9-.2 2.6-1.1 3-2.2.4-1 .4-1.9.3-2.1-.1-.2-.5-.4-1.1-.7l-3.1-1.5c-.5-.2-.9-.3-1.3.3l-1.2 1.5c-.3.3-.6.4-1.1.1-1.4-.7-2.9-1.7-4.1-3.3-.5-.7-.1-1 .2-1.3l.8-1c.3-.3.3-.6.2-1l-1.3-3.2c-.3-.7-.7-.9-1.2-.9z" fill="#FFFFFF" />
          </svg>
        );

      case 'telegram':
        return (
          <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
            <rect width="64" height="64" rx="16" fill="#26A5E4" />
            <path d="M47 18.5L14.5 31c-2.2.9-2.2 2.1-.4 2.6l8.3 2.6 19.3-12.2c.9-.6 1.7-.3 1 .4L27.1 38.6l-.6 8.5c.9 0 1.3-.4 1.7-.9l4.1-4 8.5 6.3c1.6.9 2.7.4 3.1-1.5l5.6-26.2c.6-2.3-.9-3.3-2.5-2.3z" fill="#FFFFFF" />
          </svg>
        );

      case 'discord':
        return (
          <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
            <rect width="64" height="64" rx="16" fill="#5865F2" />
            <path d="M44.3 21.8c-2.6-1.2-5.4-2.1-8.3-2.6-.4.6-.8 1.5-1.1 2.2-3.1-.5-6.2-.5-9.2 0-.3-.7-.7-1.6-1.1-2.2-2.9.5-5.7 1.4-8.3 2.6-5.2 7.8-6.6 15.4-5.9 22.9 3.5 2.6 6.8 4.1 10.1 5.1.8-1.1 1.6-2.3 2.2-3.6-1.2-.5-2.4-1-3.4-1.7.3-.2.6-.4.8-.7 6.6 3.1 13.8 3.1 20.4 0 .3.2.5.5.8.7-1.1.7-2.2 1.2-3.4 1.7.6 1.3 1.4 2.5 2.2 3.6 3.3-1 6.7-2.6 10.1-5.1.8-8.7-1.4-16.2-5.9-22.9zM26 39.2c-2 0-3.6-1.8-3.6-4s1.6-4 3.6-4 3.6 1.8 3.6 4-1.6 4-3.6 4zm12 0c-2 0-3.6-1.8-3.6-4s1.6-4 3.6-4 3.6 1.8 3.6 4-1.6 4-3.6 4z" fill="#FFFFFF" />
          </svg>
        );

      case 'roblox':
        return (
          <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
            <rect width="64" height="64" rx="16" fill="#2B59FF" />
            <g transform="rotate(14 32 32)">
              <rect x="17" y="17" width="30" height="30" rx="4" fill="#FFFFFF" />
              <rect x="27.5" y="27.5" width="9" height="9" rx="1.5" fill="#2B59FF" />
            </g>
          </svg>
        );

      case 'linkedin':
        return (
          <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
            <rect width="64" height="64" rx="16" fill="#0A66C2" />
            <rect x="17" y="26" width="6.5" height="21" rx="1.5" fill="#FFFFFF" />
            <circle cx="20.25" cy="19.5" r="3.8" fill="#FFFFFF" />
            <path d="M29 26h6.2v3c1.2-1.9 3.6-3.4 6.6-3.4 5.1 0 8.2 3.2 8.2 9.1V47h-6.5V35.8c0-2.9-1.2-4.6-3.8-4.6-2.8 0-4.2 1.9-4.2 4.6V47H29V26z" fill="#FFFFFF" />
          </svg>
        );

      case 'slack':
        return (
          <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
            <rect width="64" height="64" rx="16" fill="#FFFFFF" />
            <path d="M23 36a3.5 3.5 0 1 1-3.5-3.5H23V36zm1.8 0a3.5 3.5 0 1 1 7 0v8.5a3.5 3.5 0 1 1-7 0V36z" fill="#E01E5A" />
            <path d="M28.3 23a3.5 3.5 0 1 1 3.5-3.5V23h-3.5zm0 1.8a3.5 3.5 0 1 1 0 7h-8.5a3.5 3.5 0 1 1 0-7h8.5z" fill="#36C5F0" />
            <path d="M41 28.3a3.5 3.5 0 1 1 3.5 3.5H41v-3.5zm-1.8 0a3.5 3.5 0 1 1-7 0v-8.5a3.5 3.5 0 1 1 7 0v8.5z" fill="#2EB67D" />
            <path d="M35.7 41a3.5 3.5 0 1 1-3.5 3.5V41h3.5zm0-1.8a3.5 3.5 0 1 1 0-7h8.5a3.5 3.5 0 1 1 0 7h-8.5z" fill="#ECB22E" />
          </svg>
        );

      case 'spotify':
        return (
          <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
            <rect width="64" height="64" rx="16" fill="#1DB954" />
            <path d="M18 25c9-2.8 19.5-2.1 28 2.2" stroke="#111318" strokeWidth="4.2" strokeLinecap="round" fill="none" />
            <path d="M20 33.5c7.5-2.2 16-1.6 23 1.9" stroke="#111318" strokeWidth="3.8" strokeLinecap="round" fill="none" />
            <path d="M22.5 41.5c6-1.6 12.6-1.2 18 1.6" stroke="#111318" strokeWidth="3.3" strokeLinecap="round" fill="none" />
          </svg>
        );

      case 'instagram':
        return (
          <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
            <defs>
              <linearGradient id="igGrad" x1="0" y1="1" x2="1" y2="0">
                <stop offset="0%" stopColor="#F58529" />
                <stop offset="50%" stopColor="#DD2A7B" />
                <stop offset="100%" stopColor="#515BD4" />
              </linearGradient>
            </defs>
            <rect width="64" height="64" rx="16" fill="url(#igGrad)" />
            <rect x="15" y="15" width="34" height="34" rx="10" fill="none" stroke="#FFFFFF" strokeWidth="3.6" />
            <circle cx="32" cy="32" r="8" fill="none" stroke="#FFFFFF" strokeWidth="3.6" />
            <circle cx="42.5" cy="21.5" r="2.5" fill="#FFFFFF" />
          </svg>
        );

      case 'reddit':
        return (
          <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
            <rect width="64" height="64" rx="16" fill="#FF4500" />
            <circle cx="32" cy="35" r="13.5" fill="#FFFFFF" />
            <circle cx="19" cy="31" r="4" fill="#FFFFFF" />
            <circle cx="45" cy="31" r="4" fill="#FFFFFF" />
            <circle cx="26.5" cy="34" r="2.4" fill="#FF4500" />
            <circle cx="37.5" cy="34" r="2.4" fill="#FF4500" />
            <path d="M26 41c2 2 10 2 12 0" stroke="#FF4500" strokeWidth="2.4" strokeLinecap="round" fill="none" />
            <path d="M32 21.5l3.5-7 7 1.5" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" fill="none" />
            <circle cx="43.5" cy="16.5" r="3" fill="#FFFFFF" />
          </svg>
        );

      case 'x':
        return (
          <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
            <rect width="64" height="64" rx="16" fill="#111318" />
            <path d="M19 17h7.2l8.1 11.4L44.2 17H48L36 30.8 49 47h-7.2L32.8 34.9 22 47h-3.8l12.8-14.6L19 17zm4.9 2.7l19.3 24.6h2.7L26.6 19.7h-2.7z" fill="#FFFFFF" />
          </svg>
        );

      case 'tiktok':
        return (
          <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
            <rect width="64" height="64" rx="16" fill="#0F0F12" />
            <path d="M36 15h5.2c.6 4.4 3.4 7.7 7.8 8.3v5.4c-3 0-5.7-1-7.8-2.6v11.6c0 6.5-5.3 11.8-11.8 11.8S17.6 44.2 17.6 37.7c0-6.2 4.8-11.3 10.9-11.7v5.7c-2.9.4-5.1 2.9-5.1 6 0 3.3 2.7 6 6 6s6-2.7 6-6V15z" fill="#25F4EE" transform="translate(-1.5 -1.2)" />
            <path d="M36 15h5.2c.6 4.4 3.4 7.7 7.8 8.3v5.4c-3 0-5.7-1-7.8-2.6v11.6c0 6.5-5.3 11.8-11.8 11.8S17.6 44.2 17.6 37.7c0-6.2 4.8-11.3 10.9-11.7v5.7c-2.9.4-5.1 2.9-5.1 6 0 3.3 2.7 6 6 6s6-2.7 6-6V15z" fill="#FE2C55" transform="translate(1.5 1.2)" />
            <path d="M36 15h5.2c.6 4.4 3.4 7.7 7.8 8.3v5.4c-3 0-5.7-1-7.8-2.6v11.6c0 6.5-5.3 11.8-11.8 11.8S17.6 44.2 17.6 37.7c0-6.2 4.8-11.3 10.9-11.7v5.7c-2.9.4-5.1 2.9-5.1 6 0 3.3 2.7 6 6 6s6-2.7 6-6V15z" fill="#FFFFFF" />
          </svg>
        );

      case 'snapchat':
        return (
          <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
            <rect width="64" height="64" rx="16" fill="#FFFC00" />
            <path d="M32 15c-6.4 0-11 4.9-11 11.2 0 1.9.3 3.7.4 4.8-.9.4-2.1-.2-2.7-.2-.8 0-1.6.5-1.6 1.4 0 1.1 1.4 1.8 3.2 2.4-.5 2.5-3.2 5.4-6 6.4-.8.3-.7 1.3.1 1.6 1.7.6 3.5.9 5 1.2.4 1.2.9 2.4 2.1 2.4 1.4 0 2.7-.8 5-.8s3.3 1.4 5.5 1.4 3.2-1.4 5.5-1.4 3.6.8 5 .8c1.2 0 1.7-1.2 2.1-2.4 1.5-.3 3.3-.6 5-1.2.8-.3.9-1.3.1-1.6-2.8-1-5.5-3.9-6-6.4 1.8-.6 3.2-1.3 3.2-2.4 0-.9-.8-1.4-1.6-1.4-.6 0-1.8.6-2.7.2.1-1.1.4-2.9.4-4.8C43 19.9 38.4 15 32 15z" fill="#FFFFFF" stroke="#111318" strokeWidth="2.4" strokeLinejoin="round" />
          </svg>
        );

      case 'facebook':
        return (
          <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
            <rect width="64" height="64" rx="16" fill="#1877F2" />
            <path d="M36 52V35h5.8l.9-6.8H36v-4.3c0-2 .6-3.3 3.4-3.3h3.6v-6.1c-.6-.1-2.8-.3-5.2-.3-5.2 0-8.7 3.1-8.7 8.9v5.1h-5.8V35H29v17h7z" fill="#FFFFFF" />
          </svg>
        );

      case 'netflix':
        return (
          <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
            <rect width="64" height="64" rx="16" fill="#111111" />
            <path d="M21 14h7.5v36H21V14zm14.5 0H43v36h-7.5V14z" fill="#B20710" />
            <path d="M21 14h7.5L43 50h-7.5L21 14z" fill="#E50914" />
          </svg>
        );

      case 'chrome':
        return (
          <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
            <rect width="64" height="64" rx="16" fill="#FFFFFF" />
            <circle cx="32" cy="32" r="20" fill="#FBBC04" />
            <path d="M32 12a20 20 0 0 1 17.3 10H32a10 10 0 0 0-8.6 5L14.7 22A20 20 0 0 1 32 12z" fill="#EA4335" />
            <path d="M12 32a20 20 0 0 1 2.7-10l8.7 15a10 10 0 0 0 8.6 5l-8.6 15A20 20 0 0 1 12 32z" fill="#34A853" />
            <circle cx="32" cy="32" r="10.2" fill="#FFFFFF" />
            <circle cx="32" cy="32" r="8" fill="#4285F4" />
          </svg>
        );

      case 'capcut':
        return (
          <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
            <rect width="64" height="64" rx="16" fill="#FFFFFF" />
            <path d="M16 21l32 18v5l-32-18v-5zm0 22l32-18v-5L16 38v5z" fill="#111318" />
            <rect x="14" y="18" width="4" height="28" rx="2" fill="#111318" />
            <rect x="46" y="18" width="4" height="28" rx="2" fill="#111318" />
          </svg>
        );

      case 'aurora':
        return (
          <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
            <rect width="64" height="64" rx="16" fill="#0F172A" />
            <path d="M32 14L49 48H39.5L32 32.5 24.5 48H15L32 14z" fill="#38BDF8" />
            <circle cx="32" cy="44" r="4" fill="#1FB863" />
          </svg>
        );

      case 'newpipe':
        return (
          <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
            <rect width="64" height="64" rx="16" fill="#CD201F" />
            <path d="M23 18l24 14-24 14V18zm5 8.5v11L37.5 32 28 26.5z" fill="#FFFFFF" />
          </svg>
        );

      case 'fdroid':
        return (
          <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
            <rect width="64" height="64" rx="16" fill="#1976D2" />
            <rect x="16" y="21" width="32" height="26" rx="5" fill="#FFFFFF" />
            <circle cx="25" cy="31" r="2.8" fill="#1976D2" />
            <circle cx="39" cy="31" r="2.8" fill="#1976D2" />
            <circle cx="32" cy="40" r="3.5" fill="#0D47A1" />
            <path d="M22 21l-4-6M42 21l4-6" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
          </svg>
        );

      default:
        return (
          <div
            className="flex h-full w-full items-center justify-center font-display font-bold text-white"
            style={{ backgroundColor: accentHex }}
            aria-hidden="true"
          >
            <span className={size === 'sm' ? 'text-xs' : 'text-lg'}>
              {monogram || name.slice(0, 2).toUpperCase()}
            </span>
          </div>
        );
    }
  };

  return (
    <span className={`inline-flex shrink-0 overflow-hidden shadow-sm ${box}`}>
      {renderGlyph()}
    </span>
  );
};
