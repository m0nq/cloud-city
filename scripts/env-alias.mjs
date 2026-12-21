const exactEquivalence = (descriptiveValue, legacyValue) => descriptiveValue === legacyValue;

export const numericValuesEquivalent = (descriptiveValue, legacyValue) =>
    descriptiveValue === legacyValue || Number(descriptiveValue) === Number(legacyValue);

export const resolveAliasedEnv = (
    environment,
    descriptiveName,
    legacyName,
    defaultValue,
    equivalent = exactEquivalence
) => {
    const descriptiveValue = environment[descriptiveName];
    const legacyValue = environment[legacyName];
    const hasDescriptiveValue = descriptiveValue !== undefined && descriptiveValue !== '';
    const hasLegacyValue = legacyValue !== undefined && legacyValue !== '';

    if (!hasDescriptiveValue && !hasLegacyValue) return defaultValue;
    if (!hasDescriptiveValue) return legacyValue;
    if (!hasLegacyValue) return descriptiveValue;

    if (!equivalent(descriptiveValue, legacyValue)) {
        throw new Error(`Conflicting environment variables: ${descriptiveName} and ${legacyName}`);
    }

    return descriptiveValue;
};
