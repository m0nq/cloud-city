const NEWSLETTER_NAME_PATTERN = /^[\p{L}\p{M}][\p{L}\p{M}\s'’-]*$/u;

export const isValidNewsletterName = (value: string): boolean => NEWSLETTER_NAME_PATTERN.test(value);
