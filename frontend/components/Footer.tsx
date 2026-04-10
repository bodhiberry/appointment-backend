import { FaPhoneAlt, FaWhatsapp, FaFacebookMessenger, FaViber } from 'react-icons/fa';

export default function Footer() {
  const phone = process.env.NEXT_PUBLIC_CONTACT_PHONE || '+1234567890';
  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '1234567890';
  const messenger = process.env.NEXT_PUBLIC_MESSENGER_LINK || 'https://m.me/yourid';
  const viber = process.env.NEXT_PUBLIC_VIBER_NUMBER || '1234567890';

  const ctaItems = [
    { label: 'Call', icon: <FaPhoneAlt size={20} />, href: `tel:${phone}`, color: 'text-slate-900' },
    { label: 'WhatsApp', icon: <FaWhatsapp size={20} />, href: `https://wa.me/${whatsapp}`, color: 'text-[#25D366]' },
    { label: 'Messenger', icon: <FaFacebookMessenger size={20} />, href: messenger, color: 'text-[#0084FF]' },
    { label: 'Viber', icon: <FaViber size={20} />, href: `viber://chat?number=%2B${viber}`, color: 'text-[#7360f2]' },
  ];

  return (
    <footer className="border-t border-slate-200/80 bg-white">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-6 sm:px-6 lg:px-8">
        <p className="text-xs font-medium text-slate-500">
          Available on call and chat channels
        </p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {ctaItems.map((item) => (
          <a
            key={item.label}
            href={item.href}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:text-slate-900"
            title={item.label}
          >
            <div className={item.color}>
              {item.icon}
            </div>
            <span>{item.label}</span>
          </a>
        ))}
        </div>
      </div>
    </footer>
  );
}
