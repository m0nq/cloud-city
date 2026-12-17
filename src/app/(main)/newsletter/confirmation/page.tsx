import type { Metadata } from 'next';

import NewsletterConfirmationStudy, {
    ConfirmationFixtureKey
} from '@components/newsletter-confirmation/newsletter-confirmation-study';

export const metadata: Metadata = {
    title: 'Newsletter confirmation | Cloud City',
    description: 'Bounded local synthetic study for the Cloud City newsletter confirmation experience.'
};

const isFixtureKey = (value: string | undefined): value is ConfirmationFixtureKey =>
    value === 'confirmed' || value === 'unknown' || value === 'invalid';

const NewsletterConfirmationPage = async ({
    searchParams
}: {
    searchParams: Promise<{ state?: string | string[] }>;
}) => {
    const params = await searchParams;
    const requestedState = Array.isArray(params.state) ? params.state[0] : params.state;
    const fixture: ConfirmationFixtureKey = isFixtureKey(requestedState) ? requestedState : 'unknown';

    return <NewsletterConfirmationStudy fixture={fixture} />;
};

export default NewsletterConfirmationPage;
