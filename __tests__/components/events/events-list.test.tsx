import { render, screen, waitFor } from '@testing-library/react';
import { EventsList, normalizeEventDetailSlug } from '@/components/events/events-list';
import { getPosts } from '@/utils/api/wp-actions';

jest.mock('@/utils/api/wp-actions', () => ({
    getPosts: jest.fn()
}));

jest.mock('next/link', () => ({
    __esModule: true,
    default: ({ href, children, ...props }: any) => (
        <a href={typeof href === 'string' ? href : String(href)} {...props}>
            {children}
        </a>
    )
}));

const mockGetPosts = getPosts as jest.Mock;

const createEvent = (overrides: Record<string, unknown> = {}) => ({
    post: {
        databaseId: 1,
        uri: 'future-event',
        title: 'Future Event',
        date: '2026-01-10T19:00:00-08:00',
        excerpt: '<p>Future excerpt</p>',
        eventsFields: {
            address: '123 Venue St',
            eventDateTime: '2026-01-10T19:00:00-08:00',
            ticketLink: 'https://tickets.example.com'
        },
        ...overrides
    }
});

describe('EventsList', () => {
    let dateNowSpy: jest.SpyInstance<number, []>;

    beforeEach(() => {
        jest.clearAllMocks();
        dateNowSpy = jest.spyOn(Date, 'now').mockReturnValue(new Date('2026-01-10T12:00:00Z').valueOf());
    });

    afterEach(() => {
        dateNowSpy.mockRestore();
    });

    it.each([
        ['future-event', 'future-event'],
        ['/future-event', 'future-event'],
        ['/future-event/', 'future-event'],
        ['events/future-event', 'future-event'],
        ['/events/future-event/', 'future-event'],
        ['/events/music%2Dblock/', 'music-block'],
        ['/events/music%2dblock/', 'music-block']
    ])('normalizes supported URI %s', (uri, expectedSlug) => {
        expect(normalizeEventDetailSlug(uri)).toBe(expectedSlug);
    });

    it.each([
        '',
        '/',
        '/events/',
        '/events/future-event/details/',
        'https://example.com/future-event',
        '/events/../admin/',
        '/events/%2Fadmin/',
        '/events/foo%2fbar/',
        '/events/%252Fadmin/',
        '/events/%252e%252e%252fadmin/',
        '/events/https%3A%2F%2Fevil.test/',
        '/events/%2568%2574%2574%2570%253A%252F%252Fevil.test/',
        '/events/foo%3Abar/',
        '/events/foo%3Bbar/',
        '/events/%25/',
        '/events/%2/',
        '/events/future-event?redirect=/admin',
        '/events/future-event#details',
        '/events/%E0%A4%A/'
    ])('rejects unsafe or ambiguous URI %s', uri => {
        expect(normalizeEventDetailSlug(uri)).toBeNull();
    });

    it('shows loading skeleton while events are still loading', () => {
        mockGetPosts.mockReturnValue(new Promise(() => undefined));

        const { container } = render(<EventsList />);

        expect(container.querySelector('.animate-pulse')).toBeInTheDocument();
    });

    it('renders only upcoming events', async () => {
        mockGetPosts.mockResolvedValueOnce({
            posts: [
                createEvent({
                    databaseId: 1,
                    uri: 'past-event',
                    title: 'Past Event',
                    eventsFields: {
                        address: 'Old Venue',
                        eventDateTime: '2026-01-08T20:00:00-08:00',
                        ticketLink: 'https://tickets.example.com/past'
                    }
                }),
                createEvent({
                    databaseId: 2,
                    uri: '/future-event/',
                    title: 'Future Event',
                    eventsFields: {
                        address: 'New Venue',
                        eventDateTime: '2026-01-10T20:00:00-08:00',
                        ticketLink: 'https://tickets.example.com/future'
                    }
                })
            ]
        });

        render(<EventsList />);

        expect(await screen.findByText('Future Event')).toBeInTheDocument();
        expect(screen.queryByText('Past Event')).not.toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Tickets' })).toHaveAttribute(
            'href',
            'https://tickets.example.com/future'
        );
        expect(screen.getByRole('link', { name: /Future Event/i })).toHaveAttribute('href', '/events/future-event');
    });

    it('orders upcoming events by event occurrence date and time', async () => {
        mockGetPosts.mockResolvedValueOnce({
            posts: [
                createEvent({
                    databaseId: 1,
                    uri: '/later-event/',
                    title: 'Later Event',
                    date: '2026-01-20T09:00:00-08:00',
                    eventsFields: {
                        address: 'Later Venue',
                        eventDateTime: '2026-01-12T20:00:00-08:00',
                        ticketLink: 'https://tickets.example.com/later'
                    }
                }),
                createEvent({
                    databaseId: 2,
                    uri: '/earlier-event/',
                    title: 'Earlier Event',
                    date: '2026-01-05T09:00:00-08:00',
                    eventsFields: {
                        address: 'Earlier Venue',
                        eventDateTime: '2026-01-11T20:00:00-08:00',
                        ticketLink: 'https://tickets.example.com/earlier'
                    }
                })
            ]
        });

        render(<EventsList />);

        expect(await screen.findByText('Earlier Event')).toBeInTheDocument();
        expect(screen.getAllByRole('heading', { level: 4 }).map(heading => heading.textContent)).toEqual([
            'Earlier Event',
            'Later Event'
        ]);
    });

    it('preserves source order for identical occurrence timestamps', async () => {
        mockGetPosts.mockResolvedValueOnce({
            posts: [
                createEvent({
                    databaseId: 1,
                    title: 'First Event',
                    eventsFields: {
                        eventDateTime: '2026-01-11T20:00:00-08:00'
                    }
                }),
                createEvent({
                    databaseId: 2,
                    title: 'Second Event',
                    eventsFields: {
                        eventDateTime: '2026-01-11T20:00:00-08:00'
                    }
                })
            ]
        });

        render(<EventsList />);

        expect(await screen.findByText('First Event')).toBeInTheDocument();
        expect(screen.getAllByRole('heading', { level: 4 }).map(heading => heading.textContent)).toEqual([
            'First Event',
            'Second Event'
        ]);
    });

    it('excludes missing and invalid occurrence dates without hiding valid events', async () => {
        mockGetPosts.mockResolvedValueOnce({
            posts: [
                createEvent({
                    databaseId: 1,
                    title: 'Missing Date Event',
                    eventsFields: { address: 'Venue', ticketLink: '' }
                }),
                createEvent({
                    databaseId: 2,
                    title: 'Invalid Date Event',
                    eventsFields: { address: 'Venue', eventDateTime: 'not-a-date', ticketLink: '' }
                }),
                createEvent({
                    databaseId: 3,
                    title: 'Valid Date Event',
                    eventsFields: { address: 'Venue', eventDateTime: '2026-01-11T20:00:00-08:00', ticketLink: '' }
                })
            ]
        });

        render(<EventsList />);

        expect(await screen.findByText('Valid Date Event')).toBeInTheDocument();
        expect(screen.queryByText('Missing Date Event')).not.toBeInTheDocument();
        expect(screen.queryByText('Invalid Date Event')).not.toBeInTheDocument();
    });

    it('keeps valid event content readable without a link for an invalid URI', async () => {
        mockGetPosts.mockResolvedValueOnce({
            posts: [
                createEvent({
                    databaseId: 4,
                    uri: '/events/invalid?redirect=/admin',
                    title: 'Readable Invalid URI Event',
                    eventsFields: {
                        address: 'Venue',
                        eventDateTime: '2026-01-11T20:00:00-08:00',
                        ticketLink: 'https://tickets.example.com/valid'
                    }
                })
            ]
        });

        render(<EventsList />);

        expect(await screen.findByText('Readable Invalid URI Event')).toBeInTheDocument();
        expect(screen.queryByRole('link', { name: /Readable Invalid URI Event/i })).not.toBeInTheDocument();
        expect(screen.getByText('Readable Invalid URI Event').closest('a')).toBeNull();
        expect(screen.getByRole('link', { name: 'Tickets' })).toHaveAttribute(
            'href',
            'https://tickets.example.com/valid'
        );
    });

    it('preserves Pacific calendar-day inclusion across midnight', async () => {
        dateNowSpy.mockReturnValue(new Date('2026-01-11T08:00:00Z').valueOf());
        mockGetPosts.mockResolvedValueOnce({
            posts: [
                createEvent({
                    databaseId: 1,
                    title: 'Previous Pacific Day',
                    eventsFields: { eventDateTime: '2026-01-10T23:59:59-08:00' }
                }),
                createEvent({
                    databaseId: 2,
                    title: 'Pacific Midnight Event',
                    eventsFields: { eventDateTime: '2026-01-11T00:00:00-08:00' }
                }),
                createEvent({
                    databaseId: 3,
                    title: 'Same Pacific Day Event',
                    eventsFields: { eventDateTime: '2026-01-11T23:59:59-08:00' }
                })
            ]
        });

        render(<EventsList />);

        expect(await screen.findByText('Pacific Midnight Event')).toBeInTheDocument();
        expect(screen.getByText('Same Pacific Day Event')).toBeInTheDocument();
        expect(screen.queryByText('Previous Pacific Day')).not.toBeInTheDocument();
    });

    it('preserves Pacific calendar-day semantics across the daylight-saving transition', async () => {
        dateNowSpy.mockReturnValue(new Date('2026-03-08T08:00:00Z').valueOf());
        mockGetPosts.mockResolvedValueOnce({
            posts: [
                createEvent({
                    databaseId: 1,
                    title: 'Previous Pacific Day',
                    eventsFields: { eventDateTime: '2026-03-07T23:59:59-08:00' }
                }),
                createEvent({
                    databaseId: 2,
                    title: 'Before Pacific DST Shift',
                    eventsFields: { eventDateTime: '2026-03-08T01:30:00-08:00' }
                }),
                createEvent({
                    databaseId: 3,
                    title: 'After Pacific DST Shift',
                    eventsFields: { eventDateTime: '2026-03-08T03:30:00-07:00' }
                })
            ]
        });

        render(<EventsList />);

        expect(await screen.findByText('Before Pacific DST Shift')).toBeInTheDocument();
        expect(screen.getByText('After Pacific DST Shift')).toBeInTheDocument();
        expect(screen.queryByText('Previous Pacific Day')).not.toBeInTheDocument();
        expect(screen.getAllByRole('heading', { level: 4 }).map(heading => heading.textContent)).toEqual([
            'Before Pacific DST Shift',
            'After Pacific DST Shift'
        ]);
    });

    it('shows fallback message when no upcoming events are available', async () => {
        mockGetPosts.mockResolvedValueOnce({
            posts: [
                createEvent({
                    databaseId: 1,
                    uri: 'past-event',
                    title: 'Past Event',
                    eventsFields: {
                        address: 'Old Venue',
                        eventDateTime: '2026-01-05T20:00:00-08:00',
                        ticketLink: 'https://tickets.example.com/past'
                    }
                })
            ]
        });

        render(<EventsList />);

        expect(await screen.findByText('No upcoming events')).toBeInTheDocument();
        expect(screen.getByText('Sign up to get the latest.')).toBeInTheDocument();
        expect(screen.getByRole('link', { name: '☝🏽' })).toHaveAttribute('href', '/#sign-up');
    });

    it('renders fallback address and empty excerpt when optional event fields are missing', async () => {
        mockGetPosts.mockResolvedValueOnce({
            posts: [
                createEvent({
                    databaseId: 3,
                    uri: 'minimal-upcoming-event',
                    title: 'Minimal Upcoming Event',
                    excerpt: '',
                    eventsFields: {
                        eventDateTime: '2026-01-10T21:00:00-08:00',
                        address: '',
                        ticketLink: ''
                    }
                })
            ]
        });

        render(<EventsList />);

        expect(await screen.findByText('Minimal Upcoming Event')).toBeInTheDocument();
        expect(screen.getByText('TBA')).toBeInTheDocument();
        expect(screen.queryByRole('link', { name: 'Tickets' })).not.toBeInTheDocument();
        expect(screen.getByRole('link', { name: /Minimal Upcoming Event/i })).toHaveAttribute(
            'href',
            '/events/minimal-upcoming-event'
        );
    });

    it('shows an error message when fetching events fails', async () => {
        const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => undefined);
        mockGetPosts.mockRejectedValueOnce(new Error('network-failure'));

        render(<EventsList />);

        expect(
            await screen.findByText('There was a problem loading the events. Reload the page to try again.')
        ).toBeInTheDocument();

        await waitFor(() => {
            expect(consoleErrorSpy).toHaveBeenCalledWith('Error fetching events:', expect.any(Error));
        });

        consoleErrorSpy.mockRestore();
    });
});
