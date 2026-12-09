// src/components/events/events-list.tsx
import { PiMapPinLight } from 'react-icons/pi';
import moment from 'moment-timezone';
import Link from 'next/link';
import { useState } from 'react';
import { useEffect } from 'react';
import Image from 'next/image';

import styles from './events-section.module.css';
import { PostEdges } from '@data-types/types';
import { getPosts } from '@utils/api/wp-actions';
import { sanitizeContent } from '@utils/html-sanitizer';
import { TicketLink } from '@components/events/ticket-link';

const EVENT_TIME_ZONE = 'America/Los_Angeles';
const UNSAFE_URI_CHARACTERS = /[\u0000-\u001F\u007F"'`\\?#<>]/u;
const SAFE_EVENT_SLUG = /^[\p{L}\p{N}_-]+$/u;

export const normalizeEventDetailSlug = (uri: unknown): string | null => {
    if (
        typeof uri !== 'string' ||
        uri.length === 0 ||
        uri !== uri.trim() ||
        /\s/u.test(uri) ||
        uri.includes('//') ||
        UNSAFE_URI_CHARACTERS.test(uri) ||
        /^[a-z][a-z\d+.-]*:/iu.test(uri)
    ) {
        return null;
    }

    const segments = uri.split('/').filter(Boolean);
    if (segments.length === 1 && segments[0] === 'events' && uri.includes('/')) {
        return null;
    }

    const slug =
        segments.length === 1 ? segments[0] : segments.length === 2 && segments[0] === 'events' ? segments[1] : null;

    if (!slug || slug === '.' || slug === '..') {
        return null;
    }

    let decodedSlug: string;
    try {
        decodedSlug = decodeURIComponent(slug);
    } catch {
        return null;
    }

    if (!SAFE_EVENT_SLUG.test(decodedSlug)) {
        return null;
    }

    return encodeURIComponent(decodedSlug);
};

const parseEventDateTime = (value: string | null | undefined) => {
    if (typeof value !== 'string' || value.length === 0 || value !== value.trim()) {
        return null;
    }

    const parsed = moment.tz(value, EVENT_TIME_ZONE);
    return parsed.isValid() ? parsed : null;
};

export const EventsList = () => {
    const [events, setEvents] = useState<PostEdges[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let mounted = true;
        const abortController = new AbortController();

        (async () => {
            try {
                const { posts: events } = await getPosts({ tag: 'Cloud City', category: 'Events' }, 10);

                if (mounted) {
                    const now = moment().tz(EVENT_TIME_ZONE);
                    const upcomingEvents = events
                        .map((edge, index) => ({
                            edge,
                            index,
                            eventDateTime: parseEventDateTime(edge.post.eventsFields?.eventDateTime)
                        }))
                        .filter(({ eventDateTime }) => {
                            return eventDateTime?.isSameOrAfter(now, 'day') ?? false;
                        })
                        .sort((left, right) => {
                            if (!left.eventDateTime || !right.eventDateTime) {
                                return left.index - right.index;
                            }

                            return (
                                left.eventDateTime.valueOf() - right.eventDateTime.valueOf() || left.index - right.index
                            );
                        })
                        .map(({ edge }) => {
                            return edge;
                        });

                    setEvents(upcomingEvents);
                }
            } catch (err) {
                if (mounted) {
                    setError("I couldn't load the events for some reason. Try refreshing the page.");
                    console.error('Error fetching events:', err);
                }
            } finally {
                if (mounted) {
                    setIsLoading(false);
                }
            }
        })();

        return () => {
            mounted = false;
            abortController.abort();
        };
    }, []);

    if (error) {
        console.error('Error fetching events:', error);
    }

    return (
        <>
            {isLoading ? (
                <div className={styles.eventsListContainer}>
                    <ul className={styles.ul}>
                        <li className={styles.li}>
                            <div className={styles.anchor}>
                                <div className={styles.dateTimeContainer}>
                                    <div className="h-6 w-6 md:h-8 md:w-8 animate-pulse rounded-lg bg-gray-200" />
                                    <div className="h-6 w-32 md:h-8 md:w-40 animate-pulse rounded-lg bg-gray-200" />
                                    <div className="h-6 w-24 md:h-8 md:w-32 animate-pulse rounded-lg bg-gray-200" />
                                </div>
                                <div className={styles.detailsContainer}>
                                    <div className="hidden sm:block w-full max-w-[500px] aspect-[16/9] animate-pulse rounded-3xl bg-gray-200" />
                                    <div className={styles.contentContainer}>
                                        <div className="h-8 w-3/4 md:h-12 animate-pulse rounded-lg bg-gray-200 mt-3" />
                                        <div className="space-y-3 mt-4 w-full">
                                            <div className="h-5 w-full animate-pulse rounded-lg bg-gray-200" />
                                            <div className="h-5 w-full animate-pulse rounded-lg bg-gray-200" />
                                        </div>
                                        <div className="flex items-center gap-2 mt-4">
                                            <div className="h-6 w-6 animate-pulse rounded-lg bg-gray-200" />
                                            <div className="h-6 w-48 animate-pulse rounded-lg bg-gray-200" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </li>
                    </ul>
                </div>
            ) : error ? (
                <div>
                    <p>There was a problem loading the events. Reload the page to try again.</p>
                </div>
            ) : (
                <div className={styles.eventsListContainer}>
                    <ul className={styles.ul}>
                        {(events?.length &&
                            events.map(({ post: event }: PostEdges) => (
                                <li key={event.databaseId} className={styles.li}>
                                    <div>
                                        <div className={styles.dateTimeWrapper}>
                                            <div className={styles.dateTimeContainer}>
                                                <div className={styles.eventDetails}>
                                                    <p>&gt;</p>
                                                    <p>
                                                        {parseEventDateTime(event.eventsFields?.eventDateTime)?.format(
                                                            'MMM Do, YYYY'
                                                        ) ?? 'Date unavailable'}
                                                    </p>
                                                    <p>
                                                        {parseEventDateTime(event.eventsFields?.eventDateTime)?.format(
                                                            'h:mm A'
                                                        ) ?? 'Date unavailable'}{' '}
                                                        (PT)
                                                    </p>
                                                </div>
                                                <TicketLink href={event.eventsFields?.ticketLink} />
                                            </div>
                                        </div>
                                        {(() => {
                                            const eventSlug = normalizeEventDetailSlug(event.uri);
                                            const eventContent = (
                                                <div className={styles.detailsContainer}>
                                                    {event.featuredImage && (
                                                        <div className={styles.featuredImageContainer}>
                                                            <Image
                                                                src={event.featuredImage.node.sourceUrl}
                                                                alt={`${event.title} featured image`}
                                                                className={styles.featuredImage}
                                                                width={260}
                                                                height={146}
                                                                quality={85}
                                                                priority
                                                            />
                                                        </div>
                                                    )}
                                                    <div className={styles.contentContainer}>
                                                        <h4 className={styles.h4}>{event.title}</h4>
                                                        <div
                                                            className={styles.paragraph}
                                                            dangerouslySetInnerHTML={{
                                                                __html: sanitizeContent(event.excerpt || '')
                                                            }}
                                                        />
                                                        <div className={styles.locationDetailsContainer}>
                                                            <PiMapPinLight color="#de78ed" size={24} />
                                                            <p className={styles.address}>
                                                                {event.eventsFields?.address || 'TBA'}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            );

                                            return eventSlug ? (
                                                <Link href={`/events/${eventSlug}`} className={styles.anchor}>
                                                    {eventContent}
                                                </Link>
                                            ) : (
                                                <div className={styles.nonInteractive}>{eventContent}</div>
                                            );
                                        })()}
                                    </div>
                                </li>
                            ))) || (
                            <li className={styles.li}>
                                <div className={styles.dateTimeContainer}>
                                    <p>&gt;</p>
                                </div>
                                <div className={styles.detailsContainer}>
                                    <div className={styles.contentContainer}>
                                        <h4 className={styles.h4}>No upcoming events</h4>
                                        <p className={styles.paragraph}>
                                            Sign up to get the latest. <Link href="/#sign-up">☝🏽</Link>
                                        </p>
                                    </div>
                                </div>
                            </li>
                        )}
                    </ul>
                </div>
            )}
        </>
    );
};
