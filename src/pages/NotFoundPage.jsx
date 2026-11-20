import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';
import { Button } from '../components/Button';
import { useLanguage } from '../hooks/useLanguage';

export function NotFoundPage() {
  const { t } = useLanguage();

  return (
    <div className="py-20 sm:py-24 max-w-md mx-auto text-center px-4">
      <div className="text-5xl sm:text-6xl font-black text-[#159a87] mb-2">404</div>
      <h2 className="text-xl sm:text-2xl font-bold text-[#123b5d]">{t('notFoundTitle')}</h2>
      <p className="text-xs sm:text-sm text-[#607586] mt-2 mb-6">
        {t('notFoundDesc')}
      </p>
      <Link to="/">
        <Button variant="primary" size="md" icon={Home}>
          {t('backHome')}
        </Button>
      </Link>
    </div>
  );
}
