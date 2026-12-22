import Academy from '@/components/academy/academy';

export const dynamic = "force-static";
export const metadata = {
  title: 'Financial literacy for everyone | Monetizable',
  description: 'Explore everyday money, investing and economics with Astra and Charlie through interactive charts, quizzes and daily quests.',
  alternates: { canonical: '/academy' },
  openGraph: { title: 'Financial literacy for everyone | Monetizable', description: 'Explore everyday money, investing and economics with Astra and Charlie through interactive charts, quizzes and daily quests.', url: 'https://getmonetizable.com/academy', siteName: 'Monetizable', type: 'website', images: ['/brand/social-preview.png'] },
  twitter: { card: 'summary_large_image', title: 'Financial literacy for everyone | Monetizable', description: 'Explore everyday money, investing and economics with Astra and Charlie through interactive charts, quizzes and daily quests.', images: ['/brand/social-preview.png'] },
};

export default function AcademyPage() {
  return <Academy signedIn={false} legacyHref="/?market=1#first-prediction" />;
}
