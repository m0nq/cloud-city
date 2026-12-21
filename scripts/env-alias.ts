import {
    numericValuesEquivalent as runtimeNumericValuesEquivalent,
    resolveAliasedEnv as runtimeResolveAliasedEnv
} from './env-alias.mjs';

type Environment = Record<string, string | undefined>;

type Equivalence = (descriptiveValue: string, legacyValue: string) => boolean;

export const numericValuesEquivalent: Equivalence = runtimeNumericValuesEquivalent;

/**
 * Resolves a descriptive environment variable while preserving a legacy alias.
 * Empty strings retain the repository's existing `value || default` semantics.
 */
export const resolveAliasedEnv = (
    environment: Environment,
    descriptiveName: string,
    legacyName: string,
    defaultValue: string,
    equivalent?: Equivalence
) =>
    runtimeResolveAliasedEnv(environment, descriptiveName, legacyName, defaultValue, equivalent) as string;
