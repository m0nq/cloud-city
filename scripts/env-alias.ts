type Environment = Record<string, string | undefined>;

type Equivalence = (descriptiveValue: string, legacyValue: string) => boolean;

const exactEquivalence: Equivalence = (descriptiveValue, legacyValue) => descriptiveValue === legacyValue;

export const numericValuesEquivalent: Equivalence = (descriptiveValue, legacyValue) =>
    descriptiveValue === legacyValue || Number(descriptiveValue) === Number(legacyValue);

/**
 * Resolves a descriptive environment variable while preserving a legacy alias.
 * Empty strings retain the repository's existing `value || default` semantics.
 */
export const resolveAliasedEnv = (
    environment: Environment,
    descriptiveName: string,
    legacyName: string,
    defaultValue: string,
    equivalent: Equivalence = exactEquivalence
) => {
    const descriptiveValue = environment[descriptiveName];
    const legacyValue = environment[legacyName];
    const hasDescriptiveValue = descriptiveValue !== undefined && descriptiveValue !== '';
    const hasLegacyValue = legacyValue !== undefined && legacyValue !== '';

    if (!hasDescriptiveValue && !hasLegacyValue) return defaultValue;
    if (!hasDescriptiveValue) return legacyValue as string;
    if (!hasLegacyValue) return descriptiveValue as string;

    if (!equivalent(descriptiveValue as string, legacyValue as string)) {
        throw new Error(`Conflicting environment variables: ${descriptiveName} and ${legacyName}`);
    }

    return descriptiveValue as string;
};
