import type { Metadata } from 'next';

import NewsletterConfirmationStudy from '@components/newsletter-confirmation/newsletter-confirmation-study';
import {
    ConfirmationSearchParams,
    resolveConfirmationFixture
} from '@components/newsletter-confirmation/resolve-confirmation-fixture';

export const metadata: Metadata = {
    title: 'Newsletter confirmation | Cloud City',
    description: 'Bounded local synthetic study for the Cloud City newsletter confirmation experience.'
};

const NewsletterConfirmationPage = async ({
    searchParams
}: {
    searchParams: Promise<ConfirmationSearchParams>;
}) => {
    const params = await searchParams;
    const fixture = resolveConfirmationFixture(params);

    return <NewsletterConfirmationStudy fixture={fixture} />;
};

export default NewsletterConfirmationPage;
