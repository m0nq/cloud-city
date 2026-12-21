import type { Metadata } from 'next';

import NewsletterConfirmationStudy from '@components/newsletter-confirmation/newsletter-confirmation-study';
import {
    ConfirmationSearchParams,
    resolveConfirmationFixture
} from '@components/newsletter-confirmation/resolve-confirmation-fixture';

export const metadata: Metadata = {
    title: 'Newsletter confirmation | Cloud City',
    description: 'Find information about confirming your Cloud City newsletter subscription.'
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
