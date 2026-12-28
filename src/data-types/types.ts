// src/data-types/types.ts
export type FormValues = {
    firstName?: string;
    /** Accepted for legacy server requests; it is never mapped to a provider. */
    lastName?: string;
    email: string;
    other?: string;
};

export type QueryString = string;

export type HeroToneSetting = "auto" | "light" | "dark";

export type CursorInfo = {
    before?: CursorType;
    after?: CursorType;
};

export type CursorType = string | null;

export type PageInfo = {
    hasNextPage: boolean;
    endCursor: CursorType;
    hasPreviousPage: boolean;
    startCursor: CursorType;
};

export type WhereClause = {
    tag?: string;
    category?: string;
};

export type PostResult = {
    edges: PostEdges[];
    pageInfo: PageInfo;
};

export type DataResponse = {
    data: {
        posts: PostResult;
    };
};

export type PostEdges = {
    post: Post;
};

export type Post = {
    excerpt?: string;
    content?: string;
    date: string;
    databaseId: number;
    featuredImage?: {
        node: {
            altText: string | null;
            link: string;
            slug: string;
            srcSet: string;
            sourceUrl: string;
            sizes: string;
            mediaDetails?: {
                width?: number | null;
                height?: number | null;
            } | null;
        };
    };
    uri: string;
    title: string;
    slug?: string | null;
    status?: string | null;
    hasPassword?: boolean;
    categories?: {
        nodes: {
            name: string;
            slug?: string | null;
        }[];
    };
    tags?: {
        nodes: {
            name: string;
            slug?: string | null;
        }[];
    };
    eventsFields?: {
        address?: string;
        eventDateTime?: string | null;
        ticketLink?: string;
        heroBackgroundTone?: HeroToneSetting | HeroToneSetting[] | null;
    };
};

export type ArticlePost = Omit<Post, 'title'> & { title: string | null };

// export interface Props {
//     params?: { id: string };
//     searchParams?: { [key: string]: string | string[] | undefined };
//     children?: ReactNode;
// }
//
// export type EmailResponse = {
//     success?: boolean;
//     isPending?: boolean;
//     errors?: { message: any };
//     response?: any;
// }
